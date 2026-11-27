import styles from './CheckScores.module.css';
import { Values } from './CheckScores';
import SwitchComp from '@/components/Switch/Switch';

type Props = {
  skillHistory: Values[];
  onClick: (arg: Values[]) => void;
  values: Values;
};

const HistoryRow = (props: Props) => {
  const values = props.values;
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    let month = (1 + date.getMonth()).toString();
    month = month.length > 1 ? month : '0' + month;
    let day = date.getDate().toString();
    day = day.length > 1 ? day : '0' + day;
    return day + '.' + month + '.' + year;
  };

  const toggleRow = (value: boolean) => {
    const newData = [...props.skillHistory];
    const match = newData.find((el) => el.assessmentId === values.assessmentId);
    const matchIndex = newData.findIndex((el) => el.assessmentId === values.assessmentId);

    if (!match) return;
    match.shown = value;
    match.changed = true;

    newData[matchIndex] = match;
    props.onClick(newData);
  };

  return (
    <li className={!values.shown ? `${styles.row} ${styles.row_not_shown}` : `${styles.row}`}>
      <div className={styles.history_skill_name}>{values.skillName}</div>
      <div className={styles.history_skill_value}>{values.value}</div>
      <div className={styles.history_skill_date}>{formatDate(new Date(values.date))}</div>
      <div className={styles.history_skill_assessor_type}>{values.assessorType}</div>
      <div className={styles.history_skill_tool}>{values.toolName}</div>
      <div className={styles.history_skill_btn}>
        <SwitchComp currentValue={values.shown} onClick={toggleRow} />
      </div>
      {/* <button className={styles.history_skill_btn} onClick={() => toggleRow(!values.shown)}></button> */}
    </li>
  );
};

export default HistoryRow;
