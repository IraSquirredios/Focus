import { forwardRef } from 'react';

type Props = {
  height?: string;
  color?: string;
};

const Divider = forwardRef((props: Props, ref) => {
  const style = {
    width: '1px',
    height: props.height,
    backgroundColor: props.color
  };
  const { height, color, ...rest } = props;
  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <div style={style}></div>
    </div>
  );
});

export default Divider;
