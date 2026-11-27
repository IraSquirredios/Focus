import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addEmployeeToCompare, removeEmployeeToCompare } from '@/store/slices/department.store';
import { deleteEmployeeToCompare, setEmployeesToCompare } from '@/store/slices/department.store';
import { EmployeeFull } from '@/types';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getClass } from '@/utils';
import CorpLeaderPlaque from '../CorpLeaderPlaque/CorpLeaderPlaque';
import Popup from '../Popups/Popup';
import MenuBtn from '../MenuBtn/MenuBtn';
import Checkbox from '../Checkbox/CheckboxNew';
import Avatar from '../Avatar/Avatar';
import styles from './CompareTable.module.css';

const titles = [
  { id: '', title: 'Категория', value: 'category' },
  { id: 'decd8404-1d2e-4a7e-9b06-5e730ea3589d', title: 'Роль в команде', value: 'teamRole' },
  { id: '614e00cf-0706-421d-85bd-c1e13111ff8b', title: 'Формат мышления', value: 'typeOfThinking' },
  { id: '2f0e26e6-1709-4ed9-ba3f-2613f91d8dc7', title: 'Лидер корп культуры', value: 'corpCultureLeader' },
  { id: '12858222-5167-42a7-8110-8ab440d0bbb0', title: 'Уровень выгорания', value: 'burnoutLevel' },
  { id: '15cc83fe-0da5-4daa-b28b-67f84c5a4f10', title: 'Компетентность, %', value: 'threeSixty' },
  {
    id: '66576a84-acd4-4a8c-af23-5438c4b411b9',
    title: ['Компетентность', '(без самооценки)'],
    value: 'threeSixtyNoSelf'
  },
  { id: '57c30e19-1feb-4034-8f2f-c924fe8a724f', title: 'Оценка коллег', value: 'threeSixtyColleagues' },
  { id: '245fd9ea-b48a-40d0-aa99-a27d3df2a238', title: 'Оценка подчиненных', value: 'threeSixtySubordinates' },
  { id: '9fffaaad-5545-472d-b47c-044ed7f623e4', title: 'Оценка руководителя', value: 'threeSixtyBoss' },
  { id: 'f404d4b9-5e06-49d6-8336-0ddaedf30447', title: 'Самооценка', value: 'threeSixtySelf' },
  {
    id: 'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
    title: ['Нацеленность', 'на результат'],
    value: 'responsibilityEffectiveness'
  },
  { id: '6603685d-8ab7-449e-a2c1-6381cf061968', title: ['Социальная', 'ответственность'], value: 'focusOnNeeds' },
  { id: '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771', title: ['Коммуникация', 'и влияние'], value: 'communicationInfluence' },
  { id: '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb', title: 'Работа в команде', value: 'teamWork' },
  { id: 'c5680d89-8157-4d72-a592-a5b0fb9eae7c', title: ['Внедрение', 'изменений'], value: 'readyForChanges' },
  { id: 'b316afd3-d467-4b68-9017-506ab5cadc1a', title: ['Вдохновляющее', 'лидерство'], value: 'leading' },
  { id: '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e', title: 'Руководящие навыки', value: 'talentManagement' },
  { id: '1a57e0b5-406a-4d95-8198-1bd663c084e2', title: 'Стратегическое мышление', value: 'strategyThinking' }
];

type Props = {
  titles?: { title: string | string[]; value: string }[];
  employeesToCompare: EmployeeFull[] | any[];
  urlParams: string[];
  setUrlParams: (arg: string[]) => void;
  moreBtn?: boolean;
  deleteEmp: boolean;
  allSkills?: boolean;
};

const CopmpareTable = (props: Props) => {
  const dispatch = useAppDispatch();
  const [displayTitles, setDisplayTitles] = useState([]);
  const [popupActive, setPopupActive] = useState(false);
  const [savedEmpsTocompare, setSavedEmpsToCompare] = useState<string[]>([]);
  const employeeComparison = useAppSelector((state) => state.department.employeesComparison);
  const data = props.employeesToCompare[0] ? props.employeesToCompare[0].data : [];
  const navigate = useNavigate();

  useEffect(() => {
    const checkLocalStoarge = () => {
      const empsString = localStorage.getItem('employeesToCompare');
      const employees = empsString?.split(',');
      employees ? setSavedEmpsToCompare(employees) : {};
    };
    checkLocalStoarge();
    window.addEventListener('storage', checkLocalStoarge);
    return () => {
      window.removeEventListener('storage', checkLocalStoarge);
    };
  }, []);

  const btns = [
    {
      label: 'Сравнить выбранных',
      onClick: () => {
        navigate(`/employees/comparison/${employeeComparison.join(',')}`);
      },
      disabled: employeeComparison.length ? false : true,
      display: true
    },
    {
      label: 'Добавить к сравнению',
      subLabel: ` ${savedEmpsTocompare.length}`,
      onClickArg: (employeeIds: string[]) => {
        if (!localStorage.getItem('employeesToCompare')) {
          if (employeeIds.length) {
            localStorage.setItem('employeesToCompare', employeeIds.join(','));
            window.dispatchEvent(new Event('storage'));
          }
        } else if (employeeIds.length) {
          const addedEmpsString = localStorage.getItem('employeesToCompare');
          const addedEmps = addedEmpsString?.split(',');
          const overlapEmps = addedEmps?.filter((emp) => employeeIds.includes(emp));
          if (!overlapEmps || !overlapEmps.length) {
            const newEmps = addedEmps?.concat(employeeIds);
            newEmps ? localStorage.setItem('employeesToCompare', newEmps?.join(',')) : {};
            window.dispatchEvent(new Event('storage'));
          } else {
            const purifiedNewEmps = employeeIds.filter((el) => !overlapEmps.includes(el));
            const finalEmps = addedEmps?.concat(purifiedNewEmps);
            finalEmps ? localStorage.setItem('employeesToCompare', finalEmps?.join(',')) : {};
            window.dispatchEvent(new Event('storage'));
          }
        }
      },
      disabled: false,
      display: true
    }
  ];

  useEffect(() => {
    if (props.allSkills) return;
    const filteredTitles = data.map((skill: any) => {
      const title = titles.find((title) => title.id === skill.id);
      return title?.title;
    });
    setDisplayTitles(filteredTitles);
  }, [data, props.allSkills]);

  const popupInfo = {
    heading: 'Подтверждение',
    description: 'Вы действительно хотите очистить список сравнения? Отменить это действие будет невозможно',
    btn1Heading: 'Отмена',
    btn1OnClick: () => setPopupActive(false),
    btn2Heading: 'Очистить',
    btn2OnClick: () => {
      localStorage.removeItem('employeesToCompare');
      dispatch(setEmployeesToCompare([]));
      props.setUrlParams([]);
      setPopupActive(false);
    }
  };

  const elementRef = useRef(null);
  const [arrowDisable, setArrowDisable] = useState(true);
  const handleHorizantalScroll = (element: HTMLUListElement, speed: number, distance: number, step: number) => {
    let scrollAmount = 0;
    const slideTimer = setInterval(() => {
      element.scrollLeft += step;
      scrollAmount += Math.abs(step);
      if (scrollAmount >= distance) {
        clearInterval(slideTimer);
      }
      if (element.scrollLeft === 0) {
        setArrowDisable(true);
      } else {
        setArrowDisable(false);
      }
    }, speed);
  };

  const handleKeyDown = (e: number) => {
    if (elementRef.current === null) return;
    if (e === 39) handleHorizantalScroll(elementRef.current, 20, 560, 10);
    else if (e === 37) handleHorizantalScroll(elementRef.current, 20, 560, -10);
  };

  const toggleEmployee = (id: string) => {
    if (employeeComparison.filter((el) => el === id).length) dispatch(removeEmployeeToCompare(id));
    else dispatch(addEmployeeToCompare(id));
  };

  return (
    <div onKeyDown={(e) => handleKeyDown(e.keyCode)}>
      <div
        className={styles.btns}
        style={!props.deleteEmp ? { justifyContent: 'flex-end' } : {}}
      >
        {props.deleteEmp && (
          <button
            className={styles.clear_list_btn}
            onClick={() => setPopupActive(true)}
            style={props.employeesToCompare.length ? {} : { display: 'none' }}
          >
            Очистить список
          </button>
        )}
        <div
          className={styles.scroll_btns}
          style={!props.urlParams.length && props.titles ? { display: 'none' } : {}}
        >
          {!props.deleteEmp ? (
            <MenuBtn
              items={btns}
              empIds={employeeComparison}
            />
          ) : (
            <></>
          )}
          <button
            className={styles.btn_left}
            onClick={() => {
              if (elementRef.current !== null) handleHorizantalScroll(elementRef.current, 20, 560, -10);
            }}
            disabled={arrowDisable}
          ></button>
          <button
            className={styles.btn_right}
            onClick={() => {
              if (elementRef.current !== null) handleHorizantalScroll(elementRef.current, 20, 560, 10);
            }}
          ></button>
        </div>
      </div>
      <div
        className={styles.content}
        ref={elementRef}
      >
        <div
          className={styles.no_emps_message}
          style={!props.urlParams.length && props.titles ? { display: 'block' } : {}}
        >
          <h2 className={styles.message_heading}>Не выбраны сотрудники для сравнения. </h2>
          <p className={styles.message_text}>
            Добавить можно из списка сотрудников организации, на странице поиска сотрудников или на личных страницах
            сотрудников.
          </p>
        </div>
        <ul
          className={styles.content_headings}
          style={!props.deleteEmp ? {} : !props.urlParams.length ? { display: 'none' } : {}}
        >
          <li
            className={styles.content_heading}
            style={{ display: 'flex', alignItems: 'center', paddingLeft: '20px' }}
          >
            {!props.deleteEmp ? (
              <Checkbox
                label=""
                value=""
                disabled
              />
            ) : (
              <></>
            )}
            <span>Сотрудник</span>
          </li>
          {props.allSkills
            ? titles.map((item, i) => (
                <li
                  className={styles.content_heading}
                  key={i}
                >
                  {Array.isArray(item.title) ? item.title[0] : item.title}
                  <br />
                  {Array.isArray(item.title) ? item.title[1] : ''}
                </li>
              ))
            : displayTitles.map((skill: any, i: number) => (
                <li
                  className={styles.content_heading}
                  key={i}
                >
                  {Array.isArray(skill) ? skill[0] : skill}
                  <br />
                  {Array.isArray(skill) ? skill[1] : ''}
                </li>
              ))}
        </ul>
        <ul className={styles.content_employees}>
          {props.employeesToCompare.map((item) => {
            const isChecked = employeeComparison.find((el) => el === item.profile_id)?.length;
            return (
              <li
                className={styles.emp}
                key={item.profile_id}
              >
                <div className={styles.emp_person_container}>
                  <div
                    className={
                      !isChecked || props.deleteEmp ? `${styles.emp_person}` : `${styles.emp_person} ${styles.checked}`
                    }
                    onClick={() => toggleEmployee(item.profile_id)}
                  >
                    {!props.deleteEmp ? (
                      <Checkbox
                        label=""
                        value={item.profile_id}
                        checked={isChecked ? true : false}
                      />
                    ) : (
                      <></>
                    )}
                    {props.deleteEmp ? (
                      <button
                        className={styles.emp_person_btn}
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(deleteEmployeeToCompare(item.profile_id));
                          const newIds = props.urlParams?.filter((el) => el !== item.profile_id);
                          props.setUrlParams(newIds);
                          const storedIds = localStorage.getItem('employeesToCompare');
                          const storedIdsArr = storedIds?.split(',');
                          const newStoredIds = storedIdsArr?.filter((el) => el !== item.profile_id);
                          newStoredIds?.length
                            ? localStorage.setItem('employeesToCompare', newStoredIds?.join(','))
                            : {};
                          window.dispatchEvent(new Event('storage'));
                        }}
                      ></button>
                    ) : (
                      <></>
                    )}
                    <Avatar
                      img_small={item.photo_small}
                      img_main={item.photo_main}
                      width='68px'
                      height='68px'
                      marginRight='20px'
                      onClick={() => window.open(`/employee/${item.profile_id}/info`, '_blank')}
                    />
                    <div className={styles.emp_person_info}>
                      <h3
                        className={styles.emp_person_info_name}
                        onClick={() => window.open(`/employee/${item.profile_id}/info`, '_blank')}
                      >
                        {item.person.name || 'Имени нет'}
                      </h3>
                      <p className={styles.emp_person_info_jobTitle}>
                        {item.jobTitle || item.data.category || item.category}
                      </p>
                      <p
                        className={styles.emp_person_info_org}
                        style={item?.link_weight > 0.7 ? { display: 'none' } : {}}
                      >
                        {item.person.organization}
                      </p>
                    </div>
                  </div>
                </div>

                <ul
                  className={
                    !isChecked || props.deleteEmp
                      ? `${styles.emp_indicators}`
                      : `${styles.emp_indicators} ${styles.checked}`
                  }
                >
                  {props.titles
                    ? props.titles.map((el) => {
                        if (!el.value) return;
                        return (
                          <li
                            key={el.value}
                            className={`${styles.emp_indicator} ${getClass(el.value, item.data[el.value])}`}
                          >
                            {el.value === 'corpCultureLeader' && item.data[el.value] === 1 ? (
                              <CorpLeaderPlaque short />
                            ) : el.value === 'burnoutLevel' ? (
                              item.data.burnoutPoints && item.data.burnoutLevel ? (
                                `${item.data.burnoutPoints} (${item.data.burnoutLevel})`
                              ) : (
                                item.data.burnoutLevel
                              )
                            ) : (
                              item.data[el.value]
                            )}
                          </li>
                        );
                      })
                    : item.data.map((skill: any, i: number) => (
                        <li
                          key={`${skill.value}${i}`}
                          className={`${styles.emp_indicator}`}
                        >
                          {skill.value}
                        </li>
                      ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
      <Popup
        active={popupActive}
        setActive={setPopupActive}
        heading={popupInfo.heading}
        description={popupInfo.description}
        btn1Heading={popupInfo.btn1Heading}
        btn2Heading={popupInfo.btn2Heading}
        btn1OnClick={popupInfo.btn1OnClick}
        btn2OnClick={popupInfo.btn2OnClick}
      />
    </div>
  );
};

export default CopmpareTable;
