import styles from './Checkbox.module.css';

type Props = {
  value?: string;
  text?: string;
  disabled?: boolean;
  isChecked?: boolean;
  onChange?: (arg: string) => void;
};

const Checkbox = (props: Props) => {
  return (
    <label style={{ marginLeft: '10px' }} className={`${styles.cell_check} ${styles.cell_item}`}>
      <input
        disabled={props.disabled}
        className={styles.check_input}
        type="checkbox"
        id={props.value}
        name={props.value}
        value={props.value}
        onChange={() => (props.onChange ? props.onChange(props.value ? props.value : '') : {})}
      />
      <span className={props.isChecked ? `${styles.check_fake} ${styles.check_fake_checked}` : `${styles.check_fake}`}></span>
      <div className={styles.check_label} style={props.text ? {} : { display: 'none' }}>
        {props.text}
      </div>
    </label>
  );
};

export default Checkbox;
