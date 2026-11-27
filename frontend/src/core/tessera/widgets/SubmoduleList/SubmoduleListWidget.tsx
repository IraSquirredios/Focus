import type { WidgetProps } from '@core/tessera/types';
import styles from './SubmoduleListWidget.module.css';

export type SubmoduleListItem = {
  id: string;
  title: string;
  description: string;
  status?: 'active' | 'coming' | 'blocked';
};

export type SubmoduleListWidgetData = {
  submodules: SubmoduleListItem[];
};

const STATUS_LABELS: Record<NonNullable<SubmoduleListItem['status']>, string> = {
  active: 'активен',
  coming: 'скоро',
  blocked: 'недоступен',
};

export const SubmoduleListWidget = ({ widget }: WidgetProps<SubmoduleListWidgetData>) => {
  const submodules = widget.data?.submodules ?? [];

  if (!submodules.length) {
    return (
      <div className={styles.card}>
        {widget.description?.title && <div className={styles.header}>{widget.description.title}</div>}
        <div className={styles.empty}>Подмодулей нет</div>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      {widget.description?.title && <div className={styles.header}>{widget.description.title}</div>}
      <div className={styles.list}>
        {submodules.map((sub) => (
          <div key={sub.id} className={styles.item}>
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>{sub.title}</span>
              {sub.status && (
                <span className={`${styles.status} ${styles[sub.status]}`}>
                  {STATUS_LABELS[sub.status]}
                </span>
              )}
            </div>
            <div className={styles.itemDescription}>{sub.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
