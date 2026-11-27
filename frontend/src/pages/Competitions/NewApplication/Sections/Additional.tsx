import cn from 'classnames';
import { applicationActions } from '@/store/slices/application/application.store';
import { useAppDispatch, useAppSelector } from '@/hooks';
import FileUpload from '@/components/ElementWidgets/Elements/Inputs/FileUpload';
import styles from './Sections.module.css';

const Additional = () => {
  const { application } = useAppSelector((state) => state.application);
  const dispatch = useAppDispatch();

  return (
    <article className={styles.container}>
      <h2 className={styles.heading}>Дополнительные материалы</h2>
      <p className={styles.description}>
        Если нужно, укажите дополнительную информацию и прикрепите ссылку на дополнительные материалы
      </p>

      <label className={styles.input_container}>
        <div className={styles.input_label}>Дополнительная информация</div>
        <textarea
          value={application.additional_info}
          onChange={({ target }) =>
            dispatch(applicationActions.updateField({ field: 'additional_info', value: target.value }))
          }
          rows={5}
          placeholder="Всё, что не вошло в предыдущие разделы (семья, династия, другие важные сведения)"
          className={styles.input_textarea}
        />
      </label>
      <label className={styles.input_container}>
        <div className={cn(styles.input_label, styles.info)}>
          Дополнительные материалы
          <div className={cn(styles.tooltip_info_icon)}>
            <div className={styles.tooltip_content}>
              <p>Максимальный размер файла - 10МБ</p>
            </div>
          </div>
        </div>
        <FileUpload
          placeholder="Загрузите файл или архив файлов"
          value={application.additional_material}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.zip"
          showPreview={false}
          setValue={(value) =>
            dispatch(
              applicationActions.updateField({
                field: 'additional_material',
                value
              })
            )
          }
        />
      </label>
    </article>
  );
};

export default Additional;
