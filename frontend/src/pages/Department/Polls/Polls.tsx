import { PollInfo } from '@/types';
import { LoadingPage } from '@/components';
import PollsList from './PollsList';

type Props = {
  polls: PollInfo[];
  loading: boolean;
};

const Polls = (props: Props) => {
  return props.loading ? <LoadingPage /> : <PollsList polls={props.polls} />;
};

export default Polls;
