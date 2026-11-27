// import styles from './Paragraph.module.css';
import { forwardRef } from 'react';

type Props = {
  value?: string;
  styles?: {
    color: string;
    fontSize: string;
    lineHeight: string;
  };
  //   label?: string;
  //   onClick?: () => void;
  //   disabled?: boolean;
};

const Paragraph = forwardRef((props: Props, ref) => {
  const { styles, value, ...rest } = props;

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <p style={styles}>{props.value}</p>
    </div>
  );
});

export default Paragraph;
