import styles from './TextContainer.module.css';
import { forwardRef } from 'react';
import parse from 'html-react-parser';

type Props = {
  label?: string;
  onClick?: () => void;
  text?: string;
};

const TextContainer = forwardRef((props: Props, ref) => {
  const { onClick, ...rest } = props;
  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <div className={styles.container}>
        <h3 className={styles.heading}>{props.label}</h3>
        <div className={styles.text}>{parse(props.text || '')}</div>
      </div>
    </div>
  );
});

export default TextContainer;
