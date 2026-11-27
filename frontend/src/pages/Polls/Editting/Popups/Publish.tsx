import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCopyToClipboard } from '@/utils/useCopyToClipboard';
import styles from './Popups.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  newPollId: string;
  mode: string;
};

const Publish = (props: Props) => {
  const [url, setUrl] = useState<string>('');
  const [value, copy] = useCopyToClipboard();
  const navigate = useNavigate();

  useEffect(() => {
    props.newPollId !== '' ? setUrl(`${import.meta.env.VITE_POLLS_URL}/survey/${props.newPollId}`) : '';
  }, [props.newPollId]);

  return (
    <div
      className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`}
      onClick={() => {
        props.setActive(false);
        navigate('/polls/account');
      }}
    >
      <div 
        className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.btn_cross}
          onClick={() => {
            props.setActive(false);
            navigate('/polls/account');
          }}
        ></button>
        <h3 className={styles.heading}>{props.mode === 'create' ? 'Ваш опрос опубликован' : 'Изменения сохранены'}</h3>
        <p className={styles.text}>Скопируйте ссылку, чтобы поделиться опросом. Вы можете сделать это в списке «Мои опросы» в любое время</p>
        <input 
          className={styles.input_url}
          type="text"
          value={value || url}
          readOnly
        />
        <button
          className={styles.btn_copy}
          onClick={() => {
            copy(url);
            navigate('/polls/account');
          }}          
        >
          Копировать ссылку
        </button>
      </div>
    </div>
  );
};

export default Publish;
