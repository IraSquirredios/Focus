/* eslint-disable react-hooks/exhaustive-deps */
import { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '@/services';
import { getAuthorityLabel, getDataFromLocalStorage, getFullname } from '@/utils';
import { useAppSelector } from '@/hooks';
import { fetchEmpsByName } from '@/requests';
import { IBaseSettings, IEmployee, ProfileInfo } from '@/types';
import Avatar from '../Avatar/Avatar';
import Loader from '../Loader/Loader';
import styles from './Search.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
};

const SearchPopup = (props: Props) => {
  const { organizations, token } = useAppSelector((s) => s.government);
  const [activeTab, setActiveTab] = useState<string>('employees');
  const [searchValue, setSearchValue] = useState<string>('');
  const [searchResult, setSearchResult] = useState<ProfileInfo[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [noResults, setNoResults] = useState<boolean>(false);

  const baseSettings: IBaseSettings = getDataFromLocalStorage('baseSettings');

  const requestId = useRef(0);
  const inputElement = useRef<HTMLInputElement>(null);
  const searchDigits = 4;

  const tabs = [
    { name: 'Сотрудники', value: 'employees' },
    { name: getAuthorityLabel(baseSettings?.is_authority?.value), value: 'organizations' }
  ];

  const fetchEmpInfoById = (profile_id: string) => {
    return apiService
      .request({ name: 'getEmployeeById', pathParams: { employeeId: profile_id } })
      .then((resp: any) => resp.data.data);
  };

  const handleCross = () => {
    if (!searchValue && !searchResult.length) {
      props.setActive(false);
    } else {
      setSearchValue('');
      setSearchResult([]);
      setNoResults(false);
      props.setActive(false);
    }
  };

  const findEmps = async () => {
    const value = searchValue.trim();

    if (!value) {
      setLoading(false);
      setSearchResult([]);
      setNoResults(false);

      return;
    }

    const currentRequestId = ++requestId.current;

    setLoading(true);
    setNoResults(false);

    try {
      const employees: IEmployee[] = await fetchEmpsByName(value, token);

      if (currentRequestId !== requestId.current) {
        return;
      }

      if (!employees.length) {
        setSearchResult([]);
        setNoResults(true);

        return;
      }

      const formattedResult = employees.map((emp) => ({
        id: emp.profile_id,
        name: getFullname(emp.first_name, emp.last_name, emp.middle_name),
        img: emp.photo_small || emp.photo_main || ''
      }));

      const orgInfo = await Promise.all(employees.map((emp) => fetchEmpInfoById(emp.profile_id).catch(() => null)));

      const orgInfoFiltered = orgInfo
        .filter(Boolean)
        .filter((el: any) => el.length)
        .flat();

      const newRes = formattedResult.map((el) => {
        const find = orgInfoFiltered.find((item: any) => item.profile_data.profile_id === el.id);

        if (!find) {
          return el;
        }

        return {
          ...el,
          organizationData: find.organization_data.map((org: any) => ({
            id: org.organization_id,
            title: org.additional_info?.title_abbreviation || org.title,
            specialties: org.specialties.map((specialty: any) => ({
              id: specialty.specialty_id,
              title: find.specialty_data?.find((item: any) => item.specialty_id === specialty.specialty_id)?.title
            }))
          }))
        };
      });

      setSearchResult(newRes);
      setNoResults(false);
    } catch (error) {
      console.error('Ошибка при поиске сотрудников: ', error);

      if (currentRequestId !== requestId.current) {
        return;
      }

      setSearchResult([]);
      setNoResults(true);
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  };

  const findOrgs = () => {
    const value = searchValue.trim();

    if (!value) {
      setSearchResult([]);
      setNoResults(false);
      setLoading(false);

      return;
    }

    const orgsFormatted =
      organizations
        ?.filter((org) => {
          return (
            org.title.toLowerCase().includes(value.toLowerCase()) ||
            org.additional_info?.title_abbreviation?.toLowerCase().includes(value.toLowerCase())
          );
        })
        .map((org) => ({
          name: org.title,
          id: org.organization_id
        })) || [];

    setSearchResult(orgsFormatted);
    setNoResults(!orgsFormatted.length);
    setLoading(false);
  };

  const decideFunction = () => {
    switch (activeTab) {
      case 'employees':
        findEmps();
        break;
      case 'organizations':
        findOrgs();
        break;
      case 'teams':
        break;
      default:
        findEmps();
    }
  };

  useEffect(() => {
    if (!props.active) return;

    inputElement.current?.focus();
  }, [props.active]);

  useEffect(() => {
    setSearchValue('');
    setSearchResult([]);
    setNoResults(false);
    inputElement.current?.focus();
  }, [activeTab]);

  useEffect(() => {
    const value = searchValue.trim();

    if (value.length < searchDigits) {
      setLoading(false);
      setSearchResult([]);
      setNoResults(false);

      return;
    }

    const timer = setTimeout(() => {
      decideFunction();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [searchValue]);

  return (
    <article
      className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`}
      onClick={() => props.setActive(false)}
    >
      <div
        className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <button
            className={styles.btn_enter}
            onClick={decideFunction}
          />
          <input
            type="text"
            className={styles.input}
            ref={inputElement}
            autoFocus
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') decideFunction();
            }}
          />
          <button
            className={styles.btn_exit}
            onClick={handleCross}
          />
        </header>
        <nav className={styles.tabs}>
          <ul className={styles.tabs_list}>
            {tabs.map((tab) => (
              <li
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={
                  activeTab === tab.value ? `${styles.tabs_item} ${styles.tabs_item_active}` : `${styles.tabs_item}`
                }
              >
                {tab.name}
              </li>
            ))}
          </ul>
          <Link
            to="/search/skills/"
            target="_blank"
            className={styles.tabs_link}
          >
            Поиск по компетенциям
          </Link>
        </nav>
        <main
          className={styles.main}
          style={searchResult.length ? { overflowY: 'scroll' } : {}}
        >
          {loading ? (
            <div className={styles.loader}>
              <Loader />
            </div>
          ) : searchResult.length ? (
            <ul className={styles.results_list}>
              {searchResult.map((el) => (
                <li key={el.id}>
                  <Link
                    to={
                      activeTab === 'employees'
                        ? `/employee/${el.id}/info`
                        : activeTab === 'organizations'
                          ? `/organization/${el.id}/about`
                          : ''
                    }
                    target="_blank"
                    className={styles.employee}
                  >
                    <Avatar
                      img_small={el.img}
                      marginRight="16px"
                      display={activeTab === 'employees' ? 'block' : 'none'}
                    />
                    <div className={styles.employee_info}>
                      <h4 className={activeTab === 'employees' ? `${styles.employee_name}` : `${styles.org_name}`}>
                        {el.name}
                      </h4>
                      <div className={styles.employee_work}>
                        {el?.organizationData?.map((item) => {
                          return (
                            <div key={item.id}>
                              {`${item.specialties.map((spec) => spec.title).join(', ')}, ${item.title}`}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : noResults ? (
            <div className={styles.no_result}>
              <h4 className={styles.no_result_heading}>Ничего не найдено</h4>
              <p className={styles.no_result_text}>Мы не нашли совпадений, попробуйте изменить запрос</p>
            </div>
          ) : (
            <div className={styles.before_search}>
              {`Начните вводить ${activeTab === 'employees' ? 'фамилию' : 'название организации'}, чтобы начать поиск`}
            </div>
          )}
        </main>
      </div>
    </article>
  );
};

export default SearchPopup;
