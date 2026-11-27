import { editingConfig } from './EditingConfig';
import styles from './styles/Editting.module.css'

type Props = {
  mainSideSmall: boolean;
  page: string;
  setPage: (arg: string) => void;
  setError: (arg: boolean) => void;
  error: boolean;
};

const EditSideBar = (props: Props) => {
	const onClick = (item: string) => props.setPage(item);

  return (
    <div className={styles.sideBar_container}>
      <ul className={styles.sideBar_list}>
        {editingConfig.map((item, i) => {
          return (
            <li
               className={
									props.page === item.section
										? `${styles.sideBar_item} ${styles.sideBar_item_active}`
										: `${styles.sideBar_item}`
									}
               key={item.section}
               onClick={() => onClick(item.section)}
            >
              {`${i + 1}. ${item.info.name}`}
              <p
								className={
									props.page === item.section
										? `${styles.sideBar_description} ${styles.sideBar_description_active}`
										: `${styles.sideBar_description}`
									}
							>
								{item.info.description}
							</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default EditSideBar;
