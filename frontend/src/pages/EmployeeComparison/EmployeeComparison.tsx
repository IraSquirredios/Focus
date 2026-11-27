/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Sidebar } from '@/components';
import { GenericHome, ArrowsRight } from '@heathmont/moon-icons-tw';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import accountModules from '@/config/accountModules';
import { getDataFromLocalStorage } from '@/utils';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { apiService } from '@/services';
import { setEmployeesToCompare, setupEmployeesIndicatorsToCompare } from '@/store/slices/department.store';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import CopmpareTable from '@/components/CompareTable/CopmpareTable';
import { SearchComp, SearchPopup } from '@/components';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import { TypeModule } from '@/types';
import HelpButton from '@/components/HelpButton/HelpButton';
import styles from './EmployeeComparison.module.css';

const titles = [
  { title: 'Сотрудник', value: '' },
  { title: 'Категория', value: 'category' },
  { title: 'Роль в команде', value: 'teamRole' },
  { title: 'Формат мышления', value: 'typeOfThinking' },
  { title: 'Лидер корп культуры', value: 'corpCultureLeader' },
  { title: 'Уровень выгорания', value: 'burnoutLevel' },
  { title: 'Компетентность, %', value: 'threeSixty' },
  { title: ['Компетентность', '(без самооценки)'], value: 'threeSixtyNoSelf' },
  { title: 'Оценка коллег', value: 'threeSixtyColleagues' },
  { title: 'Оценка подчиненных', value: 'threeSixtySubordinates' },
  { title: 'Оценка руководителя', value: 'threeSixtyBoss' },
  { title: 'Самооценка', value: 'threeSixtySelf' },
  { title: ['Нацеленность', 'на результат'], value: 'responsibilityEffectiveness' },
  { title: ['Социальная', 'ответственность'], value: 'focusOnNeeds' },
  { title: ['Коммуникация', 'и влияние'], value: 'communicationInfluence' },
  { title: 'Работа в команде', value: 'teamWork' },
  { title: ['Внедрение', 'изменений'], value: 'readyForChanges' },
  { title: ['Вдохновляющее', 'лидерство'], value: 'leading' },
  { title: 'Руководящие навыки', value: 'talentManagement' },
  { title: 'Стратегическое мышление', value: 'strategyThinking' }
];

const EmployeeComparison = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { employeeIds } = useParams();
  const [urlParams, setUrlParams] = useState<string[]>([]);
  const employeesToCompare = useAppSelector((state) => state.department.employeesToCompare);
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const govStructure = useAppSelector((state) => state.government.structure);
  const [employees, setEmployees] = useState<any[]>([]);
  const [employee, setEmployee] = useState<any>();
  const [searchOpen, setSearchOpen] = useState(false);

  const breadcrumbs = [
    <Link
      to="/"
      aria-label="Home"
    >
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link
      to={`/organization/${employee?.organization_data?.[0].organization_id}/employees`}
      style={{ marginLeft: '8px' }}
    >
      {employee?.organization_data &&
        (employee?.organization_data[0].additional_info?.title_abbreviation || employee.organization_data[0].title)}
    </Link>,
    <span
      key="Current"
      style={{ marginLeft: '8px' }}
    >
      Сравнение сотрудников
    </span>
  ];

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.employees.is_blocked;

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && accessToken !== 'undefined') return;
    else
      navigate('/login', {
        state: {
          prevUrl: location.pathname
        }
      });
  }, [govStructure]);

  const fetchEmployee = async (employeeId: string) => {
    try {
      const { data }: any = await apiService.request({
        name: 'getEmployeeById',
        pathParams: { employeeId }
      });
      setEmployee(data.data[0]);
    } catch {
      console.log('fetchEmployee error');
    }
  };

  const fetchSkills = async (employees: any[]) => {
    if (!employees.length) return;
    try {
      const { data }: any = await apiService.request({
        name: 'getSkills',
        pathParams: {
          evaluatedIdList: employees.map((emp) => emp.profile_id)
        }
      });

      dispatch(setupEmployeesIndicatorsToCompare(data.data));
    } catch {
      console.log('getSkills error');
    }
  };

  useEffect(() => {
    if (!employeeIds) return;
    employeeIds.split(',').forEach((item) => fetchEmployee(item));
    setUrlParams(employeeIds.split(','));
  }, [employeeIds]);

  useEffect(() => {
    if (!employee) return;
    const match = employees.find((el) => el.profile_data?.profile_id === employee.profile_data?.profile_id);
    if (match) return;
    setEmployees([...employees, employee]);
  }, [employee]);

  useEffect(() => {
    if (!employees.length) return;
    dispatch(setEmployeesToCompare(employees));
  }, [employees]);

  useEffect(() => {
    if (!employeesToCompare.length) return;
    if (employeesToCompare.length === urlParams.length) fetchSkills(employeesToCompare);
  }, [employeesToCompare.length]);

  useEffect(() => {
    if (window.location.pathname.includes('employees/comparison'))
      window.history.replaceState({}, '', `/employees/comparison/${urlParams.join(',')}`);
  }, [urlParams]);

  // const elementRef = useRef(null);
  // const [arrowDisable, setArrowDisable] = useState(true);
  // const handleHorizantalScroll = (element: HTMLUListElement, speed: number, distance: number, step: number) => {
  //   let scrollAmount = 0;
  //   const slideTimer = setInterval(() => {
  //     element.scrollLeft += step;
  //     scrollAmount += Math.abs(step);
  //     if (scrollAmount >= distance) {
  //       clearInterval(slideTimer);
  //     }
  //     if (element.scrollLeft === 0) {
  //       setArrowDisable(true);
  //     } else {
  //       setArrowDisable(false);
  //     }
  //   }, speed);
  // };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Сравнение сотрудников</title>
      </Helmet>
      <Sidebar />
      <div
        className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}
        style={employeesToCompare.length < 5 ? { height: '100vh' } : {}}
      >
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb
            breadcrumbs={breadcrumbs}
            divider={<ArrowsRight className="text-moon-16 rtl:rotate-180" />}
          />
          <div className={styles.top_container_right}>
            <SearchComp setOpen={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <h1 className={styles.heading}>Сравнение сотрудников</h1>
        <AccessGuard hasAccess={isBlocked}>
          <CopmpareTable
            titles={titles}
            employeesToCompare={employeesToCompare}
            urlParams={urlParams}
            setUrlParams={setUrlParams}
            deleteEmp
            allSkills
          />
        </AccessGuard>
      </div>
      <SearchPopup
        active={searchOpen}
        setActive={setSearchOpen}
      />
    </div>
  );
};

export default EmployeeComparison;
