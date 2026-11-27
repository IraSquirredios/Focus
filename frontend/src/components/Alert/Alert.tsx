/* eslint-disable react-hooks/exhaustive-deps */
import { ReactNode, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import cn from 'classnames';
import { useAppSelector } from '@/hooks';
import Loader from '@/components/Loader/Loader';
import Avatar from '../Avatar/Avatar';
import styles from './Alert.module.css';

export type AlertType = 'approved' | 'save' | 'rejected' | 'send' | 'success' | 'draft' | 'error' | 'confirm' | string;

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  loading?: boolean;
  setLoading?: (arg: boolean) => void;
  address?: string;
  onSend?: () => void;
  title?: string | ReactNode;
  description?: string | ReactNode;
  type?: AlertType;
  actionText?: string;
};

const Alert = ({ active, setActive, loading, address, onSend, title, description, type, actionText }: Props) => {
  const { application } = useAppSelector((state) => state.application);
  const navigate = useNavigate();

  const getImageSrc = () => {
    switch (type) {
      case 'approved':
      case 'save':
      case 'send':
      case 'draft':
        return '/imgs/components/success_img.svg';
      case 'success':
        return '/imgs/components/success.svg';
      case 'error':
        return '/imgs/components/error.svg';
      default:
        return '/imgs/components/cross_img.svg';
    }
  };

  const handleClose = useCallback(() => {
    setActive(false);

    if (type === 'success') {
      navigate(`/competition/${address}/applications`, { replace: true });
    }
  }, [setActive, type, navigate, address]);

  /** блокировка скролла и закрытие по Escape */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && active) {
        handleClose();
      }
    };

    if (active) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active]);

  return (
    <article
      className={cn(styles.container, { [styles.active]: active })}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(styles.content, { [styles.active]: active, [styles.error_content]: type === 'error' })}
        onClick={(e) => e.stopPropagation()}
      >
        <main className={styles.main_container}>
          {(type === 'save' || type === 'draft' || type === 'error' || type === 'approved' || type === 'rejected') && (
            <img
              src={getImageSrc()}
              alt={type}
              className={styles.main_image}
            />
          )}

          {title && (
            <div
              className={cn(styles.title_block, {
                [styles.title_block_error]: type === 'error',
                [styles.title_block__border_bottom]: type === 'success' || type === 'error' || type === 'confirm',
                [styles.title_block_status]: type === 'approved' || type === 'rejected'
              })}
            >
              <div className={styles.title_with_icon}>
                {type === 'success' && (
                  <img
                    src="/imgs/icons/check-circle.svg"
                    alt={type}
                    className={styles.main_image_small}
                  />
                )}
                {!onSend && type === 'confirm' && (
                  <img
                    src="/imgs/icons/attention.svg"
                    alt={type}
                    className={styles.main_image_small}
                  />
                )}
                <h2 className={cn(styles.main_title, { [styles.error_title]: type === 'error' })}>{title}</h2>
              </div>
              {type !== 'error' && type !== 'rejected' && type !== 'approved' && type !== 'draft' && (
                <button
                  type="button"
                  onClick={handleClose}
                  className={styles.close_btn}
                  aria-label="Закрыть"
                />
              )}
            </div>
          )}

          {type === 'success' && (
            <div className={styles.employee_info}>
              <div className={styles.employee_avatar}>
                <Avatar
                  img_small={application.photo_small}
                  img_main={application.photo_main}
                />
              </div>
              <div className={styles.employee_name}>
                {`${application.last_name} ${application.first_name} ${application.middle_name}`.trim()}
              </div>
              <div className={styles.employee_job}>{application.job}</div>
              <div className={styles.employee_contacts}>
                {application.phone && <span className={styles.phone}>{application.phone}</span>}
                {application.email && <span className={styles.email}>{application.email}</span>}
              </div>
            </div>
          )}

          {description && (
            <p
              className={cn(styles.description, { [styles.error_description]: type === 'error' })}
              style={{ marginBottom: type === 'success' ? '20px' : '0px' }}
            >
              {description}
            </p>
          )}

          {onSend && type !== 'error' && (
            <button
              type="button"
              onClick={onSend}
              className={cn(styles.send_btn, { [styles.error_btn]: type === 'error' })}
              disabled={loading}
            >
              {!loading ? actionText || 'Отправить заявку' : <Loader />}
            </button>
          )}

          {!onSend && type === 'confirm' && (
            <button
              type="button"
              onClick={() => setActive(false)}
              className={cn(styles.send_btn, { [styles.confirm_btn]: type === 'confirm' })}
            >
              {actionText}
            </button>
          )}

          {type === 'success' && (
            <div className={styles.btn_container}>
              <a
                href="https://c2g.su/37BWX"
                target="_blank"
                rel="noreferrer"
                className={cn(styles.send_btn, styles.explore_sigma)}
              >
                Посмотреть все возможности
              </a>
              <button
                type="button"
                onClick={() => navigate(`/organization/${application.organization_id}/employees`, { replace: true })}
                className={cn(styles.send_btn, styles.to_employee_list)}
              >
                Перейти к списку сотрудников
              </button>
            </div>
          )}
        </main>
      </div>
    </article>
  );
};

export default Alert;
