/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import accountModules from '@/config/accountModules';
import { getDataFromLocalStorage } from '@/utils';
import { useAppSelector } from '@/hooks';
import { getCompetitionById } from '@/requests';
import { ICompetition, TypeModule } from '@/types';
import { BackToTopBtn, CompareBtn, SearchComp, SearchPopup, Sidebar } from '@/components';
import HelpButton from '@/components/HelpButton/HelpButton';
import EditPage from './EditPage';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './styles/NewApplication.module.css';

const NewApplication = () => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const [competition, setCompetition] = useState<ICompetition>();
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const { mode, id } = useParams();

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.competitions.is_blocked;

  const breadcrumbs = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link to={`/competition/${competition?.quest_id}/applications`} style={{ marginLeft: '8px' }}>
      {competition?.title}
    </Link>,
    <span key="Current" style={{ marginLeft: '8px' }}>
      Заявка на конкурс
    </span>
  ];

  const fetchCompetitionInfo = async (id: string) => {
    if (loading) return;
    setLoading(true);

    try {
      if (id) {
        const result = await getCompetitionById(id);
        setCompetition(result);
      }
    } catch (error) {
      console.error('Ошибка загрузки информации о конкурсе, ', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCompetitionInfo(id);
    }
  }, [id]);

  return mode ? (
    <section className={styles.container}>
      <Helmet>
        <title>Заявка на конкурс</title>
      </Helmet>
      <Sidebar />
      <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb breadcrumbs={breadcrumbs} divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />} />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
            <SearchPopup active={searchOpen} setActive={setSearchOpen} />
            <HelpButton />
          </div>
        </div>
        <AccessGuard hasAccess={isBlocked}>
          <div className={styles.edit_container}>
            <EditPage mode={mode} competition={competition} />
          </div>
        </AccessGuard>
      </main>
    </section>
  ) : (
    <></>
  );
};

export default NewApplication;
