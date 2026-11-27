import { useEffect, useMemo, useState } from 'react';
import { TaskCard } from './TaskCard';
import { useAppSelector, useAppDispatch } from '@/hooks';
import { setCount, setOptions } from '../../../store/slices';
import type { ITask, ITaskListProps, TypeSortValue } from '../../../types';
import searchIcon from '../../../assets/icons/icon-search.svg';
import { parseDate } from '@/modules/focus/utils/dateUtils';


// Константа для сортировки "Сначала в работе"
const WORKING_STATUS = 'В работе';

export function TaskList({ filters, sort }: ITaskListProps) {
  const dispatch = useAppDispatch();
  const dateRange = useAppSelector((state) => state.focus.dateRange); 
  const allTasks = useAppSelector((state) => state.focus.tasks);

  const [findTasks, setFindTasks] = useState('');

  // Формирование названий для фильтрации
  useEffect(() => {
    const uniqueTypes = [...new Set(allTasks.map((t) => t.fields?.cf_type || 'Без типа'))];
    const uniqueStatuses = [...new Set(allTasks.map((t) => t.status || 'Без статуса'))];
    const uniqueProjects = [...new Set(allTasks.map((t) => t.fields?.cf_project || 'Без проекта'))];

    dispatch(setOptions({
      type: uniqueTypes,
      status: uniqueStatuses,
      project: uniqueProjects,
    }));
  }, [allTasks, dispatch]);

  // Фильтрация 
  const filteredTasks = useMemo(() => {
    const searchValue = findTasks.trim().toLowerCase();

    return allTasks.filter((task) => {
      // Поиск по названию
      const matchesSearch =
        !searchValue || (task.title?.toLowerCase().includes(searchValue) ?? false);

      // Фильтр по календарю
      let matchesCalendar = true;
      if (dateRange && task.fields?.cf_deadline) {
        const deadlineDate = parseDate(task.fields.cf_deadline);
        const rangeStart = new Date(dateRange.start);
        rangeStart.setHours(0, 0, 0, 0);
        const rangeEnd = new Date(dateRange.end);
        rangeEnd.setHours(23, 59, 59, 999);
        
        matchesCalendar = deadlineDate >= rangeStart && deadlineDate <= rangeEnd;
      }

      // Фильтр по типу
      const taskType = task.fields?.cf_type || 'Без типа';
      const matchesType = filters.type.length === 0 || filters.type.includes(taskType);

      // Фильтр по статусу
      const taskStatus = task.status || 'Без статуса';
      const matchesStatus = filters.status.length === 0 || filters.status.includes(taskStatus);

      // Фильтр по проекту
      const taskProject = task.fields?.cf_project || 'Без проекта';
      const matchesProject = filters.project.length === 0 || filters.project.includes(taskProject);

      return matchesSearch && matchesCalendar && matchesType && matchesStatus && matchesProject;
    });
  }, [allTasks, findTasks, filters, dateRange]);

  // Сортировка
  const sortedTasks = useMemo(() => {
    const copy = [...filteredTasks];

    const getDeadlineTime = (task: ITask): number => {
      if (!task.fields?.cf_deadline) return Infinity;
      return parseDate(task.fields.cf_deadline).getTime();
    };

    const sorters: Record<TypeSortValue, (a: ITask, b: ITask) => number> = {
      '': () => 0,
      newest: (a, b) => (b.created_date > a.created_date ? 1 : -1),
      oldest: (a, b) => (a.created_date > b.created_date ? 1 : -1),
      working: (a, b) => {
        const aIsWorking = a.status === WORKING_STATUS ? 1 : 0;
        const bIsWorking = b.status === WORKING_STATUS ? 1 : 0;
        return bIsWorking - aIsWorking;
      },
      deadline: (a, b) => getDeadlineTime(a) - getDeadlineTime(b),
    };

    return copy.sort(sorters[sort]);
  }, [filteredTasks, sort]);

  // Обновление счетчика задач
  useEffect(() => {
    dispatch(setCount(sortedTasks.length));
  }, [sortedTasks.length, dispatch]);

  return (
    <section className="relative top-[30px] rounded-xl bg-[#FFFFFF] px-6 py-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-semibold text-bulma">Текущие задачи</h2>

      <div className="relative mb-4 w-full">
        <img
          className="pointer-events-none absolute left-[7px] top-[calc(50%-2px)] h-6 w-6 -translate-y-1/2"
          src={searchIcon}
          alt=""
          aria-hidden="true"
        />
        <input
          className="h-10 w-full rounded-lg border border-beerus bg-goku pt-0 pb-[2px] pl-10 pr-3 text-sm tracking-[0.5px] text-bulma outline-none transition placeholder:text-trunks focus:border-piccolo focus:ring-2 focus:ring-piccolo/10"
          type="text"
          placeholder="Поиск по названию"
          value={findTasks}
          onChange={(event) => setFindTasks(event.target.value)}
        />
      </div>

      {sortedTasks.length > 0 ? (
        <div className="flex flex-col gap-4">
          {sortedTasks.map((task) => (
            <TaskCard key={task.task_id} task={task} />
          ))}
        </div>
      ) : allTasks.length === 0 ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center text-center text-lg leading-7 text-trunks">
          <p>Задач нет или все завершены</p>
          <p className="mt-1">Все задачи добавляются в трекере Raida</p>
        </div>
      ) : (
        <div className="flex min-h-[420px] flex-col items-center justify-center text-center text-lg leading-7 text-trunks">
          <p>Подходящих задач нет</p>
          <p className="mt-1">Измените параметры или сбросьте фильтры</p>
        </div>
      )}
    </section>
  );
}