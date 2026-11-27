import { useEffect, useState } from 'react';
import { loadStoredConfig, loadVisibilityConfig } from '@/security/ability';
import { defaultVisibilityConfig } from '@/security/visibilityСonfig';
import { IVisibilityConfig } from '@/types';

export function useVisibilityConfig() {
  const [config, setConfig] = useState<IVisibilityConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const fetchConfig = async () => {
    setLoading(true);

    try {
      const response = await fetch('/api/visibility-config');

      if (!response.ok) {
        throw new Error('Failed to fetch visibility config');
      }

      const data: IVisibilityConfig = await response.json();

      // сохраняем в память и localStorage
			loadVisibilityConfig(data);
			setConfig(data);
      setError(false);
    } catch (err) {
      console.error('Ошибка загрузки правил доступа с API: ', err);
      setError(true);

      // Пробуем загрузить из localStorage
      const stored = loadStoredConfig();
      if (stored) {
        setConfig(stored);
      } else {
				setConfig(defaultVisibilityConfig);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  return { config, loading, error, refetch: fetchConfig };
}
