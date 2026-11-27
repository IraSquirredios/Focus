import { forwardRef } from 'react';
import styles from './header.module.css';

type Props = {
  text: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  display?: boolean;
  align?: 'left' | 'center' | 'right';
};

const Header = forwardRef((props: Props, ref) => {
  const { text, level = 3, display, align = 'left', ...rest } = props;

  if (display !== undefined && !display) return null;

  const Tag = `h${level}` as keyof JSX.IntrinsicElements;

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <Tag className={styles.header} style={{ textAlign: align }}>
        {text}
      </Tag>
    </div>
  );
});

export default Header;
