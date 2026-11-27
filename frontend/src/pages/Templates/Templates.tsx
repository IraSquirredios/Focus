/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import accountModules from '@/config/accountModules';
import { getDataFromLocalStorage } from '@/utils';
import { useAppSelector } from '@/hooks';
import { fetchTemplatesList } from '@/requests';
import { TypeModule, Template } from '@/types';
import { Sidebar, CompareBtn, LoadingPage, SearchComp, SearchPopup } from '@/components/index';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import TemplateCard from './TemplateCard';
import HelpButton from '@/components/HelpButton/HelpButton';
import styles from './Templates.module.css';

const baseBreadcrumbs = [
  <Link to="/" aria-label="Home">
    <GenericHome className="text-moon-24" />
  </Link>,
  <span key="Current" style={{ marginLeft: '8px' }}>
    Список шаблонов
  </span>
];

const TemplatesList = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const userId = localStorage.getItem('userId');
  const companyId = localStorage.getItem('companyId');
  const [templateList, setTemplateList] = useState<Template[]>([]);
  const navigate = useNavigate();

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.polls.is_blocked;

  useEffect(() => {
    if (userId && companyId) {
    } else navigate('/login');
  }, []);

  const getTemplates = async (account_id: string) => {
    const result = await fetchTemplatesList(account_id);
    if (result) {
      const trueResult = result.data.filter((el: Template) => el.templateName);
      trueResult.length > 0 ? setTemplateList(trueResult) : {};
    }
  };

  useEffect(() => {
    const compId = localStorage.getItem('companyId');
    compId ? getTemplates(compId) : navigate('/authorization');
  }, []);

  return (
    <section className={styles.container}>
      <Helmet>
        <title>Шаблоны опросов</title>
      </Helmet>
      <Sidebar />
      {templateList ? (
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
          <h1 className={styles.heading}>Шаблоны опросов</h1>

          <AccessGuard hasAccess={isBlocked}>
            <ul className={styles.link_list} style={templateList.length + (1 % 4) === 0 ? { justifyContent: 'space-between' } : {}}>
              {templateList.map((item, index) => (
                <TemplateCard template={item} key={item.id} index={index} />
              ))}
            </ul>
          </AccessGuard>
        </main>
      ) : (
        <LoadingPage />
      )}
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </section>
  );
};

export default TemplatesList;
