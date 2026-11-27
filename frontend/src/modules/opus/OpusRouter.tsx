import type { ComponentType } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Overview } from './pages/Overview/Overview';

const DEFAULT_SUBMODULE = 'overview';

const submodulesMap: Record<string, ComponentType> = {
  overview: Overview,
  // Добавлять по мере появления подмодулей:
  // badges: Badges,
  // achievements: Achievements,
};

export const OpusRouter = () => {
  const { submodule } = useParams<{ submodule: string }>();

  const Component = submodule ? submodulesMap[submodule] : undefined;

  if (!Component) {
    return <Navigate to={`/opus/${DEFAULT_SUBMODULE}`} replace />;
  }

  return <Component />;
};
