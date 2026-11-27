import { ReactNode, useState } from 'react';
import cn from 'classnames';
import { TypeChallengeStatus } from '@/types';
import { Can } from '../Can/Can';
import Loader from '../Loader/Loader';
import styles from './RightSideInfoWidget.module.css';

type Props = {
  children: ReactNode;
  active: boolean;
  setAlertActive: (arg: boolean) => void;
  setConfirmRejectAlertActive: (arg: boolean) => void;
  setConfirmApproveAlertActive: (arg: boolean) => void;
  setAlertType: (arg: 'approved' | 'rejected' | 'draft') => void;
  setActive: (arg: boolean) => void;
  header_title: string;
  status?: TypeChallengeStatus;
  loadingApprove: boolean;
  loadingReturnToDraft: boolean;
  loadingReject: boolean;
  tabs?: string[];
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onApproveApplication?: () => Promise<void>;
  onReturnToDraft?: () => Promise<void>;
  onRejectApplication?: () => Promise<void>;
};

const RightSideInfoWidget = (props: Props) => {
  const [internalTab, setInternalTab] = useState(props.tabs?.[0] || '');
  const currentTab = props.activeTab !== undefined ? props.activeTab : internalTab;
  const setCurrentTab = props.onTabChange || setInternalTab;

  return (
    <article
      className={cn(styles.container, { [styles.active]: props.active })}
      onClick={() => props.setActive(false)}
    >
      <div
        className={cn(styles.content, { [styles.active]: props.active })}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header_container}>
          <div className={styles.title_container}>
            <h2 className={styles.h2_title}>Заявка</h2>
            <div className={styles.btn_cross_box}>
              <button
                className={styles.btn_cross}
                onClick={() => props.setActive(false)}
              />
            </div>
          </div>

          {props.tabs && (
            <nav className={styles.nav_tabs}>
              <ul className={styles.tabs_items}>
                {props.tabs.map((tab) => (
                  <li
                    key={tab}
                    className={cn(styles.tabs_item, { [styles.tabs_item_active]: currentTab === tab })}
                    onClick={() => setCurrentTab(tab)}
                  >
                    {tab}
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </header>

        <div className={styles.body_container}>{props.children}</div>
        <Can
          I="view"
          a="ApplicationDroverActionButton"
        >
          <footer className={styles.btn_container}>
            <button
              disabled={
                props.loadingApprove || props.loadingReturnToDraft || props.loadingReject || props.status === 'approved'
              }
              className={cn(styles.btn_approve, {
                [styles.btn_hidden]: props.status === 'rejected'
              })}
              onClick={() => {
                props.setConfirmApproveAlertActive(true);
                props.setAlertType('approved');
              }}
            >
              {props.loadingApprove ? <Loader /> : props.status === 'approved' ? 'Одобрена' : 'Одобрить'}
            </button>

            <button
              disabled={props.loadingApprove || props.loadingReturnToDraft || props.loadingReject}
              className={cn(styles.btn_return_to_draft, { [styles.btn_hidden]: props.status !== 'in progress' })}
              onClick={async () => {
                if (props.onReturnToDraft) {
                  await props.onReturnToDraft();
                }

                props.setAlertType('draft');
                props.setAlertActive(true);
                setTimeout(() => props.setActive(false), 5000);
              }}
            >
              {props.loadingReturnToDraft ? <Loader /> : 'Вернуть на доработку'}
            </button>

            <button
              disabled={
                props.loadingApprove || props.loadingReturnToDraft || props.loadingReject || props.status === 'rejected'
              }
              className={cn(styles.btn_reject, {
                [styles.btn_hidden]: props.status === 'approved'
              })}
              onClick={() => {
                props.setConfirmRejectAlertActive(true);
                props.setAlertType('rejected');
              }}
            >
              {props.loadingReject ? <Loader /> : props.status === 'rejected' ? 'Отклонена' : 'Отклонить'}
            </button>
          </footer>
        </Can>
      </div>
    </article>
  );
};

export default RightSideInfoWidget;
