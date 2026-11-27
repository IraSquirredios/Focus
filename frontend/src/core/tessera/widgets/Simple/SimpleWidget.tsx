import type { WidgetProps } from '@core/tessera/types';
import styles from './SimpleWidget.module.css';

export type SimpleWidgetData = {
  title: string;
  value: string | number | null;
};

export const SimpleWidget = ({ widget }: WidgetProps<SimpleWidgetData>) => {
  const data = widget.data;
  const title = widget.description?.title ?? data?.title ?? '';
  const value = data?.value;

  return (
    <div className={styles.card}>
      {title && <div className={styles.title}>{title}</div>}
      <div className={styles.value}>{value ?? '—'}</div>
      {widget.description?.subTitle && (
        <div className={styles.subTitle}>{widget.description.subTitle}</div>
      )}
    </div>
  );
};
