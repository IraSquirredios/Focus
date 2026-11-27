import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { formatWidgetCommon } from '@/composables/useWidgetsCommon';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { departmentWidgets } from '@/mocks/widgets';
import accountModules from '@/config/accountModules';
import navigationConfig from '@/config/navigationConfig';
import { apiService } from '@/services';
import { setDepartment, setEmployees, setTeams, setWidgets } from '@/store/slices/department.store';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ArrowsRight, GenericHome } from '@heathmont/moon-icons-tw';
import { Sidebar, StructureTabs, CompareBtn, SearchComp, SearchPopup } from '../../components/index';
import { getDataFromLocalStorage, getModuleNavigateTabs } from '@/utils';
import Employees from '../Employees/Employees';
import About from './About/About';
import Stats from './Stats/Stats';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import Polls from './Polls/Polls';
import { fetchOrgInfo, fetchPollsByCompId, getTeams } from '@/requests';
import { TypeModule, PollInfo, INavigationModule } from '@/types';
import HelpButton from '@/components/HelpButton/HelpButton';
import Structure from './Structure/Structure';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './Department.module.css';

const Department = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { department, employees } = useAppSelector((state) => state.department);
  const { indicators, allStats, structure } = useAppSelector((state) => state.government);
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const path = window.location.pathname;
  const [searchOpen, setSearchOpen] = useState(false);
  const [polls, setPolls] = useState<PollInfo[]>([]);
  const [empsLoading, setEmpsLoading] = useState(false);
  const [title, setTitle] = useState('');
  const { orgId, section } = useParams();
  const [activeTab, setActiveTab] = useState(section || 'about');
  const [pollsLoading, setPollsLoading] = useState(false);

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.organization.is_blocked;

  /** конфигурация табов */
  const localNavSettingsConfig: INavigationModule = getDataFromLocalStorage('navSettings')?.organizations;
  const mainTabs = Array.isArray(localNavSettingsConfig?.items)
    ? getModuleNavigateTabs(localNavSettingsConfig)
    : getModuleNavigateTabs(navigationConfig.organizations);

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && accessToken !== 'undefined') return;
    else
      navigate('/login', {
        state: {
          prevUrl: location.pathname
        }
      });
  }, [structure]);

  useEffect(() => {
    setTitle(`${department?.title}`);
  }, [activeTab, department]);

  useEffect(() => {
    switch (path) {
      case `/organization/${orgId}/about`:
        setActiveTab('about');
        break;
      case `/organization/${orgId}/employees`:
        setActiveTab('employees');
        break;

      case `/organization/${orgId}/stats`:
        setActiveTab('stats');
        break;
      case `/organization/${orgId}/polls`:
        setActiveTab('polls');
        break;
    }
  }, [orgId, path]);

  const getOrgInfo = async () => {
    if (!orgId) return;
    const result = await fetchOrgInfo(orgId);
    dispatch(setDepartment(result[0]));
  };

  const fetchTeams = async (orgId: string) => {
    const result = await getTeams(orgId);
    dispatch(setTeams(result));
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await apiService.request({
          name: 'getCommonIndicatorsByOrganization',
          pathParams: { organizationId: orgId }
        });
        const widgets = formatWidgetCommon(departmentWidgets, data?.stat[0].values, indicators, allStats);
        dispatch(setWidgets(widgets));
      } catch {
        console.log('fetchStats error');
      }
    };

    const fetchEmployees = async () => {
      setEmpsLoading(true);
      try {
        const { data }: any = await apiService.request({
          name: 'getEmployessByOrgId',
          pathParams: { orgId }
        });
        dispatch(setEmployees(data.data));
        setEmpsLoading(false);
      } catch {
        console.log('fetchEmployees error');
        dispatch(setEmployees([]));
        setEmpsLoading(false);
      }
    };
    getOrgInfo();
    fetchStats();
    fetchEmployees();
  }, [orgId]);

  useEffect(() => {
    if (!orgId) return;
    fetchTeams(orgId);
  }, [orgId]);

  const breadcrumbs = [
    <Link to="/" aria-label="Home" key="Home" style={{ marginRight: '8px' }}>
      <GenericHome className="text-moon-24" style={{ marginRight: '8px', marginBottom: '-20px' }} />
    </Link>,
    <span key="Current" style={{ marginLeft: '8px' }}>
      {department?.title}
    </span>
  ];

  const decideSection = () => {
    switch (section) {
      case 'about':
        return <About />;
      case 'employees':
        return <Employees loading={empsLoading} employees={employees} page="organization" />;
      case 'structure':
        return <Structure />;
      case 'stats':
        return <Stats />;
      case 'polls':
        return <Polls polls={polls} loading={pollsLoading} />;
    }
  };

  const getPolls = async () => {
    setPollsLoading(true);
    const compId = localStorage.getItem('companyId');
    if (compId) {
      const res: PollInfo[] = await fetchPollsByCompId(compId);
      setPolls(res);
      setPollsLoading(false);
    }
  };

  useEffect(() => {
    getPolls();
  }, []);

  return (
    <div className={styles.container}>
      <Helmet>
        <title>{title}</title>
      </Helmet>
      <Sidebar />
      <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`} style={activeTab === 'about' || activeTab === 'employees' ? { height: '100vh' } : {}}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb
            breadcrumbs={breadcrumbs}
            divider={<ArrowsRight className="text-moon-16 rtl:rotate-180" style={{ verticalAlign: 'center' }} />}
          />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <h1 className={styles.heading}>{department ? department.title : ''}</h1>

        <AccessGuard hasAccess={isBlocked}>
          <StructureTabs
            tabs={mainTabs}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            page="/organization"
          />
          {decideSection()}
        </AccessGuard>
      </main>
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </div>
  );
};

export default Department;
