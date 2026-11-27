import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import accountModules from '@/config/accountModules';
import { getDataFromLocalStorage } from '@/utils';
import { fetchPollsByCompId } from '@/requests';
import { appSettings } from '@/settings';
import { useAppSelector } from '@/hooks';
import { TypeModule, PollInfo } from '@/types';
import { Sidebar, CompareBtn, LoadingPage, SearchComp, SearchPopup, PaginationComp } from '@/components/index';
import HelpButton from '@/components/HelpButton/HelpButton';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import PollLine from '@/pages/Department/Polls/PollLine';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './PollsList.module.css';

const baseBreadcrumbs = [
  <Link to="/" aria-label="Home">
    <GenericHome className="text-moon-24" />
  </Link>,
  <span style={{ marginLeft: '8px' }}>Опросы</span>,
  <span key="Current" style={{ marginLeft: '8px' }}>
    Все опросы
  </span>
];

const PollsList = () => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const [polls, setPolls] = useState<PollInfo[]>([]);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const compId = localStorage.getItem('companyId');
  const { pollsPerPage } = appSettings;
  const navigate = useNavigate();

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.polls.is_blocked;

  const [currentPage, setCurrentPage] = useState<number>(0); // текущая страница
  const [itemsPerPage, setItemsPerPage] = useState<number>(pollsPerPage); // опросов на странице
  const indexOfLastPoll = (currentPage + 1) * itemsPerPage; // индекс последнего опроса на странице
  const indexOfFirstPoll = indexOfLastPoll - itemsPerPage; // индекс первого опроса на странице

  // сортировка массива опросов по дате старта (хотелось бы по дате последнего изменения)
  const sortedPolls = useMemo(() => {
    return [...polls].sort((pollA, pollB) => new Date(pollB.dateStart).getTime() - new Date(pollA.dateStart).getTime());
  }, [polls]);

  // опросы на текущей странице
  const pollsOnPage = sortedPolls.slice(indexOfFirstPoll, indexOfLastPoll);
  const totalPages = Math.ceil(sortedPolls.length / itemsPerPage) || 1;

  const getPolls = async (id: string) => {
    try {
      const res: PollInfo[] = await fetchPollsByCompId(id);
      setPolls(res);
    } catch (error) {
      console.log(error);
    }
  };

  // показываем количество опросов в зависимости от высоты экрана
  useEffect(() => {
    const calculateItemsPerPage = () => {
      const availableHeight = window.innerHeight - 270;
      const rowHeight = 92;
      const calculated = Math.floor(availableHeight / rowHeight);

      setItemsPerPage(Math.max(pollsPerPage, calculated));
    };

    calculateItemsPerPage();

    window.addEventListener('resize', calculateItemsPerPage);

    return () => window.removeEventListener('resize', calculateItemsPerPage);
  }, [pollsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  useEffect(() => {
    compId ? getPolls(compId) : navigate('/login');
  }, [compId, navigate]);

  return (
    <section className={styles.container}>
      <Helmet>
        <title>Все опросы</title>
      </Helmet>
      <Sidebar />
      <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb breadcrumbs={baseBreadcrumbs} divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />} />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <h1 className={styles.heading}>Все опросы</h1>

        <AccessGuard hasAccess={isBlocked}>
          {polls.length ? (
            <ul className={styles.polls_list}>
              {pollsOnPage.map((poll) => (
                <PollLine key={poll.pollId} poll={poll} />
              ))}
            </ul>
          ) : (
            <LoadingPage />
          )}
          {polls.length > 0 && <PaginationComp totalPages={totalPages} currentPage={currentPage} setCurrentPage={setCurrentPage} />}
        </AccessGuard>
        <SearchPopup active={searchOpen} setActive={setSearchOpen} />
      </main>
    </section>
  );
};

export default PollsList;
