import styles from './ResultPages.module.css';

type Props = {
  setPage: (arg: string) => void;
};

const ErrorPage = (props: Props) => {

  return (
    <div className={styles.success}>
      <img src="/imgs/components/error.svg" alt="ошибка" className={styles.page_img} />
      <h2 className={styles.page_heading}>Произошла ошибка</h2>
      <button className={styles.page_btn} onClick={() => props.setPage('default')} style={{ backgroundColor: '#004EA8' }}>
        Попробовать снова
      </button>
    </div>
  );
};

export default ErrorPage;
