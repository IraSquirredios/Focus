import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { useAppSelector } from '@/hooks';
import styles from '@/pages/Main/CommonStats/CommonStats.module.css';
import { cloneDeep } from '@/utils/cloneDeep';

const Stats = () => {
  const { widgets, widgetsLoaded } = useAppSelector((state) => state.department);

  return (
    <div className={`${styles.container} common_container`} style={!widgets.length ? { height: '100vh' } : {}}>
      {!!widgetsLoaded && widgets.map((item, i) => <WidgetCreator {...cloneDeep(item)} key={i} />)}
    </div>
  );
};

export default Stats;
