import styles from './LoadingPopup.module.css';
import Loader from '@/components/Loader/Loader';

type Props = {
  active: boolean;
};

const LoadingPopup = (props: Props) => {
  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
        <Loader color="var(--accent-color)" size="66px" />
      </div>
    </div>
  );
};

export default LoadingPopup;
