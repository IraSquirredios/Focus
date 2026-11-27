import styles from './styles/Inputs.module.css';
import * as React from 'react';

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
};

const PasswordInput = React.forwardRef((props: Props, ref) => {
  const { setValue, ...rest } = props;
  return (
    // @ts-ignore
    <label htmlFor="" className={styles.password_container} ref={ref} {...rest}>
      <span className={styles.password_label}>{props.label}</span>
      <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
      <input autoComplete="new-password" type="password" className={styles.password_input} onChange={(e) => (props.setValue ? props.setValue(e.target.value) : {})} required={props.required} />
    </label>
  );
});

export default PasswordInput;
