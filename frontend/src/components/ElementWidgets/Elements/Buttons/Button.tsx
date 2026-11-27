import styles from './Buttons.module.css';
import { forwardRef } from 'react';

type Props = {
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  backgroundColor?: string;
  color?: string;
  width?: string;
  height?: string;
  maxWidth?: string;
  marginLeft?: string;
};

const Button = forwardRef((props: Props, ref) => {
  const { marginLeft, maxWidth, backgroundColor, onClick, ...rest } = props;
  const style = {
    color: props.color,
    backgroundColor: props.backgroundColor,
    width: props.width || '100%',
    height: props.height,
    maxWidth: props.maxWidth,
    marginLeft: props.marginLeft
  };
  return (
    // @ts-ignore
    <div ref={ref} {...rest} className={`${styles.container} ${props.maxWidth ? `${styles.maxWidth}` : {}}`}>
      <button
        style={style}
        className={styles.button}
        onClick={() => {
          if (!props.onClick) return;
          props.onClick();
        }}
        disabled={props.disabled !== undefined ? props.disabled : false}
      >
        {props.label}
      </button>
    </div>
  );
});

export default Button;
