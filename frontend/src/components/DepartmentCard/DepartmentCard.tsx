import Loader from '@/components/Loader/Loader';
import { Link } from 'react-router-dom';
import styles from './DepartmentCard.module.css';
import { getClass } from '@/utils';
import { useAppSelector } from '@/hooks';

export type Props = {
  title: string;
  to: string;
  indicator?: number | string;
  indicatorPostFix?: string;
  backgroundImg?: string;
  loading?: boolean;
  mode: string;
};

// этот компонент отрисовывает список ведомств на страницах структуры правительства в StructureCard

const DepartmentCard = (props: Props) => {
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);

  return (
    <Link to={props.to} className={isMenuSmall ? `${styles.item_link} ${styles.item_link_menu_small}` : `${styles.item_link}`}>
      <div className={styles.text}>{props.title && props.title}</div>
      <div className={`${styles.indicator} ${styles[getClass(props.mode, props.indicator)]}`}>{props.loading ? <Loader /> : `${props.indicator} ${props.indicatorPostFix || ''}`}</div>
      {/* <div className={styles.backgroundImg} style={props.backgroundImg ? { backgroundImage: `url(${props.backgroundImg})` } : {}}></div> */}
    </Link>
  );
};

export default DepartmentCard;
