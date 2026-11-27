import styles from './Survey.module.css';

type Props = {
  required: boolean;
  decor: boolean;
};

const Required = (props: Props) => {
  return (
    <div style={props.required && props.decor ? { position: 'static' } : props.required ? {} : { display: 'none' }} className={styles.required}>
      обязательный вопрос
    </div>
  );
};

export default Required;
