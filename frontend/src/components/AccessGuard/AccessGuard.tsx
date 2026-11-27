import { useEffect } from 'react';
import { useAppSelector } from '@/hooks';
import styles from './AccessGuard.module.css';

type Props = {
  hasAccess: boolean;
  children: React.ReactNode;
  style?: Record<string, string>;
};

const AccessGuard = ({ hasAccess, children, style }: Props) => {
	const isMenuSmall = useAppSelector(state => state.ui.isMenuSmall);

  /** отключаем прокрутку закрытой страницы */
  useEffect(() => {
    if (hasAccess) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [hasAccess]);

  return (
    <article className={styles.wrapper}>
      <div
        className={!hasAccess ? styles.content : styles.content_blurred}
				style={isMenuSmall ? { left: '120px' } : { left: '243px' }}
      >
        {children}
      </div>

      {hasAccess && (
        <div className={styles.overlay}>
          <div className={styles.banner} style={style}>
						<div className={styles.title_block}>
							<img
                src="/imgs/icons/lock-icon.svg"
                alt="icon"
                className={styles.title_img}
              />
							<h2 className={styles.title_text}>
								Вы используете не все возможности
							</h2>
						</div>
            <p className={styles.banner_description}>
                Чтобы принимать более точные кадровые решения, посмотрите, что ещё может ваша HR-система.
            </p>
            <button className={styles.about_btn}>
              <a
                href="https://c2g.su/37BWX"
                target="_blank"
              >
                Посмотреть все возможности
              </a>
            </button>
          </div>
        </div>
      )}
    </article>
  );
};

export default AccessGuard