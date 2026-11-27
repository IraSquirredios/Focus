// import { useState, useRef, useEffect } from 'react';
import styles from './Popup.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  heading: string;
  description: string;
  btn1Heading: string;
  btn1OnClick: () => void;
  btn2Heading: string;
  btn2OnClick: () => void;
};

const Popup = (props: Props) => {
  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`} onClick={() => props.setActive(false)}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.heading}>{props.heading}</h2>
          <button className={styles.exit_btn} onClick={() => props.setActive(false)}></button>
        </div>
        <div className={styles.main}>
          <p className={styles.description}>{props.description}</p>
          <div className={styles.btns}>
            <button className={styles.btn1} onClick={props.btn1OnClick}>
              {props.btn1Heading}
            </button>
            <button className={styles.btn2} onClick={props.btn2OnClick}>
              {props.btn2Heading}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Popup;
