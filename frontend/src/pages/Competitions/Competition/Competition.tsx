/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Breadcrumb from '@heathmont/moon-core-tw/lib/breadcrumb/Breadcrumb';
import { GenericHome } from '@heathmont/moon-icons-tw';
import ControlsChevronRight from '@heathmont/moon-icons-tw/icons/ControlsChevronRight';
import cn from 'classnames';
import { applicationActions } from '@/store/slices/application/application.store';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useFetchCompetition } from '@/customHooks/useFetchCompetition';
import { INavigationModule } from '@/types';
import { appSettings } from '@/settings';
import { getDataFromLocalStorage, getModuleNavigateTabs } from '@/utils';
import { Can } from '@/components/Can/Can';
import HelpButton from '@/components/HelpButton/HelpButton';
import navigationConfig from '@/config/navigationConfig';
import Sidebar from '@/components/Sidebar/Sidebar';
import CompareBtn from '@/components/CompareBtn/CompareBtn';
import SearchComp from '@/components/Search/SearchComp';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import LoadingPage from '@/components/ResultPages/LoadingPage';
import StructureTabs from '@/components/StructureTabs/StructureTabs';
import SearchPopup from '@/components/Search/SearchPopup';
import ApplicationsList from '../ApplicationsList/ApplicationsList';
import PaginationComp from '@/components/Pagination/Pagination';
import styles from './Competition.module.css';

const Competition = () => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const [majorTab, setMajorTab] = useState<string>('applications');
  const [activeCategory, setActiveCategory] = useState<string>('Все заявки');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { id } = useParams();

  const {
    competition,
    applications,
    loading,
    fetchingMore,
    hasMoreApiData,
    notFound,
    fetchApplications,
    fetchCompetition,
    loadNextApiBatch
  } = useFetchCompetition({ questId: id });

  const pathname = window.location.pathname;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleGetApplicationsByStatus = (status: string) => {
    return applications.filter((application) => application.status === status);
  };

  const newApps = handleGetApplicationsByStatus('in progress');
  const approvedApps = handleGetApplicationsByStatus('approved');
  const rejectedApps = handleGetApplicationsByStatus('rejected');
  const draftApps = handleGetApplicationsByStatus('draft');

  const isContestantOrOrg =
    localStorage.getItem('groups') === 'contestants' || localStorage.getItem('groups') === 'organization';

  /** конфигурация табов */
  const localNavSettingsConfig: INavigationModule = getDataFromLocalStorage('navSettings')?.competitions;
  const mainTabs = Array.isArray(localNavSettingsConfig?.items)
    ? getModuleNavigateTabs(localNavSettingsConfig)
    : getModuleNavigateTabs(navigationConfig.competitions);

  const { competitionsPerPage } = appSettings;
  const [currentPage, setCurrentPage] = useState<number>(0); // текущая страница
  const [itemsPerPage, setItemsPerPage] = useState<number>(competitionsPerPage); // заявок на странице

  /** сортируем по дате последнего изменения */
  const sortedApplications = useMemo(() => {
    return [...applications].sort((a, b) => new Date(b.modified_date).getTime() - new Date(a.modified_date).getTime());
  }, [applications]);

  const baseBreadcrumbs = [
    <Link
      to="/"
      aria-label="Home"
    >
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link
      to="/competitions"
      style={{ marginLeft: '8px' }}
    >
      Конкурсы
    </Link>,
    <span
      key="Current"
      style={{ marginLeft: '8px' }}
    >
      {competition?.title}
    </span>
  ];

  /** логика поискового виджета */
  const searchedApplications = useMemo(() => {
    return sortedApplications.filter((application) => {
      return application.fields?.organization?.title?.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [sortedApplications, searchQuery]);

  const filteredApplications = useMemo(() => {
    switch (activeCategory) {
      case 'Новые':
        return searchedApplications.filter((application) => application.status === 'in progress');
      case 'Одобрены':
        return searchedApplications.filter((application) => application.status === 'approved');
      case 'Отклонены':
        return searchedApplications.filter((application) => application.status === 'rejected');
      case 'Черновики':
        return searchedApplications.filter((application) => application.status === 'draft');
      default:
        return searchedApplications;
    }
  }, [searchedApplications, activeCategory]);

  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage) || 1;

  const paginatedApplications = useMemo(() => {
    const start = currentPage * itemsPerPage;
    const end = start + itemsPerPage;

    return filteredApplications.slice(start, end);
  }, [filteredApplications, currentPage, itemsPerPage]);

  const handleOnClick = () => {
    dispatch(applicationActions.startNewApplication());
    navigate(`/competition/${id}/applications/create/new`);
  };

  /** показываем количество заявок в зависимости от высоты экрана */
  useEffect(() => {
    const calculateItemsPerPage = () => {
      const availableHeight = window.innerHeight - 450;
      const rowHeight = 94;
      const calculated = Math.floor(availableHeight / rowHeight);
      setItemsPerPage(Math.max(competitionsPerPage, calculated));
    };

    calculateItemsPerPage();
    window.addEventListener('resize', calculateItemsPerPage);

    return () => window.removeEventListener('resize', calculateItemsPerPage);
  }, [competitionsPerPage]);

  /** триггер фоновой подгрузки следующих API_PER_PAGE_LIMIT заявок */
  useEffect(() => {
    if (loading || fetchingMore || !hasMoreApiData) return;

    // если пользователь находится на предпоследней доступной странице текущего списка
    const isAtPenultimatePage = totalPages > 0 && currentPage >= totalPages - 2;

    // если в текущей категории вообще нет элементов (или меньше 2 страниц),
    const isCategoryEmptyOrSparse = filteredApplications.length < itemsPerPage;

    if (isAtPenultimatePage || isCategoryEmptyOrSparse) {
      loadNextApiBatch();
    }
  }, [currentPage, totalPages, hasMoreApiData, fetchingMore, loading, filteredApplications.length, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(0);
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    mainTabs.forEach((tab) => {
      if (tab.is_hidden) return;
      if (pathname.includes(`/${tab.to.params.board}`)) {
        setMajorTab(tab.to.params.board);
      }
    });
  }, [pathname]);

  /** загружаем информацию о конкурсе */
  useEffect(() => {
    if (id) {
      fetchCompetition(id);
    }
  }, [id]);

  /** загружаем заявки */
  useEffect(() => {
    if (id) {
      fetchApplications();
    }
  }, [id, fetchApplications]);

  return (
    <section className={styles.container}>
      <Helmet>
        <title>{competition?.title}</title>
      </Helmet>
      <Sidebar />
      <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb
            breadcrumbs={baseBreadcrumbs}
            divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />}
          />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <SearchPopup
              active={searchOpen}
              setActive={setSearchOpen}
            />
            <HelpButton />
          </div>
        </div>
        <div className={styles.heading_container}>
          <h1 className={styles.heading}>{competition?.title}</h1>
          <span className={styles.heading_desc}>{competition?.description?.value ?? ''}</span>
        </div>
        <div className={styles.structure_tabs_container}>
          <StructureTabs
            tabs={mainTabs}
            activeTab={majorTab}
            setActiveTab={setMajorTab}
            page="/competition"
          />
          <Can
            I="view"
            a="NewApplication"
          >
            <button
              onClick={handleOnClick}
              className={styles.new_application_btn}
            >
              + Новая заявка
            </button>
          </Can>
        </div>

        {majorTab === 'about' && (
          <div
            className={styles.competition_info}
            dangerouslySetInnerHTML={{
              __html: competition?.options?.info?.value ?? 'Описание отсутствует'
            }}
          />
        )}

        {majorTab === 'applications' && (
          <>
            {applications.length > 0 && (
              <div className={styles.tabs}>
                <ul className={styles.chips}>
                  <li
                    className={activeCategory === 'Все заявки' ? cn(styles.chip, styles.chip_active) : styles.chip}
                    onClick={() => setActiveCategory('Все заявки')}
                  >
                    Все заявки
                    <span>{applications.length}</span>
                  </li>
                  {newApps.length > 0 && (
                    <li
                      className={activeCategory === 'Новые' ? cn(styles.chip, styles.chip_active) : styles.chip}
                      onClick={() => setActiveCategory('Новые')}
                    >
                      Новые
                      <span>{newApps.length}</span>
                    </li>
                  )}
                  {approvedApps.length > 0 && (
                    <li
                      className={activeCategory === 'Одобрены' ? cn(styles.chip, styles.chip_active) : styles.chip}
                      onClick={() => setActiveCategory('Одобрены')}
                    >
                      Одобрены
                      <span>{approvedApps.length}</span>
                    </li>
                  )}
                  {rejectedApps.length > 0 && (
                    <li
                      className={activeCategory === 'Отклонены' ? cn(styles.chip, styles.chip_active) : styles.chip}
                      onClick={() => setActiveCategory('Отклонены')}
                    >
                      Отклонены
                      <span>{rejectedApps.length}</span>
                    </li>
                  )}
                  {draftApps.length > 0 && (
                    <li
                      className={activeCategory === 'Черновики' ? cn(styles.chip, styles.chip_active) : styles.chip}
                      onClick={() => setActiveCategory('Черновики')}
                    >
                      Черновики
                      <span>{draftApps.length}</span>
                    </li>
                  )}
                </ul>
                <div className={styles.search_wrapper}>
                  <input
                    type="text"
                    placeholder="Поиск по названию организации"
                    value={searchQuery}
                    onChange={({ target }) => setSearchQuery(target.value)}
                    className={styles.search_input}
                  />
                </div>
              </div>
            )}

            {!loading && (
              <>
                {notFound ? (
                  !isContestantOrOrg ? (
                    <div className={styles.empty_result}>По вашему запросу заявок не найдено</div>
                  ) : null
                ) : !filteredApplications.length ? (
                  <div className={styles.empty_result}>По вашему запросу заявок не найдено</div>
                ) : null}

                {applications.length ? (
                  <ApplicationsList
                    applications={paginatedApplications}
                    onFetch={fetchApplications}
                  />
                ) : (
                  isContestantOrOrg &&
                  notFound && <div className={styles.no_applications}>Создайте свою первую заявку на конкурс</div>
                )}
                {filteredApplications.length > itemsPerPage && (
                  <PaginationComp
                    totalPages={totalPages}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                  />
                )}
              </>
            )}

            {loading && <LoadingPage />}
          </>
        )}
      </main>
    </section>
  );
};

export default Competition;
