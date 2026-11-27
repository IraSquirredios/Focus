import { WidgetChartBar } from '@/components/widgets/WidgetChartBar/WidgetChartBar';
import { WidgetChartDoughnut } from '@/components/widgets/WidgetChartDoughnut/WidgetChartDoughnut';
import { WidgetChartRadar } from '@/components/widgets/WidgetChartRadar/WidgetChartRadar';
import { WidgetComposed } from '@/components/widgets/WidgetComposed/WidgetComposed';
import { WidgetLink } from '@/components/widgets/WidgetLink/WidgetLink';
import { WidgetSimple } from '@/components/widgets/WidgetSimple/WidgetSimple';
import type { IWidget, IWidgetType } from '@/types';
import { FC, useEffect, useState } from 'react';
import { WidgetChartPie } from '../WidgetPieChart/WidgetPieChart';
import * as React from 'react';
import { WidgetLineChart } from '../WidgetLineChart/WidgetLineChart';
import { getAscOrDescSorting } from '@/utils';

const components: Record<IWidgetType, FC<IWidget>> = {
  simple: WidgetSimple,
  'chart.radar': WidgetChartRadar,
  'chart.bar': WidgetChartBar,
  'chart.horizontal_bar': WidgetChartBar,
  'chart.doughnut': WidgetChartDoughnut,
  'chart.pie': WidgetChartPie,
  'chart.line': WidgetLineChart,
  link: WidgetLink,
  composed: WidgetComposed
};

// export const WidgetCreator = (props: IWidget) => {
export const WidgetCreator = React.forwardRef((props: IWidget, ref) => {
  // const [loaded, setLoaded] = useState(false);
  const [widgetProps, setWidgetProps] = useState(props);
  const [loading, setLoaded] = useState(false);
  const type = props.type;
  const WidgetComponent = components[type];
  if (!WidgetComponent) return null;

  useEffect(() => {
    const getFilterData = async () => {
      setLoaded(true);
      try {
        const filteredProps = props.preFilterData ? await props.preFilterData({ ...props }) : props;

        if (filteredProps.sort) {
          // @ts-ignore
          const preSortedData = filteredProps.data.main?.datasets[0].data;
          // @ts-ignore
          const labels = filteredProps.data.main?.labels;
          // @ts-ignore
          const sortedDataDesc: [] = filteredProps.data.main?.datasets[0].data.toSorted((a: number, b: number) => b - a);
          // @ts-ignore
          const sortedDataAsc: [] = filteredProps.data.main?.datasets[0].data.toSorted((a: number, b: number) => a - b);
          const sorted = getAscOrDescSorting(preSortedData, labels, sortedDataAsc, sortedDataDesc, filteredProps.sort);
          // @ts-ignore
          filteredProps.data.main.labels = sorted.labels;
          // @ts-ignore
          filteredProps.data.main?.datasets[0].data.sort(sorted.sorting);
        }
        setWidgetProps(filteredProps);
      } catch (error) {
        console.log('widget preFilterData error: ' + error);
      }
      setLoaded(false);
    };

    getFilterData();
  }, [props]);

  // @ts-ignore
  return <WidgetComponent ref={ref} {...props} className={loading ? 'loading' : ''} {...widgetProps} />;
});
