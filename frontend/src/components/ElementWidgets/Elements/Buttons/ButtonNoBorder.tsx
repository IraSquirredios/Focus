import styles from './Buttons.module.css';
import * as React from 'react';

type Props = {
  label?: string;
  onClick?: () => void;
};

const ButtonNoBorder = React.forwardRef((props: Props, ref) => {
  const { onClick, ...rest } = props;
  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <button
        className={styles.button_no_border}
        onClick={() => {
          if (!props.onClick) return;
          props.onClick();
        }}
      >
        {props.label}
      </button>
    </div>
  );
});

export default ButtonNoBorder;
