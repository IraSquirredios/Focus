import type { Aggregate, IIndicatorItem, IWidget, IWidgetComposedDataTab } from '@/types';
import { getAscOrDescSorting } from '@/utils';
import { cloneDeep } from '@/utils/cloneDeep';

function getSimpleWidgetData(widget: IWidget, data: any, indicators: IIndicatorItem[], aggregate?: Aggregate): IWidget {
  const result = Object.assign({}, widget);
  const assessments = widget.meta?.assessments;
  if (!assessments) return result;

  assessments.forEach((id, i) => {
    if (!Array.isArray(result.data)) return;
    const indicatorInfo = indicators.find((ind) => ind.indicator_id === id)?.indicator_info;
    const unit = indicatorInfo?.unit;

    if (aggregate) {
      const assessment = aggregate[id];
      if (!assessment) return;
      result.data[i].value = `${assessment[result.multipleChoiceAggregate || 'sum']}${unit ?? ''}`;
    } else {
      const assessment = data && data[id];
      if (!assessment) return;
      result.data[i].value = `${assessment.value}${unit ?? ''}`;
    }
  });
  return result;
}

function getChartBarWidgetData(widget: IWidget, data: any, indicators: IIndicatorItem[], aggregate?: Aggregate): IWidget {
  const result: any = Object.assign({}, widget);
  const assessments = widget.meta?.assessments;
  if (!assessments) return result;

  const chartData = result.data?.main?.datasets && [...result.data?.main?.datasets];

  assessments.forEach((id, i) => {
    const indicatorInfo = indicators.find((ind) => ind.indicator_id === id)?.indicator_info;
    const shortName = indicatorInfo?.short_name;
    if (shortName) result.data.main.labels[i] = shortName;

    const chartData = result.data?.main?.datasets && [...result.data?.main?.datasets];
    if (chartData === undefined || !Array.isArray(chartData)) return;

    if (aggregate) {
      const assessment = aggregate[id];
      if (!assessment) return;
      // @ts-ignore
      chartData[0].data[i] = assessment[result.multipleChoiceAggregate || 'sum'] || 0;
    } else {
      const assessment = data && data[id];
      if (!assessment) return;
      chartData[0].data[i] = assessment.value || 0;
    }
  });

  if (widget.sort) {
    const preSortedData = result.data.main?.datasets[0].data;
    const labels = result.data.main?.labels;
    const sortedDataDesc: [] = chartData[0].data.toSorted((a: number, b: number) => b - a);
    const sortedDataAsc: [] = chartData[0].data.toSorted((a: number, b: number) => a - b);
    const sorted = getAscOrDescSorting(preSortedData, labels, sortedDataAsc, sortedDataDesc, widget.sort);
    result.data.main.labels = sorted.labels;
    chartData[0].data.sort(sorted.sorting);
  }
  if (result.data?.sidebarWidget) {
    result.data.sidebarWidget = getWidget(result.data.sidebarWidget, data, indicators, null, aggregate);
  }
  return result;
}

function getChartRadarWidgetData(widget: IWidget, data: any, indicators: IIndicatorItem[], dataGovernment: any, aggregate?: Aggregate): IWidget {
  const result: any = Object.assign({}, widget);
  const assessments = widget.meta?.assessments;
  if (!assessments) return result;

  assessments.forEach((id, i) => {
    const chartData = result.data?.main?.datasets && [...result.data?.main?.datasets];
    if (chartData === undefined || !Array.isArray(chartData)) return;

    const indicatorInfo = indicators.find((ind) => ind.indicator_id === id)?.indicator_info;
    const shortName = indicatorInfo?.short_name;
    const hasAdditionalLine = chartData.length > 1;
    if (shortName) result.data.main.labels[i] = shortName;

    if (aggregate) {
      const assessment = aggregate[id];
      if (!assessment) return;
      // @ts-ignore
      chartData[0].data[i] = assessment[result.multipleChoiceAggregate || 'sum'];
    } else {
      const assessment = data && data[id];
      const additionalAssesment = hasAdditionalLine && !!dataGovernment && id in dataGovernment ? dataGovernment[id] : null;
      if (!assessment) return;

      chartData[0].data[i] = assessment.value || 0;
      if (additionalAssesment) {
        chartData[1].data[i] = additionalAssesment.value || 0;
      }
    }
  });

  if (result.data?.sidebarWidget) {
    result.data.sidebarWidget = getWidget(result.data.sidebarWidget, data, indicators, dataGovernment, aggregate);
  }

  return result;
}

function getComposedWidgetData(widget: IWidget, data: any, indicators: IIndicatorItem[], aggregate?: Aggregate): IWidget {
  const result: any = Object.assign({}, widget);
  const tabs = result.data?.tabs || [];

  if (result.data?.sidebarWidget) {
    result.data.sidebarWidget = getWidget(result.data.sidebarWidget, data, indicators, null, aggregate);
  }

  tabs.forEach((tab: IWidgetComposedDataTab) => {
    tab.widget = getWidget(tab.widget, data, indicators, null, aggregate);
  });
  return result;
}

function getWidget(widget: IWidget, data: any, indicators: IIndicatorItem[], dataGovernment?: any, aggregate?: Aggregate): IWidget {
  if (!widget) return widget;

  const type = widget.type;
  if (type === 'simple') {
    return getSimpleWidgetData(widget, data, indicators, aggregate);
  } else if (type === 'chart.bar' || type === 'chart.horizontal_bar') {
    return getChartBarWidgetData(widget, data, indicators, aggregate);
  } else if (type === 'chart.radar' || type === 'chart.pie') {
    return getChartRadarWidgetData(widget, data, indicators, dataGovernment, aggregate);
  } else if (type === 'composed') {
    return getComposedWidgetData(widget, data, indicators, aggregate);
  } else {
    return widget;
  }
}

export const formatWidgetCommon = (widgets: IWidget[], data: any, indicators?: IIndicatorItem[], dataGovernment?: any, aggregate?: Aggregate): IWidget[] => {
  const w = cloneDeep(widgets);
  const d = cloneDeep(data);
  const i = cloneDeep(indicators);
  const dg = cloneDeep(dataGovernment);
  const a = cloneDeep(aggregate);

  if (!w?.length) return [];

  return w.map((widget: IWidget) => getWidget(widget, d, i || [], dg, a));
};
