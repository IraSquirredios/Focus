import { useEffect, useState } from 'react';
import type { WidgetProps } from '@core/tessera/types';
import { checkServiceAvailability } from './checkServices';
import styles from './ServiceStatusWidget.module.css';

export type ServiceStatusConfig = {
  id: string;
  title: string;
  envKey: string;
};

export type ServiceStatusWidgetData = {
  services: ServiceStatusConfig[];
};

type ServiceStatusResolved = ServiceStatusConfig & {
  url: string | undefined;
  reachable: boolean;
};

export const ServiceStatusWidget = ({ widget }: WidgetProps<ServiceStatusWidgetData>) => {
  const services = widget.data?.services ?? [];
  const [resolved, setResolved] = useState<ServiceStatusResolved[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    setLoading(true);

    const check = async () => {
      const results: ServiceStatusResolved[] = await Promise.all(
        services.map(async (service) => {
          const url = import.meta.env[service.envKey] as string | undefined;
          const reachable = await checkServiceAvailability(url);
          return { ...service, url, reachable };
        })
      );
      if (isActive) {
        setResolved(results);
        setLoading(false);
      }
    };
    check();

    return () => {
      isActive = false;
    };
  }, [services]);

  if (loading) {
    return (
      <div className={styles.card}>
        {widget.description?.title && <div className={styles.header}>{widget.description.title}</div>}
        <div className={styles.loading}>Проверка доступности…</div>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      {widget.description?.title && <div className={styles.header}>{widget.description.title}</div>}
      <div className={styles.list}>
        {resolved.map((service) => (
          <div key={service.id} className={styles.item}>
            <div className={styles.itemHeader}>
              <span className={styles.itemTitle}>{service.title}</span>
              <span
                className={`${styles.indicator} ${service.reachable ? styles.ok : styles.fail}`}
                title={service.reachable ? 'Доступен' : 'Недоступен'}
              />
            </div>
            <code className={styles.env}>{service.envKey}</code>
            <div className={styles.url}>{service.url ?? '— не задан —'}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
