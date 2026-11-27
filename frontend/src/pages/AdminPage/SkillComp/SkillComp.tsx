import { useEffect, useState } from 'react';
import styles from './SkillComp.module.css';
import { Select } from '@/components';
import { Skill } from '@/pages/Search/Search';
import { SkillData } from '../SkillChange/SkillChange';

const skills = [
  {
    value: '15cc83fe-0da5-4daa-b28b-67f84c5a4f10',
    // value: 'threeSixty',
    label: 'Компетентность'
  },
  {
    value: 'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
    // value: 'responsibilityEffectiveness',
    label: 'Нацеленность на результат'
  },
  {
    value: '6603685d-8ab7-449e-a2c1-6381cf061968',
    // value: 'focusOnNeeds',
    label: 'Социальная ответственность'
  },
  {
    value: '1a57e0b5-406a-4d95-8198-1bd663c084e2',
    // value: 'strategyThinking',
    label: 'Стратегическое мышление'
  },
  {
    value: '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
    // value: 'communicationInfluence',
    label: 'Коммуникация и влияние'
  },
  {
    value: '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
    // value: 'teamWork',
    label: 'Работа в команде'
  },
  {
    value: 'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
    // value: 'readyForChanges',
    label: 'Внедрение изменений'
  },
  {
    value: '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
    // value: 'talentManagement',
    label: 'Руководящие навыки'
  },
  {
    value: 'b316afd3-d467-4b68-9017-506ab5cadc1a',
    // value: 'leading',
    label: 'Вдохновляющее лидерство'
  }
];

const toolOptions = [
  {
    value: '53a36789-66bd-4628-9eb5-f6c6d79e270c',
    //  value: 'tool',
    label: 'Оценка КУПНО'
  }
];

type Props = {
  skillIndex: number;
  skillData: SkillData[];
  setSkillData: (arg: SkillData[]) => void;
  skillInfo: SkillData;
};

const SkillComp = (props: Props) => {
  const [selectedSkill, setSelectedSkill] = useState<Skill>({ state: 1, value: '', data: [0, 100], op: '' });
  const [selectedTool, setSelectedTool] = useState<Skill>({ state: 1, value: '', data: [0, 100], op: '' });
  const [level, setLevel] = useState('');
  const [date, setDate] = useState('');

  const handleDeleteSkill = () => {
    const newData = [...props.skillData];
    newData[props.skillIndex].shown = false;

    props.setSkillData(newData);
  };

  useEffect(() => {
    if (!selectedSkill.value) return;
    const newSkillInfo = structuredClone(props.skillInfo);
    newSkillInfo.skill_id = selectedSkill.value;
    const newSkillData = [...props.skillData];
    newSkillData[props.skillIndex] = newSkillInfo;
    props.setSkillData(newSkillData);
  }, [selectedSkill]);

  useEffect(() => {
    if (!selectedTool.value) return;
    const newSkillInfo = structuredClone(props.skillInfo);
    newSkillInfo.tool_id = selectedTool.value;
    const newSkillData = [...props.skillData];
    newSkillData[props.skillIndex] = newSkillInfo;
    props.setSkillData(newSkillData);
  }, [selectedTool]);

  useEffect(() => {
    if (!level) return;
    const newSkillInfo = structuredClone(props.skillInfo);
    newSkillInfo.value = level;
    const newSkillData = [...props.skillData];
    newSkillData[props.skillIndex] = newSkillInfo;
    props.setSkillData(newSkillData);
  }, [level]);

  useEffect(() => {
    if (!date) return;
    const newSkillInfo = structuredClone(props.skillInfo);
    newSkillInfo.date = date;
    const newSkillData = [...props.skillData];
    newSkillData[props.skillIndex] = newSkillInfo;
    props.setSkillData(newSkillData);
  }, [date]);

  return (
    <div className={styles.container} style={props.skillIndex === 0 ? { paddingRight: '32px' } : !props.skillInfo.shown ? { display: 'none' } : {}}>
      <label htmlFor="" className={styles.input_container}>
        <div className={styles.heading}>
          {`Компетенция ${props.skillData.filter((el) => el.shown).indexOf(props.skillInfo) + 1}`} <span className={styles.red}>*</span>
        </div>
        {/* @ts-ignore */}
        <Select selected={selectedSkill} setSelected={setSelectedSkill} options={skills.sort((a, b) => a.label.localeCompare(b.label))} />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <div className={styles.heading}>
          Инструмент оценки <span className={styles.red}>*</span>
        </div>
        {/* @ts-ignore */}
        <Select selected={selectedTool} setSelected={setSelectedTool} options={toolOptions} disabled={!selectedSkill.value ? true : false} />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <div className={styles.heading}>
          Уровень <span className={styles.red}>*</span>
        </div>
        <input type="text" className={styles.input_text} placeholder="Введите число или текст" onChange={(e) => setLevel(e.target.value)} disabled={!selectedSkill.value ? true : false} />
      </label>
      <label htmlFor="" className={styles.input_container}>
        <div className={styles.heading}>
          Дата проведения оценки <span className={styles.red}>*</span>
        </div>
        <input type="date" className={styles.input_date} onChange={(e) => setDate(e.target.value)} disabled={!selectedSkill.value ? true : false} />
      </label>
      <button className={styles.btn} onClick={handleDeleteSkill} style={props.skillIndex === 0 ? { display: 'none' } : { backgroundImage: 'url(/imgs/components/bin.svg)' }}></button>
    </div>
  );
};

export default SkillComp;
