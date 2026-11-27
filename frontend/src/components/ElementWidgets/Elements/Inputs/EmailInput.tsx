import * as React from 'react';
import styles from './styles/Inputs.module.css';

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
  display?: boolean;
};

const EmailInput = React.forwardRef((props: Props, ref) => {
  const { setValue, display, ...rest } = props;

  if (display !== undefined && !display) return null;

  return (
    // @ts-ignore
    <label htmlFor="" className={styles.email_container} ref={ref} {...rest}>
      <span className={styles.email_label}>{props.label}</span>
      <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
      <input
        type="email"
        className={styles.email_input}
        value={props.value || ''}
        onChange={(e) => (props.setValue ? props.setValue(e.target.value.trim()) : {})}
        required={props.required}
        placeholder={props.placeholder}
      />
    </label>
  );
});

export default EmailInput;
