import { PollInfo } from '@/types';
import styles from './Polls.module.css';
import PollLine from './PollLine';

type Props = {
  polls: PollInfo[];
};

const PollsList = (props: Props) => {
  return (
    <div className={styles.polls}>
      <ul className={styles.polls_list}>
        {props.polls.map((el) => (
          <PollLine poll={el} key={el.pollId} />
        ))}
      </ul>
    </div>
  );
};

export default PollsList;
