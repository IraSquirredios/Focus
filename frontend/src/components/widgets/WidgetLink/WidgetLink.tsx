import type { IWidget } from '@/types';
import { Link, useParams } from 'react-router-dom';
import * as React from 'react';

export const WidgetLink = React.forwardRef((props: IWidget, ref) => {
  // const style = { backgroundColor: props.backgroundColor, color: props.color };
  const { orgId } = useParams();
  //   const data = props.data as IWidgetSimpleData[];
  //   if (!Array.isArray(data)) return null;

  const { backgroundColor, ...rest } = props;

  return (
    <Link
      /*@ts-ignore */
      ref={ref}
      {...(props.w ? rest : {})}
      to={typeof props.data === 'string' && orgId ? `${props.data}/filter/o/${orgId}` : typeof props.data === 'string' ? props.data : ''}
      className={`${props.className} widget_wrapper widget_link_wrapper`}
      // style={props.w ? {} : style}
    >
      {props.title}
    </Link>
  );
});
