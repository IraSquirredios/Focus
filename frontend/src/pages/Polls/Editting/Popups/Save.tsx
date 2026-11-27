import { useNavigate } from 'react-router-dom';
import styles from './Popups.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  mode: string;
};

const Save = (props: Props) => {
  const navigate = useNavigate();
  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`} onClick={() => props.setActive(false)}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.btn_cross} onClick={() => props.setActive(false)}></button>
        <h3 className={styles.heading}>{props.mode === 'create' ? 'Ваш опрос сохранен как черновик' : 'Изменения сохранены'}</h3>
        <p className={styles.text} style={props.mode === 'edit' ? { display: 'none' } : {}}>
          Для публикации опроса вам необходимо указать даты проведения опроса в режиме редактирования
        </p>
        <div className={styles.btn_container}>
          <button
            className={styles.btn_cancel}
            onClick={() => {
              navigate('/polls/account');
            }}
          >
            Перейти к моим опросам
          </button>
          <button className={styles.btn_exit} onClick={() => props.setActive(false)}>
            Продолжить редактирование
          </button>
        </div>
      </div>
    </div>
  );
};
export default Save;
