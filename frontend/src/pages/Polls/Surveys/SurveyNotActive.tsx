import { useEffect, useState } from 'react';
import styles from './Survey.module.css';

type Props = {
  dateStatus: string;
  dateStart: string | null;
};

const SurveyNotActive = (props: Props) => {
  const [dateStart, setDateStart] = useState('');

  useEffect(() => {
    if (!props.dateStart) return;
    const start = new Date(props.dateStart);
    const newStart = `${start.getDate().toString().length > 1 ? start.getDate() : '0' + start.getDate()}.${
      (start.getMonth() + 1).toString().length > 1 ? start.getMonth() + 1 : '0' + (start.getMonth() + 1)
    }.${start.getFullYear().toString().slice(-2)}`;
    setDateStart(newStart);
  }, []);

  return (
    <>
      <header className={styles.inactive_header}></header>
      <main className={styles.inactive_main}>
        {props.dateStatus === 'planned' ? (
          <img src="/imgs/illustrations/planned.png" alt="a calendar" className={styles.inactive_img} />
        ) : (
          <img src="/imgs/illustrations/finished.png" alt="a clock with wings" className={styles.inactive_img} />
        )}
        <h1 className={styles.inactive_heading}>{props.dateStatus === 'planned' ? 'Опрос еще не начался' : 'Упс! Кажется, вы опоздали'}</h1>
        <p className={styles.inactive_text}>
          {props.dateStatus === 'planned' ? `Дата старта опроса запланирована на ${dateStart}` : 'Пройти опрос больше нельзя, так как администратор завершил прием ответов'}
        </p>
      </main>
    </>
  );
};

export default SurveyNotActive;
