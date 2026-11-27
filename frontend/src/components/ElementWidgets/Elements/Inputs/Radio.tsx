import styles from './styles/Inputs.module.css';
import { Option } from '@/components/Select/Select';
import { forwardRef } from 'react';

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
  display?: boolean;
  options?: Option[];
};

const RadioInput = forwardRef((props: Props, ref) => {
  const { display, setValue, ...rest } = props;
  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <div className={styles.radio_container} style={props.display !== undefined && !props.display ? { display: 'none' } : {}}>
        <div className={styles.radio_label_container}>
          <span className={styles.radio_label}>{props.label}</span>
          <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
        </div>
        {props.options?.map((el) => (
          <div className={styles.radio_option_container} key={el.value}>
            <input
              className={styles.radio_input}
              type="radio"
              id={el.value}
              name={props.label}
              value={el.value}
              checked={props.value === el.value} 
              onChange={(e) => {
                if (props.setValue) props.setValue(e.target.value);
              }}
            />
            <label className={styles.radio_option_label} htmlFor={el.value}>
              {el.label}
            </label>
          </div>
        ))}

        {/* <span className={styles.radio_label}>{props.label}</span>
        <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
        <input type="radio" className={styles.radio_input} onChange={(e) => (props.setValue ? props.setValue(e.target.value) : {})} /> */}
      </div>
    </div>
  );
});

export default RadioInput;
