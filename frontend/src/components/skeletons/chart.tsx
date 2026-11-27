import styles from './skeleton.module.css';

const SkeletonChart = () => {
  return (
    <div className={styles.chart}>
      <div className={styles.skeleton}>
        <div className={styles.bar}>
          <div className={styles.pulse}></div>
        </div>
        <div className={styles.bar}>
          <div className={styles.pulse}></div>
        </div>
        <div className={styles.bar}>
          <div className={styles.pulse}></div>
        </div>
        <div className={styles.bar}>
          <div className={styles.pulse}></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonChart;
