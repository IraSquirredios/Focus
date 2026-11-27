import { Button } from '@/components/ElementWidgets/Elements';
import styles from './DynamicCharts.module.css';
import { LoadingPage } from '@/components';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { dynamicEmpSkillsChart, dynamicSkillsChartRadar } from '@/mocks/widgets';
import { fetchSkillsByEmpIdGateway } from '@/requests';
import { useParams } from 'react-router-dom';
import { formatWidgetSkills } from '@/composables/useWidgets';
import { setDynamicSkillHistory } from '@/store/slices/employee.store';
import { useEffect, useState } from 'react';
import { cloneDeep } from '@/utils/cloneDeep';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { IWidget } from '@/types';
import { skills } from '@/data/skills.data';
import MultiSelect2 from '@/components/Multiselect/Multiselect2';
import { fetchAssessmentsDatesByEmpsAndSkills } from '@/requests';
import '/src/assets/Widgets.css';

const DynamicCharts = () => {
  const [selectedSkills, setSelectedSkills] = useState<{ id: string; name: string }[]>([]);
  const [btnDisabled, setBtnDisabled] = useState(true);
  const [dateOptions, setDateOptions] = useState<{ id: string; name: string }[]>([]);
  const [selectedDates, setSelectedDates] = useState<{ id: string; name: string }[]>([]);
  const { dynamicSkillHistory } = useAppSelector((state) => state.employee);
  const { employeeId } = useParams();
  const [page, setPage] = useState('empty');
  const dispacth = useAppDispatch();
  const options = skills.filter((el) => el.color).map((item) => ({ id: item.id, name: item.name }));
  // const selectOptions = [{ id: 'all', name: 'Выбрать все компетенции' }, [...options]].flat();

  const getSkillHistory = async () => {
    if (!employeeId) return;
    setPage('loading');
    const chosenIds = selectedSkills.map((el) => el.id).join(',');
    const chosenDates = selectedDates.map((el) => el.id).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    const skillInfo = await fetchSkillsByEmpIdGateway(employeeId, chosenDates.join(','), chosenIds);
    if (skillInfo === 'error') {
      setPage('error');
      return;
    }
    const skillsArray = chosenDates.map((el) => {
      if (skillInfo[0].skills_history[el].length) {
        const arr = skillInfo[0].skills_history[el].map((item: any) => ({
          skill_id: item.skill_id,
          title: item.title,
          value: item.assessment.organization.value,
          assessment_date: el
        }));
        return arr;
      } else {
        const arr = selectedSkills.map((item) => ({
          skill_id: item.id,
          title: item.name,
          value: 0,
          assessment_date: el
        }));
        return arr;
      }
    });
    const allSkillsChosen = selectedSkills.length === options.length;

    let skills;

    if (allSkillsChosen) {
      skills = formatWidgetSkills(dynamicSkillsChartRadar, skillsArray);
    } else {
      skills = formatWidgetSkills(dynamicEmpSkillsChart, skillsArray);
    }

    dispacth(setDynamicSkillHistory(skills));
    setPage('chart');
  };

  const getChart = () => {
    if (!dynamicSkillHistory.length) return;
    let currentWidgets: IWidget[] = dynamicSkillHistory;
    return currentWidgets.map((item, i) => {
      const widget = cloneDeep(item);
      return <WidgetCreator {...widget} key={i} />;
    });
  };

  useEffect(() => {
    if (selectedSkills.length && selectedDates.length) setBtnDisabled(false);
    else setBtnDisabled(true);
  }, [selectedSkills, selectedDates]);

  const fetchDates = async () => {
    if (!employeeId) return;
    const skillsIds = options.map((el) => el.id).join(',');
    const result = await fetchAssessmentsDatesByEmpsAndSkills(employeeId, skillsIds);
    const formattedResult = result.map((el: string) => ({
      id: el.replace(/\./g, '-'),
      name: el
    }));
    setDateOptions(formattedResult);
  };

  useEffect(() => {
    fetchDates();
  }, []);

  return (
    <div className={`${styles.container} dynamic_chart_radar_container`}>
      <div className={styles.filters_container}>
        {/* <div className={styles.filters}><Filters selectOptions={options} onChange={setSelectedSkills} noTags title="Компетенции" btnMulti maxSelect={2} /></div> */}
        <MultiSelect2
          options={options}
          setSelected={setSelectedSkills}
          label="Компетенции"
          selectAllLabel="Выбрать все компетенции"
          placeholder="Выберите компетенции"
          selectedItemsLabel={['компетенция', 'компетенции', 'компетенций']}
          emptyMessage="Нет доступных компетенций"
        />
        <MultiSelect2
          options={dateOptions}
          setSelected={setSelectedDates}
          label="Даты исследований"
          selectAllLabel="Выбрать все даты исследований"
          placeholder="Выберите даты"
          selectedItemsLabel={['дата', 'даты', 'дат']}
          emptyMessage="Оценка не проводилась"
        />
        <Button label="Построить отчет" disabled={btnDisabled} height="48px" onClick={getSkillHistory} maxWidth="240px" />
      </div>
      <div className={styles.chart_container}>
        {page === 'empty' || page === 'error' ? (
          <div className={styles.empty_сhart_container}>
            <h3>Динамика навыков</h3>
            <div className={styles.empty_сhart}>{page === 'empty' ? 'Выберите компетенции и даты исследований' : 'Нет информации по выбранным компетенциям'}</div>
          </div>
        ) : page === 'loading' ? (
          <LoadingPage />
        ) : page === 'chart' && dynamicSkillHistory.length ? (
          getChart()
        ) : (
          <></>
          // getRadarChart()
        )}
      </div>
    </div>
  );
};

export default DynamicCharts;
