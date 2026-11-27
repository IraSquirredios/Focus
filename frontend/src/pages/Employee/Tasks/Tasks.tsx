import { TasksPage } from '@/modules/focus/pages/Tasks/TasksPage';

type Props = {
  isVisible: boolean;
  employeeId?: string
};

const Tasks = (props: Props) => {
  
  if (!props.isVisible) return null;

  return (
    <div style={props.isVisible ? {} : { display: 'none' }}>
      <TasksPage employeeId={props.employeeId}/>
    </div>
  );
};

export default Tasks;