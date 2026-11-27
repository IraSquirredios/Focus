/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import cn from 'classnames';
import { apiService } from '@/services';
import { skillsDesc } from '@/constants';
import { fetchReports } from '@/requests';
import navigationConfig from '@/config/navigationConfig';
import accountModules from '@/config/accountModules';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getDataFromLocalStorage, getFullname, getModuleNavigateTabs } from '@/utils';
import { EmpPollInfo, INavigationModule, TypeModule } from '@/types';
import {
  clearWidgets360V2,
  clearWidgetsSkillsV2,
  setEmployee,
  setEmployeeOrgs,
  setLeaderState,
  setWidgets360,
  setWidgets360V2,
  setWidgetsSkills,
  setWidgetsSkillsV2
} from '@/store/slices/employee.store';
import { formatWidgetSkills } from '@/composables/useWidgets';
import { employeeWidget360, employeeWidget360V2, employeeWidgetSkills, employeeWidgetSkillsV2 } from '@/mocks/widgets';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import HelpButton from '@/components/HelpButton/HelpButton';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import { getWidgetCapture } from '@/components/widgets/scripts/getWidgetCapture';
import { CompareBtn, LoadingPage, SearchComp, SearchPopup, Sidebar, StructureTabs } from '../../components/index';
import Avatar from '@/components/Avatar/Avatar';
import Info from './Info/Info';
import Stats from './Stats/Stats';
import Polls from './Polls/Polls';
import Tasks from './Tasks/Tasks';
import EmpReports from '../Reports/EmpReports/EmpReports';
import styles from './Employee.module.css';


export type ReportInfo = {
  name: string;
  jobTitle: string;
  image: string;
  organization: string;
  category: string;
  phoneNumber: string;
  email: string;
  controlledOrgs: string[];
  thinkingFormat: string;
  thinkingFormatDesc: string;
  teamRole: string;
  teamRoleDesc: string;
  burnoutLevel: string;
  burnoutLevelDesc: string;
  radarUrl: string;
  chartUrl: string;
};

type CompareBtn = {
  display: boolean;
  label: string;
  subLabel?: string;
  onClick: () => void;
  onClickArg?: (arg: string[]) => void;
  empInfo?: ReportInfo;
  name?: string;
  disabled: boolean;
};

type Skill = {
  skill_id: string;
  skill_name: string;
  skill_value: string;
};

const Employee = () => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const employee = useAppSelector((state) => state.employee.employee);
  const govStructure = useAppSelector((state) => state.government.structure);
  const { widgets360, widgetsSkills, widgets360V2, widgetsSkillsV2, employeeOrgs } = useAppSelector(
    (state) => state.employee
  );
  const [urlRadar, setUrlRadar] = useState<string>('');
  const [urlChart, setUrlChart] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [polls, setPolls] = useState<EmpPollInfo[]>([]);
  const [title, setTitle] = useState<string>('');
  const [loaded, setLoaded] = useState<boolean>(false);
  const [employeesToCompare, setEmployeesToCompare] = useState<string[]>([]);
  const [reportAvialable, setReportAvialable] = useState<boolean>(false);
  const [empInfo, setEmpInfo] = useState<ReportInfo>();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [compareBtns, setCompareBtns] = useState<CompareBtn[]>([]);
  const [_test, setTest] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('info');
  const { employeeId, section } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  /** конфигурация табов */
  const localNavSettingsConfig: INavigationModule = getDataFromLocalStorage('navSettings')?.employee;
  const baseTabs = Array.isArray(localNavSettingsConfig?.items)
  ? getModuleNavigateTabs(localNavSettingsConfig)
  : getModuleNavigateTabs(navigationConfig.employee);
  console.log('baseTabs structure:', baseTabs);
  // Добавляем таб "Цели и задачи"
  const mainTabs = [
    ...baseTabs,
    {
      heading: 'Цели и задачи',
      icon: null,
      is_active: true,
      is_hidden: false,
      is_blocked: false,
      items: null,
      title: 'Цели и задачи',
      to: {
        module: '/employee',
        params: {
          board: 'tasks'
        }
      }
    }
  ];

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.employees.is_blocked;

  const checkPDF = async () => {
    const resp = await apiService
      .request({ name: 'checkReportById', pathParams: { profile_id: employeeId } })
      .then((resp: any) => resp);
    return resp.status === 200 ? setReportAvialable(true) : setReportAvialable(false);
  };

  const getAssessment = (profile_id: string) => {
    return apiService
      .request({ name: 'getSkills', pathParams: { evaluatedIdList: [profile_id] } })
      .then((resp: any) => resp.data.data)
      .catch(() => console.log('fetchSkills error'));
  };

  const getReports = async () => {
    if (!employeeId) return;
    const result: EmpPollInfo[] = await fetchReports(employeeId);
    if (result.length) {
      setPolls(result);
    }
  };

  useEffect(() => {
    getReports();
  }, []);

  useEffect(() => {
    if (location.pathname.includes('report')) setActiveTab('report');
  }, [location.pathname]);

  const getSkills = async () => {
    const result = await getAssessment(employee.profile_data.profile_id);
    if (!result.length) return;
    const res = result[0].skills.map((el: any) => {
      return {
        skill_id: el.skill_id,
        skill_name: el.title,
        skill_value: el.assessment.organization?.value
      };
    });
    const localSkills = res.filter((el: any) => {
      return (
        el.skill_id === 'decd8404-1d2e-4a7e-9b06-5e730ea3589d' ||
        el.skill_id === 'beee95e3-5fc9-45ad-a89b-992eeb2e3d59' ||
        el.skill_id === '12858222-5167-42a7-8110-8ab440d0bbb0' ||
        el.skill_id === '614e00cf-0706-421d-85bd-c1e13111ff8b'
      );
    });
    setSkills(localSkills);
  };

  const fetchEmployee = async () => {
    try {
      const { data }: any = await apiService.request({
        name: 'getEmployeeById',
        pathParams: { employeeId }
      });

      dispatch(setEmployee(data.data[0]));
    } catch {
      console.log('fetchEmployee error');
    }
  };

  const fetchSkills = async () => {
    if (!employeeId) return;
    const data = await getAssessment(employeeId);
    if (!data) return;

    const skills = formatWidgetSkills(employeeWidgetSkills, data[0].skills);
    const skillsV2 = formatWidgetSkills(employeeWidgetSkillsV2, data[0].skills);
    const w360 = formatWidgetSkills(employeeWidget360, data[0].skills);
    const w360V2 = formatWidgetSkills(employeeWidget360V2, data[0].skills);

    dispatch(setWidgetsSkills(skills));
    dispatch(setWidgetsSkillsV2(skillsV2));
    dispatch(setWidgets360V2(w360V2));
    dispatch(setWidgets360(w360));
    dispatch(setLeaderState(data[0].skills));
  };

  const fetchOrgs = async () => {
    try {
      const { data }: any = await apiService.request({
        name: 'getEmployeeOrgsById',
        pathParams: { employeeId }
      });

      dispatch(setEmployeeOrgs(data.data));
    } catch {
      console.log('fetchSkills error');
    }
  };

  const fetchAll = async () => {
    await Promise.all([fetchOrgs(), fetchEmployee(), fetchSkills()]);
    setLoaded(true);
  };

  useEffect(() => {
    if (!employee?.profile_data?.profile_id) return;
    getSkills();
  }, [employee]);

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

  useEffect(() => {
    checkPDF();
    const checkLocalStoarge = () => {
      const empsString = localStorage.getItem('employeesToCompare');
      const employees = empsString?.split(',');
      employees ? setEmployeesToCompare(employees) : {};
    };
    checkLocalStoarge();
    window.addEventListener('storage', checkLocalStoarge);
    return () => {
      window.removeEventListener('storage', checkLocalStoarge);
    };
  }, []);

  useEffect(() => {
    if (!skills) return;
    setEmpInfo({
      name: getFullname(
        employee?.profile_data?.first_name,
        employee?.profile_data?.last_name,
        employee?.profile_data?.middle_name
      ),
      jobTitle:
        (employee.specialty_data?.length
          ? employee?.specialty_data[0].title
          : employee?.profile_data?.project_info?.category) || '',
      image: employee?.profile_data?.photo_main,
      organization: employee.organization_data ? employee?.organization_data[0].title : '',
      category: employee?.profile_data?.project_info?.category || '',
      phoneNumber:
        (employee.organization_data
          ? employee?.organization_data[0].contact_phone?.map((item) => {
              if (item.title === 'приемная') return item.value;
            })[0]
          : '') || '',
      email:
        (employee.organization_data && employee?.organization_data[0].contact_email?.find((el) => el)?.value) || '',
      controlledOrgs: employeeOrgs.map((el) => el.organization_data[0].title),
      thinkingFormat: skills
        ? skills.find((el) => el.skill_id === '614e00cf-0706-421d-85bd-c1e13111ff8b')?.skill_value || ''
        : '',
      thinkingFormatDesc:
        skillsDesc
          .find((el) => el.skill_id === '614e00cf-0706-421d-85bd-c1e13111ff8b')
          ?.descs.find(
            (el) => el.name === skills.find((el) => el.skill_id === '614e00cf-0706-421d-85bd-c1e13111ff8b')?.skill_value
          )?.desc || '',
      teamRole: skills.find((el) => el.skill_id === 'decd8404-1d2e-4a7e-9b06-5e730ea3589d')?.skill_value || '',
      teamRoleDesc:
        skillsDesc
          .find((el) => el.skill_id === 'decd8404-1d2e-4a7e-9b06-5e730ea3589d')
          ?.descs.find(
            (el) => el.name === skills.find((el) => el.skill_id === 'decd8404-1d2e-4a7e-9b06-5e730ea3589d')?.skill_value
          )?.desc || '',
      burnoutLevel: !skills.find((el) => el.skill_id === '12858222-5167-42a7-8110-8ab440d0bbb0')?.skill_value
        ? ''
        : `${skills.find((el) => el.skill_id === '12858222-5167-42a7-8110-8ab440d0bbb0')?.skill_value} (${skills.find((el) => el.skill_id === 'beee95e3-5fc9-45ad-a89b-992eeb2e3d59')?.skill_value})`,
      burnoutLevelDesc: '',
      radarUrl: urlRadar,
      chartUrl: urlChart
    });
  }, [employee, skills, urlRadar, urlChart]);

  useEffect(() => {
    setTimeout(() => {
      setTest(true);
    }, 1000);
  }, []);

  useEffect(() => {
    if (!empInfo) return;

    setCompareBtns([
      {
        label: 'Добавить к сравнению',
        subLabel: ` ${employeesToCompare.length}`,
        onClick: () => {
          if (!localStorage.getItem('employeesToCompare')) {
            if (employeeId) {
              localStorage.setItem('employeesToCompare', employeeId);
              window.dispatchEvent(new Event('storage'));
            }
          } else if (employeeId) {
            const empsString = localStorage.getItem('employeesToCompare');
            const employees = empsString?.split(',');
            const alreadyAdded = employees?.find((el) => el === employeeId);
            if (alreadyAdded) return;
            employees?.push(employeeId);
            localStorage.setItem('employeesToCompare', employees ? employees?.join(',') : '');
            window.dispatchEvent(new Event('storage'));
          }
        },
        disabled: false,
        display: true
      },
      {
        display: true,
        label: '',
        empInfo: empInfo,
        name: empInfo?.name,
        onClick: () => {},
        disabled: false
      }
    ]);
  }, [empInfo]);

  useEffect(() => {
    if (!employee) return;
    setTitle(
      `${getFullname(employee?.profile_data?.first_name, employee?.profile_data?.last_name, employee?.profile_data?.middle_name)} \\ ${
        employee.organization_data && employee?.organization_data[0].title
      }`
    );
  }, [employee]);

  useEffect(() => {
    if (widgets360.length && widgetsSkills.length && widgets360V2.length && widgetsSkillsV2.length) {
      const timeoutId = setTimeout(() => {
        getWidgetCapture('#radar').then(setUrlRadar);
        getWidgetCapture('#chart').then(setUrlChart);
      }, 5000);

      // Возвращаем функцию очистки, чтобы отменить таймер при размонтировании
      return () => clearTimeout(timeoutId);
    }
  }, [widgets360, widgetsSkills, widgets360V2, widgetsSkillsV2]);

  useEffect(() => {
    switch (section) {
      case `info`:
        setActiveTab('info');
        break;
      case `stats`:
        setActiveTab('stats');
        break;
      case `polls`:
        setActiveTab('polls');
        break;
      case `tasks`:
        setActiveTab('tasks');
        break;
    }

    fetchAll();
  }, []);

  useEffect(() => {
    return () => {
      dispatch(clearWidgets360V2());
      dispatch(clearWidgetsSkillsV2());
    };
  }, []);

  const breadcrumbs = [
    <Link
      to="/"
      aria-label="Home"
    >
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link
      to={`/organization/${employee.organization_data && employee.organization_data[0].organization_id}/employees`}
      style={{ marginLeft: '8px' }}
    >
      {employee.organization_data &&
        (employee?.organization_data[0].additional_info?.title_abbreviation || employee.organization_data[0].title)}
    </Link>,
    <span
      key="Current"
      style={{ marginLeft: '8px' }}
    >
      {getFullname(
        employee?.profile_data?.first_name,
        employee?.profile_data?.last_name,
        employee?.profile_data?.middle_name
      )}
    </span>
  ];

  const breadcrumbsBoss = [
    <Link
      to="/"
      aria-label="Home"
    >
      <GenericHome className="text-moon-24" />
    </Link>,
    <span
      key="Current"
      style={{ marginLeft: '8px' }}
    >
      {getFullname(
        employee?.profile_data?.first_name,
        employee?.profile_data?.last_name,
        employee?.profile_data?.middle_name
      )}
    </span>
  ];

  const breadcrumbsReport = [
    <Link
      to="/"
      aria-label="Home"
    >
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link
      to={`/organization/${employee.organization_data && employee.organization_data[0].organization_id}/employees`}
      style={{ marginLeft: '8px' }}
    >
      {employee.organization_data &&
        (employee?.organization_data[0].additional_info?.title_abbreviation || employee.organization_data[0].title)}
    </Link>,
    <Link
      to={`/employee/${employeeId}`}
      style={{ marginLeft: '8px' }}
      onClick={() => setActiveTab('info')}
    >
      {getFullname(
        employee?.profile_data?.first_name,
        employee?.profile_data?.last_name,
        employee?.profile_data?.middle_name
      )}
    </Link>
  ];

  return (
    <section
      id="empPage"
      className={`${styles.container} employee_page`}
    >
      <Helmet>
        <title>{title}</title>
      </Helmet>
      <Sidebar />
      {loaded ? (
        <main
          className={cn(styles.main, { [styles.main_small]: isMenuSmall })}
          style={
            activeTab === 'info' ||
            !widgets360.length ||
            !widgetsSkills.length ||
            !widgets360V2.length ||
            !widgetsSkillsV2.length
              ? { height: '100vh' }
              : {}
          }
        >
          <BackToTopBtn />
          <div className={styles.top_container}>
            <Breadcrumb
              breadcrumbs={
                employee.specialty_data?.length && employee.specialty_data[0].weight > 0.7
                  ? breadcrumbsBoss
                  : activeTab === 'report'
                    ? breadcrumbsReport
                    : breadcrumbs
              }
              divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />}
            />
            <div className={styles.top_container_right}>
              <CompareBtn />
              <SearchComp setOpen={setSearchOpen} />
              <HelpButton />
            </div>
          </div>
          <AccessGuard hasAccess={isBlocked}>
            <div className={styles.content_container}>
              <article className={styles.leftside_container}>
                <div className={styles.leftside_image}>
                  <Avatar
                    img_small={employee?.profile_data?.photo_small}
                    img_main={employee?.profile_data?.photo_main}
                    className={styles.leftside_image_img}
                  />
                  <span className={styles.leftside_image_text}>
                    скоро здесь появится <br /> фото сотрудника
                  </span>
                </div>
                <div className={styles.leftside_info}>
                  <p className={styles.leftside_employee_name}>
                    {getFullname(
                      employee?.profile_data?.first_name,
                      employee?.profile_data?.last_name,
                      employee?.profile_data?.middle_name
                    )}
                  </p>
                  <p className={styles.leftside_employee_job}>
                    {(employee.specialty_data?.length && employee?.specialty_data?.[0]?.title) || ''}
                  </p>
                </div>
              </article>

              <article className={styles.rightside_container}>
                {activeTab !== 'report' && (
                  <StructureTabs
                    tabs={mainTabs}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    page="/employee"
                  />
                )}
                {empInfo && (
                  <div className={styles.employee_info_container}>
                    <Info
                      isVisible={activeTab === 'info'}
                      key={activeTab === 'info' ? `info-${activeTab}` : 'info'}
                      radarUrl={urlRadar}
                      chartUrl={urlChart}
                      compareBtnItems={compareBtns}
                      reportAvialable={reportAvialable}
                    />
                    <Stats
                      isVisible={activeTab === 'stats'}
                      key={activeTab === 'stats' ? `stats-${activeTab}` : 'stats'}
                      compareBtnItems={compareBtns}
                      reportAvialable={reportAvialable}
                    />
                    <Polls
                      isVisible={activeTab === 'polls'}
                      polls={polls}
                    />
                    <Tasks
                      isVisible={activeTab === 'tasks'}
                      key={activeTab === 'tasks' ? `tasks-${activeTab}` : 'tasks'}
                      employeeId={employeeId}
                    />
                    <EmpReports
                      isVisible={activeTab === 'report'}
                      empInfo={empInfo}
                    />
                  </div>
                )}
              </article>
            </div>
          </AccessGuard>
        </main>
      ) : (
        <div className={`${styles.loading_container}`}>
          <LoadingPage />
        </div>
      )}
      <SearchPopup
        active={searchOpen}
        setActive={setSearchOpen}
      />
    </section>
  );
};

export default Employee;
