import { useNavigate, useParams } from 'react-router-dom';
import styles from './ExtendedSearch.module.css';
import { useEffect, useState } from 'react';
import { ProfileInfo } from '@/types';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import Inputs from './Inputs';
import { LoadingPage } from '@/components';
import { getFullname } from '@/utils';
import { Btn } from '../ChooseEmp';
import { fetchEmpsByParams, fetchEmpInfoById, fetchEmpsById } from '@/requests';
import { useAppSelector } from '@/hooks';

type Props = {
  setSearchExtended: (arg: boolean) => void;
  btns: Btn[];
};

const ExtendedSearch = (props: Props) => {
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [searchDisabled, setSearchDisabled] = useState(true);
  const [mode, setMode] = useState('search');
  const [searchResult, setSearchResult] = useState<ProfileInfo[]>([]);
  const [chosenEmp, setChosenEmp] = useState<ProfileInfo>();
  const navigate = useNavigate();
  const { empId, action } = useParams();
  const { token } = useAppSelector((state) => state.government);
  const url = window.location.pathname;

  // const fetchEmpsById = (id: string) => {
  //   return apiService.request({ name: 'getProfilesById', pathParams: { id } }).then((resp: any) => resp.data.data);
  // };

  const handleSend = async () => {
    if (!token) return;
    setMode('loading');
    const result = await fetchEmpsByParams(lastName, firstName, middleName, email, phone ? `+${phone.replace(/\D/g, '')}` : '', token);
    if (!result.length) {
      setMode('no result');
      setSearchResult([]);
      return;
    }
    const formattedResult = result.map((el: any) => {
      return {
        id: el.profile_id,
        name: getFullname(el.first_name, el.last_name, el.middle_name),
        pic: el.photo_small || ''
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
      if (!find) return el;
      else {
        return {
          id: el.organization_id,
          title: el.additional_info.title_abbreviation || el.title,
          specialties: el.specialties.map((spec: any) => {
            return { id: spec.specialty_id, title: find.specialty_data?.find((item: any) => item.specialty_id === spec.specialty_id)?.title };
          })
        };
      }
    });
    if (!newRes.length) {
      setMode('no result');
      return;
    }
    setMode('results no search');
    setSearchResult(newRes);
    setChosenEmp(undefined);
    setSearchDisabled(true);
  };

  const handleChooseEmp = (emp: ProfileInfo) => {
    setChosenEmp(emp);
  };

  const toggleSearchCriteria = () => {
    if (mode === 'results with search') setMode('results no search');
    else setMode('results with search');
  };

  const handleNextStep = (btnType: string, btnSection: string, btnBlock: string, btnAction: string) => {
    if (!chosenEmp) return;
    props.setSearchExtended(false);
    navigate(`/w/${btnType}/${btnSection}/${btnBlock}/${btnAction}/${chosenEmp?.id}`);
  };

  const getEmpById = async (empId: string) => {
    if (!token) return;
    const emp = await fetchEmpsById(empId, token);
    const formattedResult = emp.map((el: any) => {
      return {
        id: el.profile_id,
        name: getFullname(el.first_name, el.last_name, el.middle_name),
        pic: el.photo_small || ''
      };
    });
    const requests: Promise<any>[] = [];
    emp.forEach((element: any) => {
      requests.push(fetchEmpInfoById(element.profile_id, token));
    });
    const orgInfo = await Promise.all(requests).then((resp: any[]) => resp);
    const orgInfoFiltered = orgInfo.filter((el) => el.length).flat();
    const newRes = formattedResult.map((el: any) => {
      const find = orgInfoFiltered.find((item) => item.profile_id === el.id);
      if (!find) return el;
      else {
        return {
          ...el,
          jobTitle: Array.isArray(find.specialty_data) ? find.specialty_data[0].title?.RU : find.profile_data?.project_info?.category,
          organization: find.organization_data.additional_info?.title_abbreviation || find.organization_data.title
        };
      }
    });

    handleChooseEmp(newRes[0]);
  };

  useEffect(() => {
    if (empId) getEmpById(empId);
  }, [url]);

  useEffect(() => {
    if (chosenEmp && !searchResult.length) {
      setMode('results no search');
      setSearchResult([chosenEmp]);
    }
  }, [chosenEmp]);

  useEffect(() => {
    if (lastName || firstName || middleName || email || phone) setSearchDisabled(false);
    else setSearchDisabled(true);
  }, [lastName, firstName, middleName, email, phone]);

  return (
    <div>
      {mode === 'loading' ? (
        <LoadingPage />
      ) : mode === 'search' ? (
        <div className={styles.search_container}>
          <Inputs
            firstName={firstName}
            middleName={middleName}
            email={email}
            phone={phone}
            find={handleSend}
            lastName={lastName}
            setLastName={setLastName}
            setFirstName={setFirstName}
            setMiddleName={setMiddleName}
            setEmail={setEmail}
            setPhone={setPhone}
          />
          <div className={styles.btns_container}>
            <button className={styles.btn_back} onClick={() => props.setSearchExtended(false)}>
              Назад
            </button>
            <button className={styles.btn_search} disabled={searchDisabled} onClick={handleSend}>
              Найти
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.results_container}>
          {mode === 'results with search' ? (
            <Inputs
              firstName={firstName}
              middleName={middleName}
              email={email}
              phone={phone}
              find={handleSend}
              lastName={lastName}
              setLastName={setLastName}
              setFirstName={setFirstName}
              setMiddleName={setMiddleName}
              setEmail={setEmail}
              setPhone={setPhone}
            />
          ) : (
            <></>
          )}
          <div className={styles.btns_container}>
            <button className={styles.search_toggle} onClick={toggleSearchCriteria}>
              {mode === 'results with search' ? 'Скрыть критерии поиска' : 'Показать критерии поиска'}
            </button>
            <button className={styles.btn_search} disabled={searchDisabled} onClick={handleSend} style={mode === 'results with search' ? {} : { display: 'none' }}>
              Найти
            </button>
          </div>
          <h3 className={styles.resutls_heading}>Результаты поиска</h3>
          <p className={styles.results_description} style={mode === 'no result' ? { display: 'none' } : {}}>
            Выберите сотрудника и действие, которое хотите совершить
          </p>
          <ul className={mode === 'results with search' ? `${styles.results_list} ${styles.results_list_smaller}` : `${styles.results_list} `}>
            {mode === 'no result' ? (
              <div>Сотрудник не найден. Попробуйте еще раз</div>
            ) : (
              searchResult.map((el) => (
                <li key={el.id}>
                  <EmpCard empInfo={el} onClickArg={handleChooseEmp} chosenEmp={el.id === chosenEmp?.id} />
                </li>
              ))
            )}
          </ul>
          <div className={styles.btn_container}>
            <button className={styles.btn_back} onClick={() => props.setSearchExtended(false)}>
              На главную
            </button>
            <div className={styles.btn_right_container}>
              {props.btns
                .filter((el) => {
                  if (action) {
                    if (el.action === action) return el;
                  } else return el;
                })
                .map((el) => (
                  <button key={el.text} className={styles.btn} disabled={!chosenEmp} onClick={() => handleNextStep(el.type, el.section, el.block, el.action)}>
                    {el.text}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExtendedSearch;
