import { colors } from '@/constants';
import { skills } from '@/data/skills.data';
import type { IWidget, IWidgetComposedDataTab, IAssessments } from '@/types';
// import { getRandomColor } from '@/utils';
import { cloneDeep } from '@/utils/cloneDeep';

function getSimpleWidgetData(widget: IWidget, data: IAssessments[]): IWidget {
  const result = Object.assign({}, widget);
  const assessments = widget.meta?.assessments;
  if (!assessments) return result;
  assessments.forEach((id, i) => {
    const assessment = data.find((d) => d.skill_id === id);
    let unit;
    if (id === '15cc83fe-0da5-4daa-b28b-67f84c5a4f10') {
      unit = '%';
    }

    if (!assessment) return;
    const value = assessment.assessment.organization.value;
    if (!Array.isArray(result.data)) return;
    result.data[i].value = `${value}${unit ?? ''}`;
    // result.data[i].value = value;
  });
  return result;
}

function getChartBarWidgetData(widget: IWidget, data: IAssessments[]): IWidget {
  const result: any = Object.assign({}, widget);
  const assessments = widget.meta?.assessments;
  if (!assessments) return result;

  assessments.forEach((id, i) => {
    const assessment = data.find((d) => d.skill_id === id);
    if (!assessment) return;

    const value: string = assessment.assessment.organization.value;
    const chartData = result.data?.main?.datasets;
    if (chartData === undefined || !Array.isArray(chartData)) return;

    // const v = value ? value.replace(',', '.') : 0;
    chartData[0].data[i] = value || 0;
  });

  if (result.data?.sidebarWidget) {
    result.data.sidebarWidget = getWidget(result.data.sidebarWidget, data);
  }
  return result;
}

function getChartRadarWidgetData(widget: IWidget, data: any[]): IWidget {
  const result: any = Object.assign({}, widget);

  if (!result.data.main.labels.length) {
    const datasets = result.data?.main?.datasets;
    if (!data[0].length) return result;

    const assessments = data[0].map((el: any) => el.skill_id);
    result.data.main.labels = [
      ...data[0].map((el: any) => {
        const array = el.title.split(' ');
        if (array.length === 1) return el.title;
        else return array;
      })
    ];
    result.meta.assessments = [...assessments];

    data.forEach((el, i) => {
      const dataset = {
        label: el[0].assessment_date,
        data: el.map((item: any) => item.value),
        borderColor: colors[i],
        borderWidth: 3,
        fill: false
      };
      datasets[i] = dataset;
    });
    return result;
  }

  const assessments = widget.meta?.assessments;
  if (!assessments) return result;

  assessments.forEach((id, i) => {
    const assessment = data.find((d) => d.skill_id === id);
    // if (!assessment) return;

    const value: string = assessment?.assessment.organization.value;
    const chartData = result.data?.main?.datasets;
    if (chartData === undefined || !Array.isArray(chartData)) return;
    const additionalAssesmentId = widget.meta?.assessments_additional;
    if (additionalAssesmentId) {
      const addId = additionalAssesmentId[0];
      const additionalAssesment = data.find((el) => el.skill_id === addId)?.assessment?.organization?.value;
      chartData[1].data[i] = additionalAssesment || 0;
    }

    // const v = value ? value.replace(',', '.') : 0;
    chartData[0].data[i] = value || 0;
  });

  if (result.data?.sidebarWidget) {
    result.data.sidebarWidget = getWidget(result.data.sidebarWidget, data);
  }
  return result;
}

function getComposedWidgetData(widget: IWidget, data: IAssessments[]): IWidget {
  const result: any = Object.assign({}, widget);
  const tabs = result.data?.tabs || [];

  if (result.data?.sidebarWidget) {
    result.data.sidebarWidget = getWidget(result.data.sidebarWidget, data);
  }

  tabs.forEach((tab: IWidgetComposedDataTab) => {
    tab.widget = getWidget(tab.widget, data);
  });

  return result;
}

function getLineChartData(widget: IWidget, data: any[]): IWidget {
  const result: IWidget = Object.assign({}, widget);
  // @ts-ignore
  const datasets = result.data?.main?.datasets;

  const uniqueIds = [
    ...new Set(
      data
        .map((el) => {
          return el.map((item: any) => item.skill_id);
        })
        .flat()
    )
  ];

  const allAssessments = data.flat();
  // @ts-ignore
  result.meta.assessments = [...uniqueIds];

  uniqueIds.forEach((skillId, i) => {
    const assessments = allAssessments.filter((el) => el.skill_id === skillId);

    datasets.push({
      label: '',
      data: [],
      fill: false,
      borderColor: '',
      tension: 0.1,
      pointRadius: 5
    });
    assessments.forEach((item: any, index: number) => {
      const skillInfo = skills.find((el) => el.id === item.skill_id);
      const value: string = item.value;
      const label = item.title;
      datasets[i].data[index] = { x: item.assessment_date || '', y: value || 0 };
      datasets[i].label = label || '';
      datasets[i].borderColor = skillInfo?.color;
      datasets[i].pointBackgroundColor = skillInfo?.color;
    });
  });

  return result;
}

function getWidget(widget: IWidget, data: IAssessments[]): IWidget {
  if (!widget) return widget;
  const type = widget.type;
  if (type === 'simple') {
    return getSimpleWidgetData(widget, data);
  } else if (type === 'chart.bar' || type === 'chart.horizontal_bar') {
    return getChartBarWidgetData(widget, data);
  } else if (type === 'chart.radar' || type === 'chart.pie') {
    return getChartRadarWidgetData(widget, data);
  } else if (type === 'composed') {
    return getComposedWidgetData(widget, data);
  } else if (type === 'chart.line') {
    return getLineChartData(widget, data);
  } else {
    return widget;
  }
}

export const formatWidgetSkills = (widgets: IWidget[], data: IAssessments[]): IWidget[] => {
  const w = cloneDeep(widgets);
  const d = cloneDeep(data);
  if (!w?.length) return [];

  return w.map((widget: IWidget) => getWidget(widget, d));
};
