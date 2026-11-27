import styles from './Switch.module.css';

// import { useState } from 'react';
import { Switch } from '@heathmont/moon-core-tw';

type Props = {
  currentValue: boolean;
  onClick: (arg: boolean) => void;
};

const SwitchComp = (props: Props) => {
  //   const [state, setState] = useState(true);
  return (
    <Switch
      checked={props.currentValue}
      onChange={() => props.onClick(!props.currentValue)}
      data-tests="test-id"
      aria-label="Default Switch"
      //   style={{ backgroundColor: 'red', color: 'white' }}
      className={styles.button}
    />
  );
};

export default SwitchComp;
