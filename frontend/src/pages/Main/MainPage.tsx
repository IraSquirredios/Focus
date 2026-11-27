/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAppSelector } from '@/hooks';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import type { TypeModule, Organization, INavigationModule } from '@/types';
import { getDataFromLocalStorage, getModuleNavigateTabs } from '@/utils';
import accountModules from '@/config/accountModules';
import navigationConfig from '@/config/navigationConfig';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import { CompareBtn, SearchComp, SearchPopup, Sidebar, StructureTabs, TabsComponent } from '../../components/index';
import { indicators, organizationTypeFilterSettings, product } from '../../constants';
import HelpButton from '@/components/HelpButton/HelpButton';
import CommonStats from './CommonStats/CommonStats';
import Structure from './Structure/Structure';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './Main.module.css';
import './Tabs.css';

const breadcrumbs = [
  <Link
    to="/"
    aria-label="Home"
  >
    <GenericHome className="text-moon-24" />
  </Link>
];

type OrganizationTypeDictionaryEntry = (typeof organizationTypeFilterSettings.dictionary)[number];
type OrganizationTypeCode = OrganizationTypeDictionaryEntry['value'];
type OrganizationTypeCounts = Partial<Record<OrganizationTypeCode, number>>;

const organizationTypeDictionaryEntries = organizationTypeFilterSettings.dictionary;
const preferredOrganizationTypeOrder: ReadonlyArray<OrganizationTypeCode> =
  organizationTypeFilterSettings.preferredOrder;
const restOrganizationTypeOrder = organizationTypeFilterSettings.restOrder;
const enabledOrganizationTypeEntries = organizationTypeDictionaryEntries.filter(
  ({ filterDisabled }) => !filterDisabled
);
const organizationTypeDictionaryMap = organizationTypeDictionaryEntries.reduce<
  Record<OrganizationTypeCode, OrganizationTypeDictionaryEntry>
>(
  (acc, entry) => {
    acc[entry.value] = entry;
    return acc;
  },
  {} as Record<OrganizationTypeCode, OrganizationTypeDictionaryEntry>
);
const organizationTypeDictionaryIndexMap = organizationTypeDictionaryEntries.reduce<
  Record<OrganizationTypeCode, number>
>(
  (acc, entry, index) => {
    acc[entry.value] = index;
    return acc;
  },
  {} as Record<OrganizationTypeCode, number>
);
const organizationTypeCollator = new Intl.Collator('ru', { sensitivity: 'base' });

const createDepartmentTabs = (orgs: Organization[] | null) => {
  if (!orgs?.length) return [];

  const counts = orgs.reduce<OrganizationTypeCounts>((acc, org) => {
    const organizationType = org.organization_type as OrganizationTypeCode | undefined;
    if (!organizationType) return acc;

    if (!organizationTypeDictionaryMap[organizationType]) {
      return acc;
    }

    acc[organizationType] = (acc[organizationType] ?? 0) + 1;
    return acc;
  }, {});

  const sortedEntries = enabledOrganizationTypeEntries
    .filter(({ value }) => !!counts[value])
    .sort((a, b) => {
      const aPreferredIndex = preferredOrganizationTypeOrder.indexOf(a.value);
      const bPreferredIndex = preferredOrganizationTypeOrder.indexOf(b.value);

      if (aPreferredIndex !== -1 && bPreferredIndex !== -1) {
        return aPreferredIndex - bPreferredIndex;
      }

      if (aPreferredIndex !== -1) return -1;
      if (bPreferredIndex !== -1) return 1;

      if (restOrganizationTypeOrder === 'dictionary') {
        return organizationTypeDictionaryIndexMap[a.value] - organizationTypeDictionaryIndexMap[b.value];
      }

      return organizationTypeCollator.compare(a.filterLabel.plural, b.filterLabel.plural);
    });

  return sortedEntries.map(({ value, filterLabel }) => {
    const count = counts[value] ?? 0;
    const label = count > 1 ? filterLabel.plural : filterLabel.singular;

    return {
      name: label,
      value
    };
  });
};

const MainPage = () => {
  const [majorTab, setMajorTab] = useState<string>('structure');
  const [indicator, setIndicator] = useState(indicators[0].value);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountTitle, setAccountTitle] = useState<string>('');
  const [title, setTitle] = useState('Сигма');
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const govStructure = useAppSelector((state) => state.government.structure);
  const { organizations } = useAppSelector((state) => state.government);
  const pathname = window.location.pathname;
  const navigate = useNavigate();
  const location = useLocation();
  const departmentTabs = useMemo(() => createDepartmentTabs(organizations), [organizations]);

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.organization.is_blocked;

  /** конфигурация табов */
  const localNavSettingsConfig: INavigationModule = getDataFromLocalStorage('navSettings')?.main;
  const mainTabs = Array.isArray(localNavSettingsConfig?.items)
    ? getModuleNavigateTabs(localNavSettingsConfig)
    : getModuleNavigateTabs(navigationConfig.main);

  useEffect(() => {
    mainTabs.map((tab) => {
      if (pathname.includes(tab.to.params.board)) setMajorTab(tab.to.params.board);
    });
  }, [pathname]);

  useEffect(() => {
    const parsed = getDataFromLocalStorage('baseSettings');
    const value = parsed?.account_title?.value;
    if (value) setAccountTitle(value);
  }, []);

  useEffect(() => {
    const baseTitle = accountTitle || product['name'];
    setTitle(`${baseTitle} \\ ${mainTabs[mainTabs.findIndex((tab) => tab.to.params.board === majorTab)].title}`);
  }, [majorTab, accountTitle]);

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
    if (location.pathname === '/') setMajorTab('structure');
  }, [location.pathname]);

  return (
    <div className={styles.container}>
      <Helmet>
        <title>{title}</title>
      </Helmet>
      <Sidebar />
      <main
        className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}
        style={majorTab === 'structure' || majorTab === 'list' ? { height: '100vh' } : {}}
      >
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb
            breadcrumbs={breadcrumbs}
            divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />}
          />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <h1 className={styles.heading}>{accountTitle || product['name']}</h1>
        <AccessGuard hasAccess={isBlocked}>
          <StructureTabs
            tabs={mainTabs}
            activeTab={majorTab}
            setActiveTab={setMajorTab}
            page="/organizations"
          />
          {majorTab === 'structure' ? (
            <Structure />
          ) : majorTab === 'stats' ? (
            <CommonStats />
          ) : (
            <TabsComponent
              page="main"
              indicators={indicators}
              tabs={departmentTabs}
              indicator={indicator}
              setIndicator={setIndicator}
            />
          )}
        </AccessGuard>
      </main>
      <SearchPopup
        active={searchOpen}
        setActive={setSearchOpen}
      />
    </div>
  );
};

export default MainPage;
