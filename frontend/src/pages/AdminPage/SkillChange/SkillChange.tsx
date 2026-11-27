import styles from './SkillChange.module.css';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ProfileInfo } from '@/types';
import SkillComp from '../SkillComp/SkillComp';
import { SuccessPage, ErrorPage, LoadingPage } from '@/components';
import { getEmpInfo } from '@/utils';
import { postAssessments } from '@/requests';
import { useAppSelector } from '@/hooks';

export type SkillData = {
  value: any;
  tool_id: string;
  skill_id: string;
  date: string;
  shown: boolean;
};

type Props = {
  setStep: (arg: number) => void;
};

const SkillChange = (props: Props) => {
  const [skillData, setSkillData] = useState<SkillData[]>([{ value: '', tool_id: '', skill_id: '', date: '', shown: true }]);
  const { token } = useAppSelector((state) => state.government);
  const [empInfo, setEmpInfo] = useState<ProfileInfo>();
  const [isDisabled, setIsDisabled] = useState(false);
  const [page, setPage] = useState('loading');
  const [addBtnHover, setAddBtnHover] = useState(false);
  const { section, block, action, empId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!empId) {
      navigate(`/w/search/${section}/${block}/${action}/`);
      return;
    }
    getEmpInfo(empId, setEmpInfo);
    setPage('default');
  }, []);

  const handleAddSkill = () => {
    setSkillData([...skillData, { value: '', tool_id: '', skill_id: '', date: '', shown: true }]);
  };

  const checkDisabled = () => {
    const emptyData = skillData.filter((el) => el.shown).findIndex((el) => !el.skill_id || !el.tool_id || !el.value);
    if (emptyData > -1) return true;
    else return false;
  };

  useEffect(() => {
    setIsDisabled(checkDisabled());
  }, [skillData]);

  useEffect(() => {
    if (page === 'default' || page === 'loading') props.setStep(2);
    else props.setStep(3);
  }, [page]);

  const handleSendInfo = async () => {
    if (!token) return;
    setPage('loading');
    const data = skillData
      .filter((el) => el.shown)
      .map((el) => {
        return {
          assessment_type: 'person',
          evaluated_id: empId,
          assessment_date: el.date || new Date().toISOString().slice(0, 10),
          assessor_id: '0e7dd8e9-f950-40e2-b9fd-27baf4d12faf',
          assessor_type: 'organization',
          value: Number(el.value.replace(',', '.')) ? Number(el.value.replace(',', '.')) : el.value,
          tool_id: el.tool_id,
          skill_id: el.skill_id
        };
      });

    const result = await postAssessments(data, token);

    if (result.status === 200) setPage('success');
    else setPage('error');
  };

  return (
    <div className={styles.container}>
      {page === 'default' && empInfo ? (
        <main>
          <p>Сотрудник</p>
          <EmpCard empInfo={empInfo} />
          <h4 className={styles.subheading}>Компетенции</h4>
          {skillData.map((el, index) => (
            <SkillComp key={index} skillIndex={index} skillData={skillData} setSkillData={setSkillData} skillInfo={el} />
          ))}
          <button
            className={styles.add_btn}
            onClick={handleAddSkill}
            onMouseOver={() => setAddBtnHover(true)}
            onMouseLeave={() => setAddBtnHover(false)}
            style={addBtnHover ? { backgroundImage: 'url(/imgs/components/plus-white.svg)' } : { backgroundImage: 'url(/imgs/components/plus.svg)' }}
          ></button>
          <div className={styles.btns_container}>
            <button className={styles.back_btn} onClick={() => navigate(location?.state?.prevUrl ? location?.state?.prevUrl : `/w/search/employee/${empId}`)}>
              Назад
            </button>
            <button className={styles.save_btn} disabled={isDisabled} onClick={handleSendInfo}>
              Сохранить
            </button>
          </div>
        </main>
      ) : page === 'loading' ? (
        <LoadingPage />
      ) : page === 'success' ? (
        <SuccessPage />
      ) : page === 'error' ? (
        <ErrorPage setPage={setPage} />
      ) : (
        <LoadingPage />
      )}
    </div>
  );
};

export default SkillChange;
