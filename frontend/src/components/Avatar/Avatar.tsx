import { HTMLAttributeReferrerPolicy } from 'react';
import styles from './Avatar.module.css';

type Props = {
  img_small: string | undefined;
  img_main: string;
  alt: string;
  width: string;
  height: string;
  display: string;
  marginRight: string;
  className: string;
  referrerPolicy: HTMLAttributeReferrerPolicy;
  onClick: () => void;
};

const Avatar = (props: Partial<Props>) => {
  return (
    <img
      src={props.img_small || props.img_main || `/imgs/employees/avatar.png`}
      alt={props.alt || "employee's photo"}
      className={props.className || styles.avatar_img}
      style={{
        width: `${props.width}`,
        height: `${props.height}`,
        marginRight: `${props.marginRight}`,
        display: `${props.display}`
      }}
      referrerPolicy={props.referrerPolicy}
      onClick={props.onClick}
    />
  );
};

export default Avatar;
