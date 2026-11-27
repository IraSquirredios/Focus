/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import cn from 'classnames';
import { applicationActions } from '@/store/slices/application/application.store';
import { getCompetitionById } from '@/requests';
import { getDataFromLocalStorage } from '@/utils';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { ICompetition, Organization } from '@/types';
import DateInput from '@/components/ElementWidgets/Elements/Inputs/DateInput';
import TelInput from '@/components/ElementWidgets/Elements/Inputs/TelInput';
import FileUpload from '@/components/ElementWidgets/Elements/Inputs/FileUpload';
import styles from './Sections.module.css';

const Main = () => {
  const { application, errors } = useAppSelector((state) => state.application);
  const [competition, setCompetition] = useState<ICompetition>();
  const { id } = useParams();
  const dispatch = useAppDispatch();

  const orgsFromLS: Organization[] = getDataFromLocalStorage('organizations');
  const options = competition?.categories;

  const fetchCompetitionInfo = async (id: string) => {
    try {
      if (id) {
        const result = await getCompetitionById(id);
        setCompetition(result);
      }
    } catch (error) {
      console.error('Ошибка загрузки информации о конкурсе, ', error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCompetitionInfo(id);
    }
  }, [id]);

  return (
    <article className={styles.container}>
      <h2 className={styles.heading}>Основная информация об участнице</h2>
      <p className={styles.description}>Заполните личные данные, контактную информацию и данные о месте работы</p>

      <div className={styles.input_block}>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Фамилия<span className={styles.error_text}>&#65121;</span>
          </div>
          <input
            type="text"
            value={application.last_name}
            onChange={({ target }) =>
              dispatch(applicationActions.updateField({ field: 'last_name', value: target.value }))
            }
            placeholder="Введите фамилию"
            className={styles.input_text}
          />
          {errors.last_name && <p className={styles.error_text}>{errors.last_name}</p>}
        </label>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Имя<span className={styles.error_text}>&#65121;</span>
          </div>
          <input
            type="text"
            value={application.first_name}
            onChange={({ target }) =>
              dispatch(applicationActions.updateField({ field: 'first_name', value: target.value }))
            }
            placeholder="Введите имя"
            className={styles.input_text}
          />
          {errors.first_name && <p className={styles.error_text}>{errors.first_name}</p>}
        </label>
        <label className={styles.input_container}>
          <div className={styles.input_label}>Отчество (при наличии)</div>
          <input
            type="text"
            value={application.middle_name}
            onChange={({ target }) =>
              dispatch(applicationActions.updateField({ field: 'middle_name', value: target.value }))
            }
            placeholder="Введите отчество"
            className={styles.input_text}
          />
        </label>
      </div>
      <label className={styles.input_container}>
        <div className={cn(styles.input_label, styles.info)}>
          Фотография участницы
          <span
            className={styles.error_text}
            style={{ marginTop: '3px' }}
          >
            &#65121;
          </span>
          <div className={cn(styles.tooltip_info_icon)}>
            <div className={styles.tooltip_content}>
              <p>Максимальный размер файла - 10МБ</p>
            </div>
          </div>
        </div>
        <FileUpload
          placeholder="Загрузите фотографию"
          accept="image/jpeg,image/png,image/webp"
          showPreview
          value={application.photo_main}
          setValue={(value) =>
            dispatch(
              applicationActions.updateField({
                field: 'photo_main',
                value
              })
            )
          }
        />
        {errors.photo_main && <p className={styles.error_text}>{errors.photo_main}</p>}
      </label>
      <div className={styles.input_block}>
        {orgsFromLS && orgsFromLS.length > 1 && (
          <label className={styles.input_container}>
            <div className={styles.input_label}>
              Организация<span className={styles.error_text}>&#65121;</span>
            </div>
            <select
              value={application.organization_id}
              onChange={({ target }) =>
                dispatch(applicationActions.updateField({ field: 'organization_id', value: target.value }))
              }
              className={cn(styles.input_text, styles.input_select)}
            >
              <option
                value=""
                disabled
              >
                Выберите из списка
              </option>
              {orgsFromLS.map((org) => (
                <option
                  key={org.organization_id}
                  value={org.organization_id}
                >
                  {org.title}
                </option>
              ))}
            </select>
            {errors.organization_id && <p className={styles.error_text}>{errors.organization_id}</p>}
          </label>
        )}
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Номинация<span className={styles.error_text}>&#65121;</span>
          </div>
          <select
            value={application.category}
            onChange={({ target }) =>
              dispatch(applicationActions.updateField({ field: 'category', value: target.value }))
            }
            className={cn(styles.input_text, styles.input_select)}
          >
            <option
              value=""
              disabled
            >
              Выберите из списка
            </option>
            {options?.map((option) => (
              <option
                key={option.category}
                value={option.category}
              >
                {option.category}
              </option>
            ))}
          </select>
          {errors.category && <p className={styles.error_text}>{errors.category}</p>}
        </label>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Дата рождения<span className={styles.error_text}>&#65121;</span>
          </div>
          <DateInput
            value={application.birth_date}
            setValue={(value) =>
              dispatch(
                applicationActions.updateField({
                  field: 'birth_date',
                  value
                })
              )
            }
          />
          {errors.birth_date && <p className={styles.error_text}>{errors.birth_date}</p>}
        </label>
      </div>
      <div className={styles.input_block}>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Электронная почта<span className={styles.error_text}>&#65121;</span>
          </div>
          <input
            type="text"
            value={application.email}
            onChange={({ target }) => dispatch(applicationActions.updateField({ field: 'email', value: target.value }))}
            placeholder="example@mail.ru"
            className={styles.input_text}
          />
          {errors.email && <p className={styles.error_text}>{errors.email}</p>}
        </label>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Телефон<span className={styles.error_text}>&#65121;</span>
          </div>
          <TelInput
            value={application.phone}
            setValue={(value) =>
              dispatch(
                applicationActions.updateField({
                  field: 'phone',
                  value
                })
              )
            }
          />
          {errors.phone && <p className={styles.error_text}>{errors.phone}</p>}
        </label>
      </div>
      <div className={styles.input_block}>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Образование<span className={styles.error_text}>&#65121;</span>
          </div>
          <input
            type="text"
            value={application.education}
            onChange={({ target }) =>
              dispatch(applicationActions.updateField({ field: 'education', value: target.value }))
            }
            placeholder="Укажите образование участницы"
            className={styles.input_text}
          />
          {errors.education && <p className={styles.error_text}>{errors.education}</p>}
        </label>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Специальность<span className={styles.error_text}>&#65121;</span>
          </div>
          <input
            type="text"
            value={application.specialty}
            onChange={({ target }) =>
              dispatch(applicationActions.updateField({ field: 'specialty', value: target.value }))
            }
            placeholder="Введите название специальности по диплому"
            className={styles.input_text}
          />
          {errors.specialty && <p className={styles.error_text}>{errors.specialty}</p>}
        </label>
      </div>
      <div className={styles.input_block}>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Должность<span className={styles.error_text}>&#65121;</span>
          </div>
          <input
            type="text"
            value={application.job}
            onChange={({ target }) => dispatch(applicationActions.updateField({ field: 'job', value: target.value }))}
            placeholder="Укажите полное название должности"
            className={styles.input_text}
          />
          {errors.job && <p className={styles.error_text}>{errors.job}</p>}
        </label>
        <label className={styles.input_container}>
          <div className={styles.input_label}>
            Дата начала работы в организации<span className={styles.error_text}>&#65121;</span>
          </div>
          <DateInput
            value={application.getting_started}
            setValue={(value) =>
              dispatch(
                applicationActions.updateField({
                  field: 'getting_started',
                  value
                })
              )
            }
          />
          {errors.getting_started && <p className={styles.error_text}>{errors.getting_started}</p>}
        </label>
      </div>

      <label className={cn(styles.input_container, styles.checkbox_block)}>
        <div className={styles.input_label}>
          Получено согласие от участницы на обработку персональных данных в соответствии с политикой конфиденциальности
          <span className={styles.error_text}>&#65121;</span>
        </div>
        <input
          type="checkbox"
          checked={application.personal_data_consent}
          onChange={({ target }) =>
            dispatch(applicationActions.updateField({ field: 'personal_data_consent', value: target.checked }))
          }
          className={cn(styles.input_checkbox)}
        />
      </label>
      {errors.personal_data_consent && <p className={styles.error_text}>{errors.personal_data_consent}</p>}
    </article>
  );
};

export default Main;
