import styles from './ResultPages.module.css';
import Loader from '../Loader/Loader';

type Props = {
  height?: string;
};

const LoadingPage = (props: Props) => {
  return (
    <div className={styles.loading} style={{ height: props.height }}>
      <Loader color="var(--accent-color)" size="66px" />
    </div>
  );
};

export default LoadingPage;
