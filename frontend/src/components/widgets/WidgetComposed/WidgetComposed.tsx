import { emitter } from '@/bus';
import Checkbox from '@/components/Checkbox/CheckboxNew';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget, IWidgetComposedData } from '@/types';
import { useEffect, useRef, useState } from 'react';
import * as React from 'react';

export const WidgetComposed = React.forwardRef((props: IWidget, ref) => {
  // const style = { background: props.backgroundColor, maxWidth: props.width, height: props.height };
  const data = props.data as IWidgetComposedData;
  const [activeTab, setActiveTab] = useState(data.tabs[0].name);
  const checkboxesRefs = useRef<any[]>([]);

  useEffect(() => {
    emitter.emit('setChartTabIndex', 0);
  }, []);

  function onOptionChange(checked: boolean, value: string, label: string): void {
    if (!props.onOptionChange) return;
    props.onOptionChange(checked, value, label);
  }

  function _setActiveTab(itemName: string, i: number) {
    emitter.emit('setChartTabIndex', i);
    setActiveTab(itemName);
    checkboxesRefs.current.forEach((el: any) => el.setChecked(false));
  }

  return (
    /*@ts-ignore */
    <div className={`${props.className} widget_wrapper widget_composed_wrapper`} ref={ref} {...(props.w ? props : {})}>
      {/* <div className={`${props.className} widget_wrapper widget_composed_wrapper`} ref={ref} {...props}> */}
      <WidgetTitle title={props.title} marginBottom={props.subTitle ? '0' : '16px'} />
      <p className="widget_chart_radar_subtitle" style={props.subTitle ? {} : { display: 'none' }}>
        {props.subTitle}
      </p>
      <div className="widget_composed_container">
        {data.sidebarWidget ? (
          <div className="widget_composed_container_simple_block">
            <WidgetCreator {...data.sidebarWidget} />
          </div>
        ) : (
          ''
        )}
        {data.tabs.length ? (
          <div className="widget_composed_tabs_container">
            <ul className="widget_composed_tabs">
              {data.tabs.map((item, i) => (
                <li key={item.name}>
                  <button className={activeTab === item.name ? 'widget_composed_tab is_active' : 'widget_composed_tab'} onClick={() => _setActiveTab(item.name, i)}>
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
            <div className="widget_composed_tab_content">
              {
                // @ts-ignore
                !data.tabs[0].widget.data.main.labels.length && props.nodatatext ? (
                  <div className="widget_composed_nodata_text">{props.nodatatext}</div>
                ) : (
                  data.tabs.map((item) => {
                    if (item.name !== activeTab) return;

                    return <WidgetCreator {...item.widget} key={item.name} />;

                    // return <WidgetCreator {...item.widget} key={item.name} />;
                  })
                )
              }
            </div>
            {!!props.additionalOptions?.length && props.onOptionChange && (
              <div className="widget_composed_options">
                {props.additionalOptions.map((option, i) => {
                  // @ts-ignore
                  return <Checkbox label={option.label} value={option.value} onChange={onOptionChange} key={i} ref={(el: any) => (checkboxesRefs.current[i] = el)} />;
                })}
              </div>
            )}
          </div>
        ) : (
          ''
        )}
      </div>
    </div>
  );
});
