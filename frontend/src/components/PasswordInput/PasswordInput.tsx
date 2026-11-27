import styles from './PasswordInput.module.css';
import { useEffect, useState, useRef } from 'react';

type Props = {
  error: boolean;
  setPassword: (arg: string) => void;
  placeholder: string;
  onEnter?: () => void;
  inFocus?: boolean;
};

const PasswordInput = (props: Props) => {
  const [passStatus, setPassStatus] = useState('password');
  const passwordEl = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!props.inFocus) return;
    passwordEl.current?.focus();
  }, [props.inFocus]);

  return (
    <div className={styles.input_container} style={props.error ? { border: '1px solid #e65443' } : {}}>
      <input
        type={passStatus}
        autoComplete="new-password"
        className={styles.input}
        placeholder={props.placeholder}
        onChange={(e) => props.setPassword(e.target.value.trim())}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && props.onEnter) props.onEnter();
        }}
        ref={passwordEl}
      />
      <button
        className={styles.show_pass_btn}
        type="button"
        onClick={() => {
          if (passStatus === 'password') setPassStatus('text');
          else setPassStatus('password');
        }}
      ></button>
    </div>
  );
};

export default PasswordInput;
