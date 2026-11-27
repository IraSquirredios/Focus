import styles from './TasksPage.module.css';
import { useState, useEffect, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '@/hooks';
import { setTasks, setStatus } from '../../store/slices';
import { getTasks } from '../../api/requests';
import type { TasksPageProps, ITask, IRequestData, TypeSortValue, IFiltersInterface} from '../../types';

import { ProfileMeta } from './components/ProfileMeta';
import { ProfileActions } from './components/ProfileActions';
import { Filters } from './components/Filters';
import { TaskList } from './components/TaskList';


export const TasksPage = ( {employeeId}: TasksPageProps) => {
  
  const reqData: IRequestData = {
    employeeId: employeeId || '1', // Используем переданный ID
  };

  // У Надеждина employeeId b4651df3-0a9c-4c61-9355-5b635ff25f90
  // У Тимофеевой employeeId 2c1224a9-b42f-4674-83d0-a3739f1b4d82
  
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.focus.status);
  const [filters, setFilters] = useState<IFiltersInterface>({
    type: [],
    status: [],
    project: [],
  });

  const [sort, setSort] = useState<TypeSortValue>('');

  const sendToGetTasks = useCallback(async (): Promise<void> => {
    dispatch(setStatus('loading'));
    try {
      const data: ITask[] = await getTasks(reqData);
      dispatch(setStatus('success'));
      dispatch(setTasks(data));
      console.log(data);
    } catch (error) {
      dispatch(setStatus('error'));
      console.error('Ошибка загрузки задач:', error);
    }
  }, [dispatch]);

  useEffect(() => {
    sendToGetTasks();
  }, [sendToGetTasks]);

  const updateRequest = () => {
    sendToGetTasks();
  };

  return (
    <div className={styles.tasks_container}>
      {status === 'loading' && (
        <div className={styles.loading_state}>
          Загрузка задач...
        </div>
      )}
      {status === 'error' && (
        <div className={styles.error_state}>
          <h2>Ошибка загрузки</h2>
          <button
            type="button"
            onClick={updateRequest}
          >Обновить</button>
        </div>
      )}

      {status === 'success' && (
        <>
          <div className={styles.profile_toolbar}>
            <ProfileMeta />
            <ProfileActions />
          </div>
          <Filters
            filters={filters}
            setFilters={setFilters}
            sort={sort}
            setSort={setSort}
          />
          <TaskList 
            filters={filters}
            sort={sort} 
          />
        </>
      )}
    </div>
  );
};