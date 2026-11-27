import styles from './CheckScores.module.css';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import { useState, useEffect } from 'react';
import { ProfileInfo } from '@/types';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import TableRow from './TableRow';
import HistoryRow from './HistoryRow';
import { SuccessPage, ErrorPage, LoadingPage } from '@/components';
import { assessorTypes } from '@/constants';
import { indicators } from '@/data/indicators.data';
import { getEmpInfo } from '@/utils';
import { fetchSkillsByEmpId, fetchSkillHistory, deactivateAssessment, activateAssessment } from '@/requests';
import { useAppSelector } from '@/hooks';

type Skill = {
  skillId: string;
  skillName: string;
  value: any;
  date: string;
};

export type Values = {
  assessmentId: string;
  skillId: string;
  skillName: string;
  value: any;
  date: string;
  toolId: string;
  toolName: string;
  assessorType: string;
  shown: boolean;
  changed: boolean;
};

type Props = {
  setStep: (arg: number) => void;
};

const CheckScores = (props: Props) => {
  const [empInfo, setEmpInfo] = useState<ProfileInfo>();
  const [skillsData, setSkillsData] = useState<Skill[]>([]);
  const [page, setPage] = useState('default');
  const [skillHistory, setSkillHistory] = useState<Values[]>([]);
  const [saveDisabled, setSaveDisabled] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const { type, section, block, action, empId, skillId } = useParams();
  const { token } = useAppSelector((state) => state.government);

  // const fetchSkillHistory = (emp_Id: string, skill_id: string) => {
  //   return apiService.request({ name: 'getSkillHistory', pathParams: { skill_id: skill_id, emp_Id: emp_Id } }).then((resp: any) => resp.data);
  // };

  // const deactivateAssessment = (assessment_id: string, evaluated_id: string) => {
  //   return apiService.request({ name: 'deactivateAssessment', pathParams: { assessment_id: assessment_id, evaluated_id: evaluated_id } });
  // };

  // const activateAssessment = (assessment_id: string, evaluated_id: string) => {
  //   return apiService.request({ name: 'activateAssessment', pathParams: { assessment_id: assessment_id, evaluated_id: evaluated_id } }).then((resp: any) => resp.data);
  // };

  const patchAssessmentInfo = async () => {
    if (!skillHistory.length || !empId || !token) return;
    setPage('loading');
    const inActive = skillHistory.filter((el) => el.changed).filter((el) => !el.shown);
    const requestsInactive: Promise<any>[] = [];
    inActive.forEach((el) => {
      requestsInactive.push(deactivateAssessment(el.assessmentId, empId, token));
    });

    const results: number[] = [];
    await Promise.all(requestsInactive).then((result) => result.map((el) => results.push(el.status)));

    const active = skillHistory.filter((el) => el.changed).filter((el) => el.shown);

    const requestsActive: Promise<any>[] = [];

    active.forEach((el) => {
      requestsActive.push(activateAssessment(el.assessmentId, empId, token));
    });
    await Promise.all(requestsActive).then((result) => result.map((el) => results.push(el.status)));

    const error = results.find((el) => el !== 200);
    if (error) setPage('error');
    else setPage('success');
  };

  const getSkills = async () => {
    if (!empId || !token) return;
    const results = await fetchSkillsByEmpId(empId, token);
    if (!results.length) return;
    const formattedResult = results[0].skills.map((el: any) => {
      return {
        skillId: el.skill_id,
        skillName: el.title,
        value: el.assessment?.organization?.value || el.assessment?.person?.value || '',
        date: el.assessment_date
      };
    });
    setSkillsData(formattedResult);
  };

  const getSkillHistory = async (skill_id: string, skill_name: string) => {
    if (!empId || !token) return;
    const skillInfo = await fetchSkillHistory(empId, skill_id, token);
    const formattedResult = skillInfo.map((el: any) => {
      return {
        assessmentId: el.assessment_id,
        skillId: skill_id,
        skillName: skill_name,
        value: el.value,
        date: el.additional_info.date,
        toolId: el.tool_id,
        toolName: 'КУПНО',
        assessorType: assessorTypes.find((item) => item.eng === el.assessor_type)?.ru,
        shown: el.status === 'active' ? true : false,
        changed: false
      };
    });
    setSkillHistory(formattedResult);
    setPage('skillHistory');
  };

  useEffect(() => {
    if (!empId) {
      navigate(`/w/search/${section}/${block}/${action}/`);
    } else {
      getEmpInfo(empId, setEmpInfo);
      getSkills();
    }
  }, []);

  useEffect(() => {
    if (!skillId) return;
    if (window.location.pathname.includes(skillId)) {
      const skillName = skillsData.find((el) => el.skillId === skillId)?.skillName;
      const skillNameMap = indicators.find((el) => el.indicator_id === skillId)?.title;
      const name = skillName || skillNameMap;
      if (name) {
        getSkillHistory(skillId, name);
      }
    }
  }, [skillsData]);

  useEffect(() => {
    if (!empId) return;
    if (!skillHistory.length || page === 'default') {
      setSkillHistory([]);
      props.setStep(2);
      window.history.replaceState({}, '', `/w/${type}/${section}/${block}/${action}/${empId}`);
    } else if (page === 'skillHistory') {
      props.setStep(3);
      window.history.replaceState({}, '', `/w/${type}/${section}/${block}/${action}${empId}/${skillHistory[0].skillId}`);
    } else {
      props.setStep(4);
      window.history.replaceState({}, '', `/w/${type}/${section}/${block}/${action}${empId}`);
    }

    if (page === 'default') {
      getSkills();
    }
  }, [page]);

  const checkDisabled = () => {
    const changedItem = skillHistory.find((el) => el.changed);
    if (changedItem === undefined) return true;
    else return false;
  };

  useEffect(() => {
    if (page === 'default') setSaveDisabled(false);
    else setSaveDisabled(checkDisabled());
  }, [skillHistory]);

  return (
    <div className={styles.container}>
      {page === 'loading' ? (
        <LoadingPage />
      ) : empInfo && (page === 'default' || page === 'skillHistory') ? (
        <main>
          <p>Сотрудник</p>
          <EmpCard empInfo={empInfo} />
          {page === 'default' ? (
            <ul className={styles.table_headings}>
              <li className={styles.heading}>Компетенция</li>
              <li className={styles.heading}>Последнее значение</li>
              <li className={styles.heading}>Дата внесения</li>
              <li className={styles.heading_hidden}></li>
            </ul>
          ) : (
            <ul className={styles.table_headings}>
              <li className={styles.hist_heading}>Компетенция</li>
              <li className={styles.hist_heading}>Значение</li>
              <li className={styles.hist_heading}>Дата внесения</li>
              <li className={styles.hist_heading}>Тип оценщика</li>
              <li className={styles.hist_heading}>Инструмент оценки</li>
              <li className={styles.hist_heading}>Отображать в кабинете</li>
            </ul>
          )}

          <ul className={styles.table}>
            {page === 'default'
              ? skillsData.map((el) => {
                  return <TableRow key={el.skillId} skillName={el.skillName} skillId={el.skillId} value={el.value} date={el.date} onClick={getSkillHistory} />;
                })
              : skillHistory.map((el, index) => {
                  return <HistoryRow key={index} skillHistory={skillHistory} onClick={setSkillHistory} values={el} />;
                })}
          </ul>
          <div className={styles.btns_container}>
            <button
              className={styles.back_btn}
              onClick={() => (page === 'default' ? navigate(location?.state?.prevUrl ? location?.state?.prevUrl : `/w/search/employee/${empId}`) : setPage('default'))}
            >
              Назад
            </button>
            <button className={styles.save_btn} onClick={() => (page === 'default' ? navigate('/w/search/employee') : patchAssessmentInfo())} disabled={saveDisabled}>
              {page === 'default' ? 'На главную' : 'Сохранить'}
            </button>
          </div>
        </main>
      ) : page === 'success' ? (
        <SuccessPage
          additionalBtnText="Вернуться к оценкам сотрудника"
          onClickAdditional={() => {
            setPage('default');
          }}
        />
      ) : page === 'error' ? (
        <ErrorPage setPage={setPage} />
      ) : (
        <LoadingPage />
      )}
    </div>
  );
};

export default CheckScores;
