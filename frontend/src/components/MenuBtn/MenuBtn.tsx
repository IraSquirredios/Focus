import { useState } from 'react';
import styles from './MenuBtn.module.css';
import { useOutsideClick } from '@/customHooks/useOutsideClick ';
import PDFLink from '../PDF/PDFLink';
import { ReportInfo } from '@/pages/Employee/Employee';

type Props = {
  items: {
    display: boolean;
    label: string;
    subLabel?: string;
    onClick?: () => void;
    onClickArg?: (arg: string[]) => void;
    empInfo?: ReportInfo;
    name?: string;
    disabled: boolean;
  }[];
  grey?: boolean;
  empIds?: string[];
};

const MenuBtn = (props: Props) => {
  const [popUpActive, setPopUpActive] = useState(false);

  const handleClickOutside = () => setPopUpActive(false);

  const refClick = useOutsideClick(handleClickOutside);
  /*@ts-ignore */ return (
    <div className={styles.container} ref={refClick}>
      <button className={props.grey ? `${styles.btn_other} ${styles.btn_other_grey}` : `${styles.btn_other}`} onClick={() => setPopUpActive(!popUpActive)}></button>
      <ul className={styles.btn_popup} style={popUpActive ? { display: 'block' } : {}}>
        {props.items.map((item) => (
          <li
            style={!item.display ? { display: 'none' } : {}}
            key={item.label}
            className={item.disabled ? `${styles.btn_popup_option} ${styles.disabled}` : `${styles.btn_popup_option}`}
            onClick={() => (item.onClick ? item.onClick() : item.onClickArg ? item.onClickArg(props.empIds ? props.empIds : []) : {})}
          >
            {item.empInfo && item.name ? <PDFLink empInfo={item.empInfo} name={item.name} /> : item.label}
            <span className={styles.subLabel}>{item.subLabel ?? item.subLabel}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MenuBtn;
