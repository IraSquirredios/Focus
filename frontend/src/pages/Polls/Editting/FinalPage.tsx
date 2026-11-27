import styles from './styles/Final.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  heading: string;
  description: string;
  color: string;
};

const Popup = (props: Props) => {
  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`} onClick={() => props.setActive(false)}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
        <header style={{ height: '80px', width: '100%', backgroundColor: `${props.color}` }}></header>
        <main className={styles.main}>
          <img src="/imgs/illustrations/final.svg" alt="hands hight-fiving" className={styles.img} />
          <h3 className={styles.heading}>{props.heading}</h3>
          <p className={styles.description}>{props.description}</p>
        </main>
      </div>
    </div>
  );
};

export default Popup;
