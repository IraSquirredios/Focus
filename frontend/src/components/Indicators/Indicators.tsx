import { useState } from 'react';
import styles from './Indicators.module.css';
import parse from 'html-react-parser';

type Props = {
  indicators: {
    name: string;
    value: string;
    description: string;
  }[];
  indicator: string;
  setIndicator: (arg: string) => void;
  width?: string;
  height?: string;
  marginTop?: string;
};

const Indicators = (props: Props) => {
  const [indicatorDescription, setIndicatorDescription] = useState('');
  return (
    <ul className={styles.indicator_list} style={{ marginTop: props.marginTop }}>
      {props.indicators.map((item: { name: string; value: string; description: string }) => {
        return (
          <li className={styles.indicator_item} key={item.value}>
            <button
              className={item.value === props.indicator ? `${styles.indicator_btn} ${styles.indicator_btn_active}` : `${styles.indicator_btn}`}
              onClick={() => {
                props.setIndicator(item.value);
                setIndicatorDescription('');
              }}
            >
              {item.name}
            </button>
            <button
              className={indicatorDescription !== '' && props.indicator === item.value ? `${styles.info_btn} ${styles.info_btn_active}` : `${styles.info_btn}`}
              style={item.value === props.indicator && item.value !== 'default' ? {} : { display: 'none' }}
              onClick={() => {
                indicatorDescription === '' ? setIndicatorDescription(item.description) : setIndicatorDescription('');
              }}
            ></button>
            <div className={styles.indicator_description} style={indicatorDescription !== '' && props.indicator === item.value ? {} : { display: 'none' }}>
              {parse(item.description)}
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default Indicators;
