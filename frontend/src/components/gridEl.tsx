import * as React from 'react';

type Props = {
  content: string;
};

export const Element = React.forwardRef((props: Props, ref) => {
  return (
    // @ts-ignore
    <div ref={ref} {...props} className="gridel">
      {props.content}
      <img src="/imgs/components/sad-face.svg" alt="" />
    </div>
  );
});
