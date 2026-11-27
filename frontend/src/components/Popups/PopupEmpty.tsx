// import { useState, useRef, useEffect } from 'react';
import styles from './Popup.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  text: string;
};

const PopupEmpty = (props: Props) => {
  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`} onClick={() => props.setActive(false)}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
        <main className={styles.main}>{props.text}</main>
      </div>
    </div>
  );
};

export default PopupEmpty;
