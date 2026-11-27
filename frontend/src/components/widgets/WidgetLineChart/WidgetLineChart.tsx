// import { ChartComp } from '@/components/Chart/Chart';
import ChartComp from '@/components/Chart/Chart';
import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget, IWidgetBarChart } from '@/types';
import { Chart } from 'chart.js';
import type { ChartOptions } from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import styles from './WidgetLineChart.module.css';
// import { WidgetCreator } from '../WidgetCreator/WidgetCreator';
import { useMemo, useEffect } from 'react';
// import { useOutsideClick } from '@/customHooks/useOutsideClick ';
// import parse from 'html-react-parser';

Chart.register(ChartDataLabels);

export const WidgetLineChart = (props: IWidget) => {
  //   const [descOpen, setDescOpen] = useState(false);
  const style = { background: props.backgroundColor };
  const data = props.data as IWidgetBarChart;

  const getOptions = () => ({
    plugins: {
      datalabels: {
        display: false
      },
      legend: {
        display: false,
        labels: {
          font: {
            size: 20
          }
        }
      }
    }
  });

  //@ts-ignore
  const options: ChartOptions = useMemo(() => getOptions(props), [props]);

  useEffect(() => {
    // console.log(data);
  }, [props]);

  return (
    <div style={style} className={styles.container} id="chart">
      <WidgetTitle title={props.title} />
      {/* <div style={style} className={`${props.className} widget_wrapper widget_line_wrapper`} id="chart"> */}
      <div className={styles.content}>
        <div className={styles.chart}>
          <ChartComp type="line" data={data.main} options={options} />
        </div>
        <div className={styles.sidebar_info}>
          {data.main.datasets
            .filter((el) => el.label)
            .map((el) => (
              <div className={styles.sidebar_el} key={el.label}>
                <div className={styles.sidebar_el_block} style={{ backgroundColor: `${el.borderColor}` }}></div>
                <div className={styles.sidebar_el_heading}> {el.label}</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
