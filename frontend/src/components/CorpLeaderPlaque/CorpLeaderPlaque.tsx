import styles from './CorpLeaderPlaque.module.css';

type Props = {
  short?: boolean;
};
const CorpLeaderPlaque = (props: Props) => {
  return <div className={styles.leader_plaque}>{props.short ? 'Лидер' : 'Лидер корпоративной культуры'}</div>;
};

export default CorpLeaderPlaque;
