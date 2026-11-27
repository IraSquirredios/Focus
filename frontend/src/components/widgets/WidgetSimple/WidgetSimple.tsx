import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget, IWidgetSimpleData } from '@/types';
import { useState } from 'react';
import { useOutsideClick } from '@/customHooks/useOutsideClick ';
import parse from 'html-react-parser';
import { forwardRef } from 'react';

// export const WidgetSimple = (props: IWidget) => {
export const WidgetSimple = forwardRef((props: IWidget, ref) => {
  const [descOpen, setDescOpen] = useState(false);
  const data = props.data as IWidgetSimpleData[];
  if (!Array.isArray(data)) return null;
  const handleClickOutside = () => setDescOpen(false);

  const refClick = useOutsideClick(handleClickOutside);

  const { valueFontSize, valueLineHeight, small, backgroundColor, widgetTitleFontSize, titleFontSize, titleLineHeight, getClassName, ...rest } = props;
  return (
    /*@ts-ignore */
    <div className={`${props.className} widget_wrapper widget_simple_wrapper`} ref={ref} {...(props.w ? rest : {})}>
      <WidgetTitle title={props.title} fontSize={props.widgetTitleFontSize} lineHeight={props.widgetTitleFontSize} marginBottom={props.subTitle && '0'} />
      <p className="widget_chart_radar_subtitle" style={props.subTitle ? {} : { display: 'none' }}>
        {props.subTitle}
      </p>
      {data.map((item, i) => {
        return (
          /*@ts-ignore */
          <div key={i} className={`widget_simple_item burnout_${props.getClassName && props.valuetype === 'burnout' ? props.getClassName(data) : ''}`} ref={refClick}>
            <button
              className={descOpen ? 'widget_simple_item_help_btn descOpen' : 'widget_simple_item_help_btn'}
              style={props.description ? {} : { display: 'none' }}
              onClick={() => setDescOpen(!descOpen)}
            ></button>
            <div className="widget_simple_item_help_description" style={props.description && descOpen ? {} : { display: 'none' }}>
              {typeof props.description === 'string' ? parse(props.description) : ''}
            </div>
            <p className="widget_simple_item_title" style={{ fontSize: props.titleFontSize, lineHeight: props.titleLineHeight }}>
              {item.title}{' '}
            </p>
            <p
              className={`widget_simple_item_value ${props.getClassName && props.valuetype !== 'burnout' ? props.getClassName(data) : ''}`}
              style={!item.value && item.value !== 0 ? { color: 'var(--main-black)' } : {}}
            >
              {!item.value && item.value !== 0 ? '-' : item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
});
