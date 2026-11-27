import styles from './Components.module.css';
import type { IOneTaskProps } from '../../../types';


export function AdditionalIformation({ task }: IOneTaskProps) {
    return (
        <div className={styles.additional_information}>
            <div className={styles.additional_information__title}>Автор задачи:</div>
            <div>
                <span className={styles.additional_information__title}>Имя:</span>
                <span>{task.author?.first_name ? task.author.first_name : "Нет имени автора"}</span>
            </div>
            <div>
                <span className={styles.additional_information__title}>Фамилия:</span>
                <span>{task.author?.last_name ? task.author.last_name : "Нет фамилии автора"}</span>
            </div>
        </div>
    )
};
