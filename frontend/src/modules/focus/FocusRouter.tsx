import type { ComponentType } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Overview } from './pages/Overview/Overview';
import { TasksPage } from './pages/Tasks/TasksPage'; // Ваш новый компонент


const DEFAULT_SUBMODULE = 'overview';

const submodulesMap: Record<string, ComponentType> = {
  overview: Overview,
  tasks: TasksPage,
};

export const FocusRouter = () => {
  const { submodule } = useParams<{ submodule: string }>();

  const Component = submodule ? submodulesMap[submodule] : undefined;

  if (!Component) {
    return <Navigate to={`/focus/${DEFAULT_SUBMODULE}`} replace />;
  }

  return <Component />;
};
