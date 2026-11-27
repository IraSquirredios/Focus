import ChartComp from '@/components/Chart/Chart';
import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget } from '@/types';
import { Chart } from 'chart.js';
import type { ChartData, ChartOptions } from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';

Chart.register(ChartDataLabels);

const options: ChartOptions = {
  plugins: {
    legend: {
      display: false
    }
    // datalabels: {
    //   color: '#181B21',
    //   anchor: 'start',
    //   align: 'center',
    //   font: {
    //     size: 14
    //     // lineHeight: 24
    //   },
    //   formatter: (context, args) => {
    //     const index = args.dataIndex;
    //     return `${args.chart.data.labels ? args.chart.data.labels[index] : ''} \n ${context}%`;
    //   }
    // }
  }
};

export const WidgetChartDoughnut = (props: IWidget) => {
  const style = { background: props.color };
  const data = props.data as ChartData;
  const _options = Object.assign({ ...options }, props.settings || {});

  return (
    <div style={style} className={`${props.className} widget_wrapper widget_chart_doughnut_wrapper`}>
      <WidgetTitle title={props.title} marginBottom={props.subTitle ? '0' : '16px'} />
      <p className="widget_chart_radar_subtitle" style={props.subTitle ? {} : { display: 'none' }}>
        {props.subTitle}
      </p>
      <div className="widget_chart_doughnut_container">
        <div className="widget_chart_doughnut_container_chart">
          <ChartComp type="doughnut" data={data} options={_options} />
        </div>
      </div>
    </div>
  );
};
