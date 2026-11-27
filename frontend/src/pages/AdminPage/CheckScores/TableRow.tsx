import styles from './CheckScores.module.css';
import { Tooltip } from '@heathmont/moon-core-tw';

type Props = {
  skillId: string;
  skillName: string;
  value: any;
  date: string;
  onClick: (arg: string, arg2: string) => void;
};

const TableRow = (props: Props) => {

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    let month = (1 + date.getMonth()).toString();
    month = month.length > 1 ? month : '0' + month;
    let day = date.getDate().toString();
    day = day.length > 1 ? day : '0' + day;
    return day + '.' + month + '.' + year;
  };

  return (
    <li className={styles.row}>
      <div className={styles.skill_name}>{props.skillName}</div>
      <div className={styles.skill_value}>{props.value}</div>
      <div className={styles.skill_date}>{formatDate(new Date(props.date))}</div>
      <Tooltip>
        <Tooltip.Trigger>
          <button
            className={styles.skill_btn}
            onClick={() => props.onClick(props.skillId, props.skillName)}
            style={{ backgroundImage: 'url(/imgs/components/arrow-right.svg)' }}
          ></button>
        </Tooltip.Trigger>
        <Tooltip.Content position="bottom-end" className="tooltip">
          Перейти к настройкам отображения оценок компетенции
          <Tooltip.Arrow />
        </Tooltip.Content>
      </Tooltip>
    </li>
  );
};

export default TableRow;
