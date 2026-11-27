import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { addDateEnd, addDateStart } from '@/store/slices/templateEditSlice';
import { setDateError } from '@/store/slices/error.store';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { fetchPollById } from '@/requests';
import styles from './Sections.module.css';

type Props = {
  mode: string;
};

const Dates = (props: Props) => {
  const templateEditInfo = useAppSelector(state => state.templateEdit);
  const error = useAppSelector(state => state.error.dateError);
  
  const [initialDateStart, setInitialDateStart] = useState<number | null>(null);
  const [dateStart, setDateStart] = useState(templateEditInfo.dateStart?.substring(0, 10) ?? null);
  const [dateEnd, setDateEnd] = useState(templateEditInfo.dateEnd?.substring(0, 10) ?? null);
  const [isLoading, setIsLoading] = useState(true);
  
  const { id } = useParams();
  const dispatch = useAppDispatch();

  // инициализация исходной даты при загрузке
  useEffect(() => {
    const loadPoll = async () => {
      if (id && props.mode === 'edit') {
        const result = await fetchPollById(id);

        if (result?.dateStart) {
          setInitialDateStart(new Date(result.dateStart).setHours(0, 0, 0, 0));
        }
      }
      setIsLoading(false);
    };
    loadPoll();
  }, [id, props.mode]);

  const today = useMemo(() => new Date().setHours(0, 0, 0, 0), []);
  const start = dateStart ? new Date(dateStart).setHours(0, 0, 0, 0) : null;
  const end = dateEnd ? new Date(dateEnd).setHours(0, 0, 0, 0) : null;

  const getDateErrorMessage = () => {
    if (start !== null && end !== null && end < start) 
      return 'Дата окончания публикации не может быть раньше даты старта';
    
    if (end !== null && end < today) 
      return 'Дата окончания публикации не может быть раньше текущей даты';

    const isOriginalPast = initialDateStart !== null && initialDateStart < today;
    const isEditingUnchangedOldPoll =
      props.mode === 'edit' && isOriginalPast && start === initialDateStart;

    if (start !== null && start < today && !isEditingUnchangedOldPoll) {
      return 'Дата начала публикации не может быть раньше текущей даты';
    }

    return '';
  };

  useEffect(() => {
    dispatch(addDateStart({
      dateStart: dateStart ? `${dateStart}T00:00:00.756000Z` : null
    }));
  }, [dateStart, dispatch]);

  useEffect(() => {
    dispatch(addDateEnd({
      dateEnd: dateEnd ? `${dateEnd}T00:00:00.756000Z` : null
    }));
  }, [dateEnd, dispatch]);

  useEffect(() => {
    if (isLoading) return;

    const isOriginalPast = initialDateStart !== null && initialDateStart < today;
    const isEditingUnchangedOldPoll =
      props.mode === 'edit' && isOriginalPast && start === initialDateStart;

    let hasError = false;

    if (start !== null && start < today && !isEditingUnchangedOldPoll)
      hasError = true;
    if (end !== null && end < today)
      hasError = true;
    if (start !== null && end !== null && end < start)
      hasError = true;

    dispatch(setDateError(hasError));
  }, [start, end, today, props.mode, initialDateStart, isLoading, dispatch]);

  return (
    <section className={styles.container}>
      <h2 className={styles.heading}>Даты проведения опроса</h2>
      <p className={styles.description}>
        Настройте даты старта и окончания опроса. Если вы не укажете даты старта и окончания, опрос будет сохранен в качестве черновика. Вы можете указать только дату старта опроса и он будет
        опубликован в общий доступ начиная с этой даты. Вы сможете изменить даты в любой момент из списка «Мои опросы»
      </p>
      <div className={styles.inputs_container}>
        <label className={styles.input_container_date}>
          <div className={styles.input_label_date}>Дата старта публикации</div>
          <input 
            type='date'
            value={dateStart || ''}
            onChange={(e) => setDateStart(e.target.value)}
            className={styles.input_date}
          />
        </label>
        <label className={styles.input_container_date}>
          <div className={styles.input_label_date}>Дата окончания публикации</div>
          <input
            type='date'
            value={dateEnd || ''}
            onChange={(e) => setDateEnd(e.target.value)}
            className={styles.input_date}
          />
        </label>
      </div>
       <div className={styles.warning} style={props.mode === 'create' ? { display: 'none' } : {}}>
        Обратите внимание, что изменение дат проведения опроса может повлиять на статус публикации. Опрос будет опубликован в указанный промежуток времени.
      </div>

      {error && <p className={styles.error}>{getDateErrorMessage()}</p>}
    </section>
  );
};

export default Dates;