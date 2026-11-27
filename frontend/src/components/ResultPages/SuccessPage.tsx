import { useNavigate } from 'react-router-dom';
import styles from './ResultPages.module.css';

type Props = {
  btnText?: string;
  text?: string;
  targetLink?: string;
  additionalBtnText?: string;
  onClickMain?: () => void;
  onClickAdditional?: () => void;
  additionalText?: { label: string; value: string }[];
};

const SuccessPage = (props: Props) => {
  const navigate = useNavigate();

  return (
    <div className={styles.success}>
      <img src="/imgs/components/success.svg" alt="галочка" className={styles.page_img} />
      <h2 className={styles.page_heading}>{props.text ? props.text : 'Данные успешно добавлены'}</h2>
      <div className={styles.addiotional_info}>
        {props.additionalText?.map((el) => (
          <div key={el.value}>{`${el.label}: ${el.value}`}</div>
        ))}
      </div>

      <button className={styles.page_btn} onClick={() => (props.onClickMain ? props.onClickMain() : navigate(props.targetLink ? props.targetLink : '/w/search/employee'))}>
        {props.btnText ? props.btnText : 'Внести новые данные'}
      </button>

      <button className={styles.additional_btn} onClick={props.onClickAdditional} style={props.additionalBtnText ? {} : { display: 'none' }}>
        {props.additionalBtnText}
      </button>
    </div>
  );
};

export default SuccessPage;
