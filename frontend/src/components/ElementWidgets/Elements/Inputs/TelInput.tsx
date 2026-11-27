import { forwardRef } from 'react';
import styles from './styles/Inputs.module.css';

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
  display?: boolean;
  keepRawValue?: boolean;
  maxLength?: number;
};

const TelInput = forwardRef<HTMLLabelElement, Props>((props: Props, ref) => {
  const { display, setValue, keepRawValue, ...rest } = props;

  const getInputNumbersValue = (input: string) => {
    return input.replace(/\D/g, '');
  };

  const onPhoneInput = (value: string) => {
    if (!setValue) return;
    if (keepRawValue) {
      setValue(value);
      return;
    }
    let inputNumbersValue = getInputNumbersValue(value);
    let finalValue = inputNumbersValue;
    if (!inputNumbersValue.length) {
      setValue(finalValue);
      return;
    }
    if (['7', '8', '9'].indexOf(inputNumbersValue[0]) > -1) {
      // рос номер
      if (inputNumbersValue[0] === '9') inputNumbersValue = '7' + inputNumbersValue;
      const firstSymbols = '+7';
      finalValue = firstSymbols;
      if (inputNumbersValue.length > 1) {
        finalValue += ' (' + inputNumbersValue.substring(1, 4);
      }
      if (inputNumbersValue.length >= 5) {
        finalValue += ') ' + inputNumbersValue.substring(4, 7);
      }
      if (inputNumbersValue.length >= 8) {
        finalValue += '-' + inputNumbersValue.substring(7, 9);
      }
      if (inputNumbersValue.length >= 10) {
        finalValue += '-' + inputNumbersValue.substring(9, 11);
      }
    } else {
      // не рос номер
      finalValue = '+' + inputNumbersValue.substring(0, 16);
    }
    setValue(finalValue);
  };

  if (display !== undefined && !display) return null;

  return (
    <label
      htmlFor=""
      className={styles.tel_container}
      ref={ref}
      {...rest}
    >
      <span className={styles.tel_label}>{props.label}</span>
      <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>

      <input
        type="tel"
        className={styles.tel_input}
        id="tel-input"
        placeholder={props.placeholder || '+ 7 (___) ___-__-__'}
        onChange={(e) => {
          onPhoneInput(e.target.value);
        }}
        value={props.value}
        maxLength={props.maxLength ?? (keepRawValue ? 32 : 18)}
      />
    </label>
  );
});

export default TelInput;
