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
  rows?: number;
  height?: string | number;
};

const TextareaInput = forwardRef((props: Props, ref) => {
  const [localValue, setLocalValue] = useState(props.value ?? '');
  const { setValue, display, label, regex, rows, height, ...rest } = props;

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

  if (display !== undefined && !display) return null;

  const normalizedHeight = height !== undefined && height !== null ? (typeof height === 'number' ? `${height}px` : height) : undefined;

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <label className={styles.text_container}>
        <span className={styles.text_label}>{props.label}</span>
        <span style={props.required ? { color: '#E65443' } : { display: 'none' }}> *</span>
        <textarea
          className={styles.text_input}
          style={{
            resize: 'none',
            height: normalizedHeight || '120px',
            minHeight: normalizedHeight || '120px',
            overflow: 'auto'
          }}
          onChange={(e) => setLocalValue(e.target.value)}
          value={localValue}
          required={props.required}
          placeholder={props.placeholder}
          rows={normalizedHeight ? undefined : (rows || 4)}
        />
      </label>
    </div>
  );
});

export default TextareaInput;
