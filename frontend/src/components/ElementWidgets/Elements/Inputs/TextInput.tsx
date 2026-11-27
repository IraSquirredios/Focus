import { forwardRef, useEffect, useState } from 'react';
import styles from './styles/Inputs.module.css';

type Props = {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  setValue?: (arg: string) => void;
  display?: boolean;
  regex?: RegExp;
  inputType?: string;
  errorText?: string;
  lettersOnly?: boolean;
  digitsOnly?: boolean;
  maxLength?: number;
};

const TextInput = forwardRef((props: Props, ref) => {
  const [localValue, setLocalValue] = useState(props.value ?? '');
  const { inputType, setValue, display, label, regex, errorText, digitsOnly, lettersOnly, maxLength, ...rest } = props;

  useEffect(() => {
    setLocalValue(props.value ?? '');
  }, [props.value]);

  useEffect(() => {
    if (!props.setValue) return;
    const raw = localValue.trim();
    if (!raw) {
      props.setValue('');
      return;
    }
    if (props.regex) {
      const m = raw.match(props.regex);
      props.setValue(m ? m[0] : '');
    } else {
      props.setValue(raw);
    }
  }, [localValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value;
    if (digitsOnly) v = v.replace(/\D/g, '');
    if (lettersOnly) v = v.replace(/[^A-Za-z]/g, '').toUpperCase();
    if (typeof maxLength === 'number' && maxLength > 0) v = v.slice(0, maxLength);
    setLocalValue(v);
  };

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <label className={styles.text_container} style={props.display !== undefined && !props.display ? { display: 'none' } : {}}>
        <span className={styles.text_label}>{props.label}</span>
        <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
        <input
          // autoComplete="off"
          type={inputType || 'text'}
          className={styles.text_input}
          onChange={handleChange}
          value={localValue}
          required={props.required}
          placeholder={props.placeholder}
          inputMode={digitsOnly ? 'numeric' : lettersOnly ? 'text' : undefined}
          pattern={digitsOnly ? '[0-9]*' : lettersOnly ? '[A-Za-z]*' : undefined}
          maxLength={maxLength}
        />
        {errorText && <span style={{ color: '#E65443', fontSize: 12, marginTop: 4 }}>{errorText}</span>}
      </label>
    </div>
  );
});

export default TextInput;
