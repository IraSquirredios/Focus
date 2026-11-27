import { romanize } from '@/utils';
import styles from './ProgressChart.module.css';
import { forwardRef } from 'react';
import { useAppSelector } from '@/hooks';

type Props = {
  label?: string;
  onClick?: () => void;
  data?: {
    value: number;
    datasets: {
      label: string;
      value: number;
    }[];
    legend: {
      maxValue: number;
      ranges: {
        label: string;
        start: number;
        end: number;
      }[];
    };
  };
};

const legendColors = ['#5CBA61', '#F4C84E', '#E65443', '#92140C'];
const legendColorsSimple = ['green', 'yellow', 'red', 'maroon'];

const getBurnoutColor = (value: number) => {
  if (value >= 0 && value <= 36) {
    return 'green';
  } else if (value >= 37 && value <= 60) {
    return 'yellow';
  } else if (value >= 61 && value <= 90) {
    return 'red';
  }
};

const ProgressChart = forwardRef((props: Props, ref) => {
  const { onClick, ...rest } = props;
  const { isMenuSmall } = useAppSelector((state) => state.ui);

  const getPhasesColor = (value: number) => {
    const data = props?.data?.legend?.ranges;

    const index = data?.findIndex((el) => value >= el.start && value <= el.end);

    return index !== undefined ? legendColorsSimple[index] : '';
  };

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <div className={styles.container}>
        <h2 className={styles.heading}>{props.label}</h2>
        <div className={styles.content} style={!props.data?.value ? { display: 'block' } : {}}>
          <div className={styles.chart_list} style={!props.data?.value ? { width: '100%', padding: '66px 60px' } : {}}>
            {props.data?.datasets?.map((el, i) => {
              return (
                <div className={styles.chart_item} key={i}>
                  <div className={styles.label_container} style={!props.data?.value ? { width: '280px', marginRight: '20px' } : {}}>
                    <div style={!props.data?.value ? { display: 'none' } : {}}>{romanize(i + 1) + '.'}</div>
                    <label htmlFor="file" className={styles.chart_label} style={!props.data?.value ? { fontSize: '16px', lineHeight: '24px', marginLeft: 0 } : {}}>
                      {props.data?.value ? `Фаза "${el.label}"` : el.label}
                    </label>
                  </div>
                  <div className={styles.progress_container}>
                    <progress
                      id="file"
                      max={props.data?.legend?.maxValue}
                      value={el.value}
                      className={`${styles.progress_bar} ${props.data?.value ? getBurnoutColor(el.value) : getPhasesColor(el.value)}`}
                    >
                      {el.value}
                    </progress>
                  </div>

                  <div className={styles.progress_value}>{el.value}</div>
                </div>
              );
            })}
          </div>
          {props.data?.value ? (
            <div className={styles.sidebar}>
              <div className={`${styles.total_points} total_points_${getBurnoutColor(props.data.value)}`}>
                <p className={styles.text}>Уровень выгорания</p>
                <div className={styles.value}>{props.data.value}</div>
              </div>
              <div className={styles.legend}>
                {props.data.legend.ranges.map((el, i) => (
                  <div className={styles.legend_item} key={el.label}>
                    <div className={styles.color_block} style={{ backgroundColor: legendColors[i] }}></div>
                    <div className={styles.legend_text}>{`${el.label} (${el.start} - ${el.end})`}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={styles.footer_legend}>
              {props.data?.legend.ranges.map((el, i) => (
                <div className={styles.legend_item} key={el.label} style={!isMenuSmall ? { maxWidth: '180px' } : {}}>
                  <div className={styles.color_block} style={{ backgroundColor: legendColors[i] }}></div>
                  <div className={styles.legend_text}>{`${el.label.replace('симптом', '')} (${el.start} - ${el.end})`}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default ProgressChart;
