// import { ChartComp } from '@/components/Chart/Chart';
import ChartComp from '@/components/Chart/Chart';
import { WidgetTitle } from '@/components/widgets/components/WidgetTitle/WidgetTitle';
import type { IWidget, IWidgetBarChart } from '@/types';
import { Chart } from 'chart.js';
import type { ChartOptions } from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { WidgetCreator } from '../WidgetCreator/WidgetCreator';
import { useState, useMemo, forwardRef } from 'react';
import { useOutsideClick } from '@/customHooks/useOutsideClick ';
import parse from 'html-react-parser';

Chart.register(ChartDataLabels);

export const WidgetChartBar = forwardRef((props: IWidget, ref) => {
  const [descOpen, setDescOpen] = useState(false);
  const style = { background: props.color };
  const data = props.data as IWidgetBarChart;

  const getOptions = (props: any) => ({
    indexAxis: props.type === 'chart.horizontal_bar' ? 'y' : 'x', // Устанавливает ось Y как основную для горизонтального графика
    maintainAspectRatio: props.height ? false : true,
    scales: {
      y: {
        ticks: {
          display: props.type === 'chart.horizontal_bar' ? true : false,
          padding: 20,
          autoSkip: false,
          font: {
            size: 16
          }
        },
        grid: {
          drawTicks: false,
          display: false
        },
        border: {
          display: false
        }
      },
      x: {
        display: props.type === 'chart.horizontal_bar' ? false : true,
        beginAtZero: true,
        ticks: {
          color: 'var(--main-black)'
        },
        grid: {
          display: false
        }
      }
    },
    plugins: {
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

  if (props.settings && props.chartBarValueSum) {
    const set = Object.assign(props.settings);

    set.scales.y = {
      max: props.chartBarOutOf100 ? props.chartBarValueSum : null,
      display: true,
      ticks: {
        display: true,
        autoSkip: false,
        font: {
          size: 16
        },
        count: 6,
        callback: (value: number) => {
          if (!props.chartBarValueSum) return;
          return Math.ceil((value / props.chartBarValueSum) * 100) + '%';
        }
      },
      grid: {
        drawTicks: true,
        display: true
      },
      border: {
        display: true
      }
    };
  }

  const settings = Object.assign({ ...options }, props.settings || {});

  const getHeight = () => {
    if (!props.height) return;
    if (props.height?.slice(-1) === '%') return props.height;
    let height = Number(props.height);
    const totalBars = data?.main?.labels?.length;
    if (totalBars && totalBars > 5) {
      height = (totalBars - 5) * 30 + height;
    }
    return height;
  };

  const handleClickOutside = () => setDescOpen(false);

  const refClick = useOutsideClick(handleClickOutside);

  const { chartBarValueSum, question, questionDesc, valueFontSize, valueLineHeight, small, backgroundColor, widgetTitleFontSize, titleFontSize, titleLineHeight, getClassName, ...rest } = props;

    const chartBar = () => {
        return (
      <div style={style} className={`${props.className} widget_wrapper widget_chart_bar_wrapper`} id="chart">
        <WidgetTitle title={props.title} marginBottom={props.subTitle && '0'} />
        <button
          className={descOpen ? 'widget_chart_bar_help_btn descOpen' : 'widget_chart_bar_help_btn'}
          style={props.description ? {} : { display: 'none' }}
          onClick={() => setDescOpen(!descOpen)}
          /*@ts-ignore */
          ref={refClick}
        ></button>
        <div className="widget_chart_bar_help_description" style={props.description && descOpen ? {} : { display: 'none' }}>
          {typeof props.description === 'string' ? parse(props.description) : ''}
        </div>
        <p className="widget_chart_bar_subtitle" style={props.subTitle ? {} : { display: 'none' }}>
          {props.subTitle}
        </p>
        <div className="widget_chart_bar_container">
          {props.question && props.questionDesc ? (
            <div className="widget_chart_bar_container_sidebar_left">
              <p className="widget_chart_bar_container_sidebar_left_heading">{`Распределение ответов на вопрос «${props.question}»`}</p>
              <div className="widget_chart_bar_container_sidebar_left_desc">{props.questionDesc}</div>
            </div>
          ) : (
            <span></span>
          )}
          <div className="widget_chart_bar_container_chart" style={!props.height ? {} : props.height?.slice(-1) === '%' ? { height: props.height } : { height: `${getHeight()}px` }}>
            <ChartComp type="bar" data={data.main} options={settings} />
          </div>
          {data.sidebarWidget && (
            <div className="widget_chart_bar_container_sidebar">
              <WidgetCreator {...data.sidebarWidget} />
              <div className="widget_chart_bar_container_sidebar">
                {data.main.datasets.map((item, i) => (
                  <div className="widget_chart_bar_container_sidebar_items" key={i}>
                    <div style={typeof item.backgroundColor === 'string' ? { backgroundColor: item.backgroundColor } : {}}></div>
                    <div>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
    </div>

        );
    }

    if ( typeof props.question === 'string' && props.question.trim() !== '' ) 
        return (  /*@ts-ignore */
            <div ref={ref} {...(props.w ? rest : {})}>{chartBar()}</div>
        );

    return ( chartBar() );
});
