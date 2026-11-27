import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ArrowsRight, GenericHome } from '@heathmont/moon-icons-tw';
import { getTeamById, getTeamMembers } from '@/requests';
import { useAppDispatch, useAppSelector } from '@/hooks';
import accountModules from '@/config/accountModules';
import navigationConfig from '@/config/navigationConfig';
import { setTeam, setTeamMembersInfo } from '@/store/slices/team.store';
import { getDataFromLocalStorage, getFullname, getModuleNavigateTabs } from '@/utils';
import { TypeModule, Team, INavigationModule } from '@/types';
import { Sidebar, StructureTabs, CompareBtn, SearchComp, SearchPopup, LoadingPage } from '../../components/index';
import Employees from '../Employees/Employees';
import HelpButton from '@/components/HelpButton/HelpButton';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './Team.module.css';

const TeamPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { organizations } = useAppSelector((state) => state.government);
  const { team, membersInfo } = useAppSelector((state) => state.team);
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const [searchOpen, setSearchOpen] = useState(false);
  const [empsLoading, setEmpsLoading] = useState(false);
  const [title, setTitle] = useState('');
  const { orgId, teamId, section } = useParams();
  const [activeTab, setActiveTab] = useState(section || 'employees');
  const [breadcrumbs, setBreadcrumbs] = useState<Element[]>([]);
  const accessToken = localStorage.getItem('accessToken');

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.organization.is_blocked;

  /** конфигурация табов */
  const localNavSettingsConfig: INavigationModule = getDataFromLocalStorage('navSettings')?.team;
  const mainTabs = Array.isArray(localNavSettingsConfig?.items)
    ? getModuleNavigateTabs(localNavSettingsConfig)
    : getModuleNavigateTabs(navigationConfig.team);
    
  useEffect(() => {
    if (accessToken && accessToken !== 'undefined') return;
    else
      navigate('/login', {
        state: {
          prevUrl: location.pathname
        }
      });
  }, []);

  useEffect(() => {
    setTitle(`${team?.title}`);
  }, [activeTab, team]);

  const fetchTeamById = async (teamId: string) => {
    setEmpsLoading(true);
    const teamInfo: Team[] = await getTeamById(teamId);
    const teamMembers = await getTeamMembers(teamId);
    if (!teamMembers.length) {
      dispatch(setTeamMembersInfo([]));
      setEmpsLoading(false);
      return;
    }

    const membersFormatted = teamMembers[0].team_members.map((el: any) => ({
      person: {
        name: getFullname(el.profile_data.first_name, el.profile_data.last_name, el.profile_data.middle_name),
        photo_small: '',
        profile_id: el.profile_data.profile_id,
        organization: el.organization_data[0].additional_info.title_abbreviation
      },
      organization_id: el.organization_data[0].organization_id,
      birth_date: el.profile_data.birth_date,
      first_name: el.profile_data.first_name,
      last_name: el.profile_data.last_name,
      middle_name: el.profile_data.middle_name,
      photo_main: '',
      photo_small: '',
      profile_code: el.profile_data.profile_id,
      profile_id: el.profile_data.profile_id,
      profile_id_link: el.profile_data.profile_id,
      profile_type: el.profile_data.profile_type,
      sex: '',
      link_weight: 0,
      data: {
        potential: '',
        threeSixty: '',
        threeSixtyNoSelf: '',
        threeSixtyColleagues: '',
        threeSixtySubordinates: '',
        threeSixtyBoss: '',
        threeSixtySelf: '',
        typeOfThinking: '',
        corpCultureLeader: '',
        teamRole: '',
        burnoutLevel: '',
        burnoutPoints: '',
        category: el.specialty_data?.title?.RU || '',
        responsibilityEffectiveness: '',
        focusOnNeeds: '',
        communicationInfluence: '',
        teamWork: '',
        readyForChanges: '',
        leading: '',
        talentManagement: '',
        strategyThinking: '',
        contacts: '',
        phoneNumber: '',
        email: ''
      },
      jobTitle: el.specialty_data?.title?.RU
    }));
    dispatch(setTeam(teamInfo[0]));
    dispatch(setTeamMembersInfo(membersFormatted));
    setEmpsLoading(false);
  };

  useEffect(() => {
    if (!teamId) return;
    fetchTeamById(teamId);
  }, [teamId]);

  useEffect(() => {
    if (!organizations?.length || !orgId || !team) return;
    const org = organizations?.find((el) => el.organization_id === orgId);
    const breadcrumbs = [
      <Link to="/" aria-label="Home" key="Home" style={{ marginRight: '8px' }}>
        <GenericHome className="text-moon-24" style={{ marginRight: '8px', marginBottom: '-20px' }} />
      </Link>,
      <Link to={`/organization/${orgId}/structure`} style={{ marginRight: '8px', marginLeft: '8px' }}>
        {org?.additional_info?.title_abbreviation || org?.title}
      </Link>,
      <span key="Current" style={{ marginLeft: '8px' }}>
        {team.title}
      </span>
    ];
    // @ts-expect-error any
    setBreadcrumbs(breadcrumbs);
  }, [organizations, orgId, team]);

  const decideSection = () => {
    switch (section) {
      case 'employees':
        return <Employees loading={empsLoading} employees={membersInfo} page="team" />;
    }
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>{title}</title>
      </Helmet>
      <Sidebar />
      <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`} style={activeTab === 'about' || activeTab === 'employees' ? { height: '100vh' } : {}}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          {/* @ts-expect-error any */}
          <Breadcrumb breadcrumbs={breadcrumbs} divider={<ArrowsRight className="text-moon-16 rtl:rotate-180" style={{ verticalAlign: 'center' }} />} />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <h1 className={styles.heading}>{team ? team.title : ''}</h1>

        <AccessGuard hasAccess={isBlocked}>
          <StructureTabs tabs={mainTabs} activeTab={activeTab} setActiveTab={setActiveTab} page="/organization" />
          {empsLoading ? <LoadingPage /> : decideSection()}
        </AccessGuard>
      </main>
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </div>
  );
};

export default TeamPage;
