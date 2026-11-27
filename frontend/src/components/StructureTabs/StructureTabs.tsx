import { useParams, useNavigate } from 'react-router-dom';
import { INavigationModuleItem } from '@/types';
import styles from './StructureTabs.module.css';

type Props = {
  page: string;
  tabs: INavigationModuleItem[];
  activeTab: string;
  setActiveTab: (arg: string) => void;
};

const StructureTabs = ({ page, tabs, activeTab, setActiveTab }: Props) => {
  const { id } = useParams();
  const { orgId } = useParams();
  const { employeeId } = useParams();
  const navigate = useNavigate();

  const formulateLink = (tab: string) => {
    if (page === '/') {
      return `${page}${tab}`;
    } else if (orgId || employeeId || id) {
      return `${page}/${orgId || employeeId || id}/${tab}`;
    } else {
      return `${page}/${tab}`;
    }
  };

  return (
    <ul className={styles.major_tabs_container}>
      {tabs.map((tab) => (
        <li
          key={tab.to.params.board}
          className={
            tab.to.params.board === activeTab ? `${styles.major_tab} ${styles.major_tab_active}` : `${styles.major_tab}`
          }
        >
          <button
            disabled={tab.is_blocked}
            className={
              tab.to.params.board === activeTab ? `${styles.tab_btn} ${styles.tab_btn_active}` : `${styles.tab_btn}`
            }
            onClick={() => {
              const link = formulateLink(tab.to.params.board);
              setActiveTab(tab.to.params.board);
              navigate(link);
            }}
          >
            {tab.title}
          </button>
        </li>
      ))}
    </ul>
  );
};

export default StructureTabs;
