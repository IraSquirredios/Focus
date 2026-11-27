// === Интерфейсы ===
export interface ITask {
  task_id: string;
  task_key: string;
  title: string | null;
  description: string | null;
  status: string | null;
  created_date: string;
  modified_date: string | null;
  process: {
    process_id: string;
    process_key: string;
    title: string | null;
    description: string | null;
  };
  author: {
    profile_id: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    contact_phone: string[];
  };
  assignee: any[];
  attachments: any[];
  fields: {
    cf_address?: any;
    cf_timepickerrange?: any;
    cf_deadline?: string;
    [key: string]: any;
    cf_project: string;
    cf_type: string;
  };
}

export interface TasksPageProps {
  employeeId?: string;
}

export interface IRequestData {
  employeeId: string;
};

export interface IOneTaskProps {
  task: ITask;
}

export interface IManyTasksProps {
  tasks: ITask[];
}

export interface IDateRange {
  start: Date;
  end: Date;
}

export interface IOptions {
  type: string[];
  status: string[];
  project: string[]
}

export interface IFiltersInterface {
  type: string[];
  status: string[];
  project: string[];
}

export interface ITaskListProps {
  filters: IFiltersInterface;
  sort: TypeSortValue;
}

export interface IFilter { 
  key: TypeFilterKey; 
  title: string; 
  options: string[] 
}

export interface IFiltersProps {
  filters: IFiltersInterface;
  setFilters: React.Dispatch<React.SetStateAction<IFiltersInterface>>,
  sort: TypeSortValue
  setSort: React.Dispatch<React.SetStateAction<TypeSortValue>>
}

export interface ICalendarPopupProps {
  viewDate: Date;
  selectedRange: IDateRange;
  preset: TypePreset;
  onPresetChange: (value: TypePreset) => void;
  onViewChange: React.Dispatch<React.SetStateAction<Date>>;
  onDayClick: (date: Date) => void;
  onClose: React.MouseEventHandler<HTMLButtonElement>;
}

// === Union-типы ===

export type TypePreset = 'current' | 'next' | 'custom' | 'all';

export type TypeFilterKey = 'type' | 'status' | 'project';

export type TypeSortValue = '' | 'newest' | 'oldest' | 'working' | 'deadline';

export type TypeStatus = 'loading' | 'success' | 'error';
