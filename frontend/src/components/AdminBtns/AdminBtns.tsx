import { useLocation, useNavigate } from 'react-router-dom';
import styles from './AdminBtns.module.css';

type Props = {
  empId: string;
  btnDisabled: boolean;
  onClick: () => void;
  backOnClick?: () => void;
  btnText?: string;
};

const AdminBtns = (props: Props) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className={styles.btns_container}>
      <button
        className={styles.back_btn}
        onClick={() => (props.backOnClick ? props.backOnClick() : navigate(location?.state?.prevUrl ? location?.state?.prevUrl : `/w/search/employee/${props.empId}`))}
      >
        Назад
      </button>
      <button className={styles.save_btn} disabled={props.btnDisabled} onClick={props.onClick}>
        {props.btnText || 'Сохранить'}
      </button>
    </div>
  );
};

export default AdminBtns;
