/* eslint-disable react-hooks/exhaustive-deps */
import { useNavigate } from 'react-router-dom';
import { formatDate } from '@/utils';
import { ICompetition } from '@/types';
import styles from './CompetitionLine.module.css';

type Props = {
  competition: ICompetition;
};

const CompetitionLine = ({ competition }: Props) => {
  const navigate = useNavigate();

  return (
    <li
      className={styles.competition_row}
      onClick={() => navigate(`/competition/${competition.quest_id}/applications`)}
    >
      <span className={styles.competition_title}>{competition.title}</span>
      <span className={styles.competition_stage}>{1}</span>
      <span className={styles.competition_date}>{formatDate(competition.options.dates.start)}</span>
      <span className={styles.competition_date}>{formatDate(competition.options.dates.end)}</span>
      <span className={styles.competition_status}>{'активный'}</span>
    </li>
  );
};

export default CompetitionLine;
