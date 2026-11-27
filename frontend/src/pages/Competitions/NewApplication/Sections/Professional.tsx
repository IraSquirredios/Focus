import cn from 'classnames';
import { applicationActions } from '@/store/slices/application/application.store';
import { useAppDispatch, useAppSelector } from '@/hooks';
import styles from './Sections.module.css';

const Professional = () => {
  const { application, errors } = useAppSelector((state) => state.application);
  const dispatch = useAppDispatch();

  return (
    <article className={styles.container}>
      <h2 className={styles.heading}>Профессиональный путь и достижения</h2>
      <p className={styles.description}>
        Расскажите о карьере участницы, её достижениях, приложите подтверждающие документы и, по желанию, видеовизитку
      </p>

      <label className={styles.input_container}>
        <div className={styles.input_label}>
          Описание профессионального пути<span className={styles.error_text}>&#65121;</span>
        </div>
        <span className={styles.textarea_description}>
          Расскажите в свободном формате о профессиональном пути участницы, её достижениях и вкладе в развитие
          организации-работодателя, отрасли и реализованных проектов. Опишите участие в развитии производств,
          рационализаторской и изобретательской деятельности, освоении новых специальностей и профессий, запуске новых
          производств. Укажите сведения о профессиональном развитии, участии в наставничестве, воспитании и подготовке
          кадров. Также можно упомянуть любые иные факты, отражающие профессиональный рост.
        </span>
        <textarea
          value={application.professional_description}
          onChange={({ target }) =>
            dispatch(applicationActions.updateField({ field: 'professional_description', value: target.value }))
          }
          rows={5}
          placeholder="Введите текст"
          className={styles.input_textarea}
        />
        {errors.professional_description && <p className={styles.error_text}>{errors.professional_description}</p>}
      </label>
      <label className={styles.input_container}>
        <div className={cn(styles.input_label, styles.info)}>
          Участие в конкурсах и премиях (дипломы, сертификаты)
          <div className={cn(styles.tooltip_info_icon)}>
            <div className={styles.tooltip_content}>
              <p>
                Загрузите все сведения об участии заявительницы в конкурсах и премиях в папку или один файл.
                Загрузите в облачное хранилище (например, Яндекс.Диск) и прикрепите ссылку
              </p>
            </div>
          </div>
        </div>
        <input
          type="text"
          value={application.competitions_description}
          onChange={({ target }) =>
            dispatch(applicationActions.updateField({ field: 'competitions_description', value: target.value }))
          }
          placeholder="Вставьте ссылку"
          className={styles.input_text}
        />
        {errors.competitions_description && <p className={styles.error_text}>{errors.competitions_description}</p>}
      </label>
      <label className={styles.input_container}>
        <div className={cn(styles.input_label, styles.info)}>
          Видеовизитка
          <span
            className={styles.error_text}
            style={{ marginTop: '3px' }}
          >
            &#65121;
          </span>
          <div className={cn(styles.tooltip_info_icon)}>
            <div className={styles.tooltip_content}>
              <p>
                С техническими требованиями к ролику можно ознакомиться по
                <a
                  href="https://c2g.su/nu5yI"
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  ссылке
                </a>
              </p>
            </div>
          </div>
        </div>
        <input
          type="text"
          value={application.video_link}
          onChange={({ target }) =>
            dispatch(applicationActions.updateField({ field: 'video_link', value: target.value }))
          }
          placeholder="Вставьте ссылку на видеоролик продолжительностью до 2 минут"
          className={styles.input_text}
        />
        {errors.video_link && <p className={styles.error_text}>{errors.video_link}</p>}
      </label>
    </article>
  );
};

export default Professional;
