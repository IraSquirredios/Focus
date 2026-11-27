import { Link } from 'react-router-dom';
import styles from './Card.module.css';

interface Props {
  to: string;
  title: string;
  marginBottom?: string;
}

// Тут хопошо бы вместо title добавить слоты
const Card = (props: Props) => {
  return (
    <Link to={props.to} className={styles.card} style={{ marginBottom: props.marginBottom }}>
      <p className={styles.card_title}>{props.title}</p>
    </Link>
  );
};

export default Card;
