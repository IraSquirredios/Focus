import { IApplication } from '@/types';
import ApplicationLine from '../ApplicationLine/ApplicationLine';
import styles from '../Competition/Competition.module.css';

type Props = {
  applications: IApplication[];
  onFetch: () => void;
};

const ApplicationsList = ({ applications, onFetch }: Props) => {
  return (
    applications.length > 0 && (
      <article className={styles.table_wrapper}>
        <div className={styles.table_header}>
          <span>Название заявки</span>
          <span>Номинация</span>
          <span>Организация</span>
          <span>Дата заявки</span>
          <span>Статус</span>
        </div>
        <ul className={styles.competitions_list}>
          {applications.map((application) => (
            <ApplicationLine
              key={application.task_id}
              application={application}
              onFetch={onFetch}
            />
          ))}
        </ul>
      </article>
    )
  );
};

export default ApplicationsList;
