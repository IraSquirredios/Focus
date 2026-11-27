import ChartComp from '@/components/Chart/Chart';
import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget, IWidgetRadar } from '@/types';
import type { ChartOptions } from 'chart.js/auto';
import { WidgetCreator } from '../WidgetCreator/WidgetCreator';
import { useOutsideClick } from '@/customHooks/useOutsideClick ';
import parse from 'html-react-parser';
import { useMemo, useState } from 'react';
import * as React from 'react';

const options: ChartOptions = {
  font: {
    size: 50
  },
  elements: {
    line: {
      borderWidth: 1 // Толщина линий на графике
    }
  },
  scales: {
    r: {
      angleLines: {
        display: false // Отключение линий углов (для более чистого вида)
      },
      suggestedMin: 0,
      suggestedMax: 3
    }
  },
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      enabled: true // Включение всплывающих подсказок
    },
    datalabels: {
      // display: false
    }
  }
};

export const WidgetChartRadar = React.forwardRef((props: IWidget, ref) => {
  const data = props.data as IWidgetRadar;
  // const _options = Object.assign({ ...options }, props.settings || {});
  const getOptions = () => {
    return Object.assign({ ...options }, props.settings || {});
  };

  const newOptions: ChartOptions = useMemo(() => getOptions(), []);
  const [descOpen, setDescOpen] = useState(false);

  const handleClickOutside = () => setDescOpen(false);

  const refClick = useOutsideClick(handleClickOutside);

  return (
    /*@ts-ignore */
    <div className={`${props.className} widget_wrapper widget_chart_radar_wrapper`} id="radar" ref={ref} {...(props.w ? props : {})}>
      {/* <div className={`${props.className} widget_wrapper widget_chart_radar_wrapper`} id="radar" ref={ref} {...props}> */}
      <WidgetTitle title={props.title} />
      {/* <WidgetTitle title={props.title} marginBottom={props.subTitle ?? '0'} /> */}
      <button
        className={descOpen ? 'widget_chart_radar_help_btn descOpen' : 'widget_chart_radar_help_btn'}
        style={props.description ? {} : { display: 'none' }}
        onClick={() => setDescOpen(!descOpen)}
        // @ts-ignore
        ref={refClick}
      ></button>
      <div className="widget_chart_radar_help_description" style={props.description && descOpen ? {} : { display: 'none' }}>
        {typeof props.description === 'string' ? parse(props.description) : ''}
      </div>
      <p className="widget_chart_radar_subtitle" style={props.subTitle ? {} : { display: 'none' }}>
        {props.subTitle}
      </p>
      <div className="widget_chart_radar_container">
        <div className="widget_chart_radar_container_chart">
          <ChartComp type="radar" data={data.main} options={newOptions} />
        </div>
        {data.sidebarWidget || props.title === 'Динамика уровня развития компетенций' ? (
          <div className="widget_chart_radar_container_sidebar">
            <div className="widget_chart_radar_container_sidebar_simple">{data.sidebarWidget ? <WidgetCreator {...data.sidebarWidget} /> : <></>}</div>
            <div className="widget_chart_radar_container_sidebar">
              {data.main.datasets.map((item) => (
                <div className="widget_chart_radar_container_sidebar_items" key={item.label}>
                  <div
                    className="widget_chart_radar_container_sidebar_indicator"
                    style={{ backgroundColor: `${item.backgroundColor || item.borderColor}` }}
                    // style={typeof item.borderColor === 'string' ? { backgroundColor: item.borderColor } : typeof item.backgroundColor === 'string' ? { backgroundColor: item.backgroundColor } : {}}
                  ></div>
                  <div className="widget_chart_radar_container_sidebar_label">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          ''
        )}
      </div>
    </div>
  );
});
