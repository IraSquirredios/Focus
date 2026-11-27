import { useAppSelector } from '@/hooks';
// import { useAppSelector } from '../../store/store';
import styles from './styles/Editting.module.css';
import { editingConfig } from './EditingConfig';

// const listInfo = [
//   {
//     name: 'Выбор организации',
//     description: 'Для которой запускаете опрос',
//     section: 'Org'
//   },
//   {
//     name: 'Информация об опросе',
//     description: 'Для внутреннего пользования',
//     section: 'Info'
//   },
//   {
//     name: 'Приветствие',
//     description: 'Текст в шапке анкеты',
//     section: 'Greeting'
//   },
//   {
//     name: 'Сегментация респондентов',
//     description: 'Редактирование вопросов',
//     section: 'Segmentation'
//   },
//   {
//     name: 'Итоговая страница',
//     description: 'Страница после заполнения опроса',
//     section: 'FinalEdit'
//   },
//   {
//     name: 'Оформление',
//     description: 'Выбор цвета страницы, логотип, и графика',
//     section: 'Visual'
//   },
//   {
//     name: 'Предпросмотр',
//     description: 'Предпросмотр и публикация опроса',
//     section: 'Preview'
//   },
//   {
//     name: 'Участие респондентов',
//     description: 'Настройки анонимности и повторного участия',
//     section: 'Participation'
//   },
//   {
//     name: 'Даты проведения',
//     description: 'Настройка перед публикацией опроса',
//     section: 'Dates'
//   }
// ];

type Props = {
  mainSideSmall: boolean;
  page: string;
  setPage: (arg: string) => void;
  setError: (arg: boolean) => void;
  error: boolean;
  // adminHeading: string;
};

const EditSideBar = (props: Props) => {
  const style = {
    left: props.mainSideSmall ? '' : '300px',
    height: props.page === 'Segmentation' || props.page === 'Preview' ? 'calc(100% - 175px)' : ''
  };
  const { adminHeading } = useAppSelector((state) => state.templateEdit);

  const onClick = (item: string) => {
    if (!adminHeading && props.page === 'Info') {
      props.setError(true);
    } else props.setPage(item);
    // props.page === 'Info' && props.error ? {} :
  };

  return (
    <div className={styles.sideBar_container} style={style}>
      <ul className={styles.sideBar_list}>
        {editingConfig.map((item, i) => {
          return (
            <li className={props.page === item.section ? `${styles.sideBar_item} ${styles.sideBar_item_active}` : `${styles.sideBar_item}`} key={item.section} onClick={() => onClick(item.section)}>
              {`${i + 1}. ${item.info.name}`}
              <p className={props.page === item.section ? `${styles.sideBar_description} ${styles.sideBar_description_active}` : `${styles.sideBar_description}`}>{item.info.description}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default EditSideBar;
