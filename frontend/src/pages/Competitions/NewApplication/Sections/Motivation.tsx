import { applicationActions } from '@/store/slices/application/application.store';
import { useAppDispatch, useAppSelector } from '@/hooks';
import styles from './Sections.module.css';

const Motivation = () => {
  const { application, errors } = useAppSelector((state) => state.application);
  const dispatch = useAppDispatch();

  return (
    <article className={styles.container}>
      <h2 className={styles.heading}>Мотивация и личность участницы</h2>
      <p className={styles.description}>Опишите цели участия, обоснуйте выдвижение, расскажите об увлечениях</p>

      <label className={styles.input_container}>
        <div className={styles.input_label}>
          Цели участия в конкурсе<span className={styles.error_text}>&#65121;</span>
        </div>
        <textarea
          value={application.target}
          onChange={({ target }) => dispatch(applicationActions.updateField({ field: 'target', value: target.value }))}
          rows={5}
          placeholder="Что участница хочет получить от конкурса?"
          className={styles.input_textarea}
        />
        {errors.target && <p className={styles.error_text}>{errors.target}</p>}
      </label>
      <label className={styles.input_container}>
        <div className={styles.input_label}>
          Обоснование выдвижения<span className={styles.error_text}>&#65121;</span>
        </div>
        <textarea
          value={application.justification}
          onChange={({ target }) =>
            dispatch(applicationActions.updateField({ field: 'justification', value: target.value }))
          }
          rows={5}
          placeholder="Почему именно эта участница достойна представлять организацию?"
          className={styles.input_textarea}
        />
        {errors.justification && <p className={styles.error_text}>{errors.justification}</p>}
      </label>
      <label className={styles.input_container}>
        <div className={styles.input_label}>
          Увлечения, хобби, участие в творческих коллективах<span className={styles.error_text}>&#65121;</span>
        </div>
        <textarea
          value={application.hobbies}
          onChange={({ target }) => dispatch(applicationActions.updateField({ field: 'hobbies', value: target.value }))}
          rows={5}
          placeholder="Чем участница занимается вне работы: спорт, творчество, волонтерство и др."
          className={styles.input_textarea}
        />
        {errors.hobbies && <p className={styles.error_text}>{errors.hobbies}</p>}
      </label>
    </article>
  );
};

export default Motivation;
