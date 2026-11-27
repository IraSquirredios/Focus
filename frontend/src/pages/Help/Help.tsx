import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import { Sidebar, CompareBtn, SearchComp, SearchPopup } from '../../components/index';
import { useAppSelector } from '@/hooks';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import accountModules from '@/config/accountModules';
import { getDataFromLocalStorage } from '@/utils';
import { TypeModule } from '@/types';
import { help_pages } from '@/help';
import parse from 'html-react-parser';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './Help.module.css';

const Help = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const govStructure = useAppSelector((state) => state.government.structure);
  const { pageCode } = useParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpInfo, setHelpInfo] = useState<{ page_code: string; header: string; text: string }>();

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.help.is_blocked;

  const breadcrumbs = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link to="/help">Справка</Link>,
    <span key="Current">{helpInfo?.header}</span>
  ];

  const breadcrumbsNoInfo = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <Link to="">Справка</Link>
  ];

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
    const info = help_pages.find((el) => el.page_code === pageCode);
    if (info) setHelpInfo(info);
  }, [window.location.pathname]);

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Справка</title>
      </Helmet>
      <Sidebar />
      <div className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}>
        <BackToTopBtn />
        <div className={styles.top_container}>
          <Breadcrumb breadcrumbs={helpInfo ? breadcrumbs : breadcrumbsNoInfo} divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />} />
          <div className={styles.top_container_right}>
            <CompareBtn />
            <SearchComp setOpen={setSearchOpen} />
          </div>
        </div>

        <AccessGuard hasAccess={isBlocked}>
          {!pageCode ? (
            <div className={styles.default}>
              <h1 className={styles.heading}>Справочная информация</h1>
              <ul className={styles.pages}>
                {help_pages.map((el) => (
                  <li className={styles.page}>
                    <Link to={`/help/${el.page_code}`} className={styles.page_link}>
                      {el.header}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : helpInfo ? (
            <>
              <h1 className={styles.heading}>{helpInfo?.header}</h1>
              <p>{helpInfo ? parse(helpInfo?.text) : ''}</p>
            </>
          ) : (
            <h3 className={styles.error}>Раздел справки не найден. Обратитесь в поддержку.</h3>
          )}
        </AccessGuard>
      </div>
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </div>
  );
};

export default Help;
