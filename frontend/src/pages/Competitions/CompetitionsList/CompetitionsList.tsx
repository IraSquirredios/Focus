/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import cn from 'classnames';
import accountModules from '@/config/accountModules';
import { getCompetitions } from '@/requests';
import { appSettings } from '@/settings';
import { getDataFromLocalStorage } from '@/utils';
import { useAppSelector } from '@/hooks';
import { Sidebar, CompareBtn, LoadingPage, SearchComp, SearchPopup, PaginationComp } from '@/components/index';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import { ICompetition, TypeModule } from '@/types';
import HelpButton from '@/components/HelpButton/HelpButton';
import CompetitionLine from '../CompetitionLine/CompetitionLine';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './CompetitionsList.module.css';

const baseBreadcrumbs = [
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
    Конкурсы
  </span>
];

const CompetitionsList = () => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const [competitions, setCompetitions] = useState<ICompetition[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('Все'); // активная категория
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const { competitionsPerPage } = appSettings;
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>(''); // поисковый запрос

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.competitions.is_blocked;

  const [currentPage, setCurrentPage] = useState<number>(0); // текущая страница
  const [itemsPerPage, setItemsPerPage] = useState<number>(competitionsPerPage); // конкурсов на странице
  const indexOfLastcompetition = (currentPage + 1) * itemsPerPage; // индекс последнего конкурса на странице
  const indexOfFirstcompetition = indexOfLastcompetition - itemsPerPage; // индекс первого конкурса на странице

  // логика поискового виджета
  const filteredCompetitions = useMemo(() => {
    return competitions.filter((competition) => {
      return competition.title.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [competitions, searchQuery]);

  // конкурсы на текущей странице
  const competitionsOnPage = filteredCompetitions.slice(indexOfFirstcompetition, indexOfLastcompetition);
  const totalPages = Math.ceil(filteredCompetitions.length / itemsPerPage) || 1;

  const fetchCompetitions = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const result = await getCompetitions();
      setCompetitions(result);
    } catch (error) {
      console.error('Ошибка загрузки конкурсов, ', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(0);
  }, [searchQuery, activeCategory]);

  useEffect(() => {
    fetchCompetitions();
  }, []);

  // показываем количество конкурсов в зависимости от высоты экрана
  useEffect(() => {
    const calculateItemsPerPage = () => {
      const availableHeight = window.innerHeight - 355;
      const rowHeight = 100;
      const calculated = Math.floor(availableHeight / rowHeight);
      setItemsPerPage(Math.max(competitionsPerPage, calculated));
    };

    calculateItemsPerPage();

    window.addEventListener('resize', calculateItemsPerPage);

    return () => window.removeEventListener('resize', calculateItemsPerPage);
  }, [competitionsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  return (
    <section className={styles.container}>
      <Helmet>
        <title>Конкурсы</title>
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
          <h1 className={styles.heading}>Конкурсы</h1>
          <span className={styles.heading_desc}>
            В этом разделе вы можете работать с доступными конкурсами и управлять заявками
          </span>
        </div>

        {!loading ? (
          <AccessGuard hasAccess={isBlocked}>
            <div className={styles.tabs}>
              <ul className={styles.chips}>
                {!competitions.length ? (
                  <>
                    <li className={cn(styles.chip, styles.chip_active, styles.chip_disable)}>
                      Все<span>0</span>
                    </li>
                    <li className={cn(styles.chip, styles.chip_disable)}>
                      Активные<span>0</span>
                    </li>
                    <li className={cn(styles.chip, styles.chip_disable)}>
                      Прошедшие<span>0</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li
                      className={activeCategory === 'Все' ? cn(styles.chip, styles.chip_active) : styles.chip}
                      onClick={() => setActiveCategory('Все')}
                    >
                      Все
                      <span>{competitions.length}</span>
                    </li>
                    <li
                      className={activeCategory === 'Активные' ? cn(styles.chip, styles.chip_active) : styles.chip}
                      onClick={() => setActiveCategory('Активные')}
                    >
                      Активные
                    </li>
                    <li
                      className={
                        activeCategory === 'Запланированные' ? cn(styles.chip, styles.chip_active) : styles.chip
                      }
                      onClick={() => setActiveCategory('Запланированные')}
                    >
                      Прошедшие
                    </li>
                  </>
                )}
              </ul>
              <div className={styles.search_wrapper}>
                <input
                  type="text"
                  placeholder="Поиск по названию конкурса"
                  value={searchQuery}
                  onChange={({ target }) => setSearchQuery(target.value)}
                  className={styles.search_input}
                />
                <button
                  title="сортировать"
                  className={cn(styles.button_help, styles.button_sort)}
                />
              </div>
            </div>

            {filteredCompetitions.length ? (
              <>
                <div className={styles.table_wrapper}>
                  <div className={styles.table_header}>
                    <span>Название конкурса</span>
                    <span>Текущий этап</span>
                    <span>Дата старта</span>
                    <span>Дата завершения</span>
                    <span>Статус</span>
                  </div>
                  <ul className={styles.competitions_list}>
                    {competitionsOnPage.map((competition) => (
                      <CompetitionLine
                        key={competition.quest_id}
                        competition={competition}
                      />
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <span className={styles.no_competitions}>Конкурсов нет</span>
            )}

            {filteredCompetitions.length > competitionsOnPage.length && (
              <PaginationComp
                totalPages={totalPages}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
              />
            )}
          </AccessGuard>
        ) : (
          <LoadingPage />
        )}
      </main>
    </section>
  );
};

export default CompetitionsList;
