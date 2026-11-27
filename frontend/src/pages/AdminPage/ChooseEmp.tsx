/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchEmpsByName, fetchEmpInfoById } from '@/requests';
import { ProfileInfo } from '@/types';
import { getFullname, getEmpInfo } from '@/utils';
import { useAppSelector } from '@/hooks';
import { Loader } from '@/components';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import styles from './AdminPage.module.css';

export type Btn = {
  text: string;
  type: string;
  section: string;
  block: string;
  action: string;
  function?: () => void;
};

type Props = {
  setStep: (arg: number) => void;
  btns: Btn[];
  setSearchExtended: (arg: boolean) => void;
};

const ChooseEmp = (props: Props) => {
  const [searchValue, setSearchValue] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [searchResult, setSearchResult] = useState<ProfileInfo[]>([]);
  const [noResults, setNoResults] = useState<boolean>(false);
  const [chosenEmp, setChosenEmp] = useState<ProfileInfo>();
  const { type, section, block, action, empId } = useParams();
  const { token } = useAppSelector((state) => state.government);
  const navigate = useNavigate();
  const searchDigits = 4;

  useEffect(() => {
    if (empId) getEmpInfo(empId, handleChooseEmp);
    props.setStep(1);
  }, []);

  const findEmps = async () => {
    if (!searchValue || !token) return;
    setLoading(true);

    const result: [] = await fetchEmpsByName(searchValue, token);
    if (!result.length) {
      setLoading(false);
      setNoResults(true);
      setSearchResult([]);
      return;
    }
    const formattedResult = result.map((el: any) => {
      return {
        id: el.profile_id,
        name: getFullname(el.first_name, el.last_name, el.middle_name),
        img: el.photo_small || el.photo_main || ''
      };
    });

    const requests: Promise<any>[] = [];
    result.forEach((element: any) => {
      requests.push(fetchEmpInfoById(element.profile_id, token));
    });
    const orgInfo = await Promise.all(requests).then((resp: any[]) => resp);
    const orgInfoFiltered = orgInfo.filter((el) => el.length).flat();
    const newRes = formattedResult.map((el: any) => {
      const find = orgInfoFiltered.find((item) => item.profile_id === el.id);
      if (!find) return { ...el };
      else {
        return {
          ...el,
          organizationData: find.organization_data.map((item: any) => {
            return {
              id: item.organization_id,
              title: item.additional_info.title_abbreviation || item.title,
              specialties: item.specialties.map((spec: any) => {
                return { id: spec.specialty_id };
              })
            };
          }),
          specialties: find.specialty_data?.map((item: any) => {
            return {
              id: item.specialty_id,
              title: item.title
            };
          })
        };
      }
    });
    setLoading(false);
    setSearchResult(newRes);
    setNoResults(false);
  };

  const handleNextStep = (btnType: string, btnSection: string, btnBlock: string, btnAction: string) => {
    if (!chosenEmp) return;
    navigate(`/w/${btnType}/${btnSection}/${btnBlock}/${btnAction}/${chosenEmp?.id}`, {
      state: {
        prevUrl: location.pathname
      }
    });
  };

  const handleChooseEmp = (emp: ProfileInfo) => {
    setChosenEmp(emp);
    setSearchValue('');
    setSearchResult([]);
    if (block && action)
      window.history.replaceState({}, '', `/w/${type}/${section}/${block}/${action}/${emp.id}`);
    else window.history.replaceState({}, '', `/w/${type}/${section}/${emp.id}`);
  };

  const handleRemoveValue = () => {
    setSearchValue('');
    setChosenEmp(undefined);
    setSearchResult([]);
    setNoResults(false);
    setLoading(false);
    if (block && action) window.history.replaceState({}, '', `/w/${type}/${section}/${block}/${action}`);
    else window.history.replaceState({}, '', `/w/${type}/${section}`);
  };

  useEffect(() => {
    if (searchValue.length >= searchDigits) findEmps();
  }, [searchValue]);

  const getPlaceholder = () => {
    if (!chosenEmp) return 'Поиск';
    if (!chosenEmp.organizationData?.length) return chosenEmp.name;
    else return `${chosenEmp.name}, ${chosenEmp.organizationData[0].specialties[0].title}, ${chosenEmp.organizationData[0].title}`;
  };

  return (
    <>
      <label htmlFor="empSearch" className={styles.input_container}>
        <div className={styles.label}>Сотрудник</div>
        <div className={styles.input_inner_container}>
          <input
            type="text"
            name="empSearch"
            id="empSearch"
            value={searchValue}
            placeholder={getPlaceholder()}
            className={styles.input}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') findEmps();
            }}
          />
          <button
            className={styles.btn_cross}
            style={
              !searchValue && !chosenEmp
                ? { display: 'none' }
                : { backgroundImage: 'url(/imgs/components/cross.svg)' }
            }
            onClick={() => handleRemoveValue()}
          ></button>
        </div>
      </label>
      <div
        className={styles.results_container}
        style={
          !loading && !searchResult.length && !noResults
            ? { display: 'none' }
            : {}}
      >
        {loading ? (
          <div className={styles.loader}>
            <Loader color="var(--accent-color)" />
          </div>
        ) : noResults ? (
          <div className={styles.no_result}>Сотрудник не найден.</div>
        ) : searchResult.length ? (
          <ul className={styles.results_list}>
            {searchResult.map((el) => (
              <li key={el.id}>
                <EmpCard empInfo={el} onClickArg={handleChooseEmp} />
              </li>
            ))}
          </ul>
        ) : (
          <></>
        )}
      </div>
      <button
        onClick={() => props.setSearchExtended(true)}
        className={styles.link_extended}
      >
        Перейти к расширенному поиску
      </button>
      <div className={styles.btn_container}>
        {props.btns.map((el) => (
          <button
            key={el.text}
            disabled={!chosenEmp}
            onClick={() => handleNextStep(el.type, el.section, el.block, el.action)}
            className={styles.btn}
          >
            {el.text}
          </button>
        ))}
      </div>
    </>
  );
};

export default ChooseEmp;
