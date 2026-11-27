import { useAppSelector } from '@/hooks';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { commonStatsLayout } from '@/mocks/Dashbords';

const CommonStats = () => {
  const { widgets } = useAppSelector((state) => state.government);
  console.log(widgets);

  // useEffect(() => {
  //   console.log(widgets);
  // }, [widgets]);
  // @ts-ignore
  return widgets.length ? <LayoutTemplate widgets={widgets} containerClassName="common_stats_layout" pageName="commonStats" layout={commonStatsLayout} widgetType="chart" /> : <></>;
};

export default CommonStats;
