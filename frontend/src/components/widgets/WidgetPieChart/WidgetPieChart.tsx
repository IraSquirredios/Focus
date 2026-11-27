import ChartComp from '@/components/Chart/Chart';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget, IWidgetRadar } from '@/types';
import { Chart } from 'chart.js';
import type { ChartOptions } from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';

Chart.register(ChartDataLabels);

const options: ChartOptions = {
  plugins: {
    legend: {
      display: false
    },
    datalabels: {
      formatter: (context, args) => {
        const index = args.dataIndex;
        return `${args.chart.data.labels ? args.chart.data.labels[index] : ''} \n ${context}%`;
      }
    }
  }
};

export const WidgetChartPie = (props: IWidget) => {
  const style = { background: props.color };
  const data = props.data as IWidgetRadar;
  const _options = Object.assign({ ...options }, props.settings || {});

  return (
    <div style={style} className={`widget_wrapper widget_chart_pie_wrapper ${props.id} ${props.className}`}>
      <WidgetTitle title={props.title} marginBottom={props.subTitle ? '0' : '16px'} />
      <p className="widget_chart_radar_subtitle" style={props.subTitle ? {} : { display: 'none' }}>
        {props.subTitle}
      </p>
      <div className="widget_chart_pie_container">
        <div className="widget_chart_pie_container_chart">
          <ChartComp type="pie" data={data.main} options={_options} />
        </div>
        {data.sidebarWidget ? (
          <div className="widget_chart_pie_container_sidebar">
            <div className="widget_chart_pie_container_sidebar_simple">
              <WidgetCreator {...data.sidebarWidget} />
            </div>

            <div className="widget_chart_pie_container_sidebar">
              {data.main.datasets.map((item) => (
                <div className="widget_chart_pie_container_sidebar_items" key={item.label}>
                  <div className="widget_chart_pie_container_sidebar_indicator"></div>
                  <div className="widget_chart_pie_container_sidebar_label">{item.label}</div>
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
};
