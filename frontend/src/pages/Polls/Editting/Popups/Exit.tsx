import styles from './Popups.module.css';

type Props = {
  active: boolean;
  setActive: (arg: boolean) => void;
  setExitAllowed: (arg: boolean) => void;
  mode: string;
};

const Popup = (props: Props) => {
  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`} onClick={() => props.setActive(false)}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.heading}>Вы уверены, что хотите выйти?</h3>
        <p className={styles.text}>Изменения не будут сохранены. Если вы хотите сохранить изменения, заполните все обязательные поля и нажмите «Сохранить».</p>
        <div className={styles.btn_container}>
          <button className={styles.btn_cancel} onClick={() => props.setActive(false)}>
            Отмена
          </button>
          <button className={styles.btn_exit} onClick={() => props.setExitAllowed(true)}>
            {props.mode === 'create' ? 'Выйти из режима создания' : 'Выйти из режима редактирования'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Popup;
