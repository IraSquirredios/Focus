import { changeSegmentExperience, changeSegmentTeams } from '@/store/slices/templateEditSlice';
import { SegmentationQuestion } from '@/types';
import Segment from './Segment';
import styles from './Sections.module.css';

type Props = {
  mode: string;
  department: SegmentationQuestion;
  workPeriod: SegmentationQuestion;
  setHasChanged: (arg: boolean) => void;
};

const Segmentation = (props: Props) => {
  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>Сегментация респондентов</h2>
      <p style={{ marginBottom: '40px' }} className={styles.description}>
        Для проведения эффективного анализа ответов рекомендуем выделить несколько (не больше двух для сохранения анонимности) сегментов сотрудников.
      </p>
      <Segment 
        mode={props.mode}
        segmentNumber={1}
        info={props.department}
        setSegment={changeSegmentTeams}
        setHasChanged={props.setHasChanged}
      />
      <Segment 
        mode={props.mode}
        segmentNumber={2}
        info={props.workPeriod}
        setSegment={changeSegmentExperience}
        setHasChanged={props.setHasChanged}
      />
    </div>
  );
};

export default Segmentation;
