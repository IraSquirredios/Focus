import { useState } from 'react';
import { useAppSelector } from '@/hooks';
import { cloneDeep } from '@/utils/cloneDeep';
import type { IWidget } from '@/types';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { Indicators } from '@/components';
import DynamicCharts from './DynamicCharts/DynamicCharts';
import styles from './Stats.module.css';

const indicators = [
  {
    name: 'Компетентность',
    value: 'threeSixty',
    description: 'Уровень соответствия должности по компетенциям'
  },
  {
    name: 'Оценка по компетенциям',
    value: 'skills',
    description: ''
  },
  {
    name: 'Динамика навыков',
    value: 'dynamic',
    description: ''
  }
];

type Props = {
  compareBtnItems: {
    display: boolean;
    label: string;
    onClick: () => void;
    disabled: boolean;
  }[];
  reportAvialable: boolean;
  isVisible?: boolean;
};

const Stats = (props: Props) => {
  const { widgets360, widgetsSkills, employee, widgets360V2, widgetsSkillsV2, dynamicSkillHistory } = useAppSelector(
    (state) => state.employee
  );
  const [indicator, setIndicator] = useState(indicators[0].value);

  const getChartSkills = () => {
    const category = employee?.profile_data?.project_info?.category;
    const isBoss = category === 'Руководитель';
    const currentWidgets: IWidget[] = isBoss ? widgetsSkillsV2 : widgetsSkills;

    return currentWidgets.map((item, i) => {
      const widget = cloneDeep(item);
      if (widget?.id === 'roles' && Array.isArray(widget.data)) {
        widget.data[0].value = category || '-';
      }
      return (
        <WidgetCreator
          {...widget}
          key={i}
        />
      );
    });
  };

  const getChart360 = () => {
    const category = employee?.profile_data?.project_info?.category;
    const isBoss = category === 'Руководитель';
    const currentWidgets: IWidget[] = isBoss ? widgets360V2 : widgets360;

    return currentWidgets.map((item, i) => {
      const widget = cloneDeep(item);
      if (widget?.id === 'roles' && Array.isArray(widget.data)) {
        widget.data[0].value = category || '-';
      }

      return (
        <WidgetCreator
          {...widget}
          key={i}
        />
      );
    });
  };

  const calculateHeight = () => {
    if (indicator === 'dynamic' && dynamicSkillHistory.length === 0) return 'calc(100vh - 215px)';
    if (widgets360.length === 0 || widgetsSkills.length === 0) return 'calc(100vh - 200px)';
    else return '';
  };

  return (
    employee && (
      <article
        className={`${styles.container} ${props.isVisible ? '' : '_hidden'} employee_page_stats`}
        style={{ height: calculateHeight() }}
      >
        <div className={styles.content}>
          <div className={`${styles.charts} ${indicator === 'skills' ? '' : '_hidden'} employee_page_stats_widgets `}>
            {getChartSkills()}
          </div>
          <div
            className={`${styles.charts} ${indicator === 'threeSixty' ? '' : '_hidden'} employee_page_stats_widgets `}
          >
            {getChart360()}
          </div>
          <div
            className={`${styles.dynamic_chart} ${indicator === 'dynamic' ? '' : '_hidden'} employee_page_stats_widgets `}
          >
            <DynamicCharts />
          </div>
          <div className={styles.indicators_container}>
            <Indicators
              indicators={indicators}
              indicator={indicator}
              setIndicator={setIndicator}
              marginTop="0"
            />
          </div>
        </div>
      </article>
    )
  );
};

export default Stats;
