import { EmpPollInfo } from '@/types';
import PollLine from './PollLine';
import styles from './Polls.module.css';

type Props = {
  polls: EmpPollInfo[];
  isVisible: boolean;
};

const Polls = (props: Props) => {
  return (
    <div style={props.isVisible ? {} : { display: 'none' }}>
      <ul className={styles.polls_list}>
        {props.polls.map((el, i) => (
          <PollLine
            report={el}
            key={i}
          />
        ))}
      </ul>
    </div>
  );
};

export default Polls;
