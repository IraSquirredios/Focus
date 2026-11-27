import styles from './styles/Editting.module.css';
import { useCopyToClipboard } from '@/utils/useCopyToClipboard';
import { useEffect, useState } from 'react';
// import { useAppSelector } from '../../store/store';

const SharePage = () => {
  // const pollIdSlice = useAppSelector((state) => state.pollId.pollId);
  const [url, setUrl] = useState('');
  const [value, copy] = useCopyToClipboard();
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    localStorage.getItem('pollId') ? setUrl(`https://opros.skroy.ru/survey/${localStorage.getItem('pollId')}`) : {};
    // localStorage.getItem('pollId') ? setUrl(`${window.location.host}/survey/${localStorage.getItem('pollId')}`) : {};
  }, []);

  return (
    <div className={styles.share_page}>
      <h1 className={styles.share_heading}>Копировать ссылку на опрос</h1>
      <div className={styles.share_container}>
        <input className={styles.share_input} type="text" value={value || url} readOnly />
        <button
          onClick={() => {
            copy(url);
            setClicked(true);
          }}
          style={clicked ? { backgroundImage: 'url(/imgs/icons/check-black.svg)' } : {}}
          className={styles.share_btn}
        ></button>
      </div>
    </div>
  );
};

export default SharePage;
