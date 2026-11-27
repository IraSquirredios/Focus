import { useEffect, useState } from 'react';
import { addFinalDescription, addFinalHeading } from '@/store/slices/templateEditSlice';
import { useAppDispatch, useAppSelector } from '@/hooks';
import Toggle from '../../UtilityParts/Toggle';
import styles from './Sections.module.css';

type Props = {
  hasChanged: boolean;
};

const FinalEdit = ({ hasChanged }: Props) => {
  const templateEditInfo = useAppSelector((state) => state.templateEdit);
  const [active, setActive] = useState<boolean>(true);
  const [name, setName] = useState<string>(
    templateEditInfo.finalHeading !== ''
      ? templateEditInfo.finalHeading
      : hasChanged
        ? ''
        : 'Спасибо за участие в опросе. Нам было важно узнать ваше мнение. Страницу можно закрывать'
  );
  const [description, setDescription] = useState<string>(
    templateEditInfo.finalDescription !== ''
      ? templateEditInfo.finalDescription
      : hasChanged
        ? ''
        : 'Вы можете принять участие в других опросах нашей компании. Для этого перейдите на доску “опросы” в таск-трекере и найдите опрос, в котором вы не принимали участие. С заботой о вас, команда HR-специалистов'
  );
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(addFinalHeading({ finalHeading: name }));
  }, [name, dispatch]);

  useEffect(() => {
    description === '' ? setActive(false) : {};
    dispatch(addFinalDescription({ finalDescription: description }));
  }, [description, dispatch]);

  useEffect(() => {
    !active ? dispatch(addFinalDescription({ finalDescription: '' })) : {};
  }, [active, dispatch]);

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>Итоговая страница после заполнения опроса</h2>
      <p className={styles.description}>Это шаблон текста для респондентов после заполнения опроса. Вы можете его отредактировать</p>
      <label className={styles.input_container}>
        <div className={styles.input_label}>Заголовок для итоговой страницы</div>
        <input className={styles.input_text} type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className={styles.input_container}>
        <Toggle id="finalDesc" active={active} setActive={setActive} />
        <div className={styles.input_label}>Описание итоговой страницы</div>
        <textarea
          className={active ? `${styles.input_textarea}` : `${styles.input_textarea} ${styles.input_textarea_disabled}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          disabled={!active}
        />
      </label>
    </div>
  );
};

export default FinalEdit;
