import { forwardRef, useEffect, useState } from 'react';
import styles from './styles/Inputs.module.css';

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
  maxDate?: string;
  backgroundColor?: string;
  labelInvis?: boolean;
};

const DateInput = forwardRef<HTMLLabelElement, Props>((props: Props, ref) => {
  const [error, setError] = useState<boolean>(false);
  const { backgroundColor, labelInvis, setValue, maxDate, value, ...rest } = props;

  useEffect(() => {
    if (!value || !maxDate) {
      setError(false);
      return;
    }
    new Date(maxDate).getTime() < new Date(value).getTime() ? setError(true) : setError(false);
  }, [value, maxDate]);

  return (
    <label
      htmlFor=""
      className={styles.date_container}
      ref={ref}
      {...rest}
    >
      <span
        className={styles.date_label}
        style={labelInvis ? { opacity: 0 } : {}}
      >
        {props.label}
      </span>
      <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
      <input
        type="date"
        className={styles.date_input}
        value={props.value || ''}
        onChange={({ target }) => {
          const value = target.value;

          if (!value) {
            setValue?.('');
            return;
          }

          const year = value.split('-')[0];

          if (year.length > 4) {
            return;
          }

          if (Number(year) > 2100) {
            return;
          }

          setValue?.(value);
        }}
        max={maxDate}
        style={error ? { borderColor: '#E65443' } : { backgroundColor: `${backgroundColor}` }}
      />
      <div
        className={styles.date_error_msg}
        style={error ? {} : { display: 'none' }}
      >
        Дата невалидна. Укажите дату не позднее сегодняшней
      </div>
    </label>
  );
});

export default DateInput;
