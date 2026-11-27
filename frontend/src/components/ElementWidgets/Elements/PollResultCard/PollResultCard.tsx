import { forwardRef, useEffect, useState } from 'react';
import styles from './PollResultCard.module.css';

type Props = {
  value?: string;
  label?: string;
  img?: string;
  imgActive?: string;
  disabled?: boolean;
  setChosen?: (arg: string) => void;
  chosen?: string;
};

const PollResultCard = forwardRef((props: Props, ref) => {
  const [checked, setChecked] = useState(false);
  const { setChosen, imgActive, value, ...rest } = props;

  const decideChosen = () => {
    if (!setChosen || !value) return;
    if (props.value === props.chosen) setChosen('');
    else setChosen(value);
  };

  useEffect(() => {
    if (!props.chosen || value !== props.chosen) {
      setChecked(false);
      return;
    } else setChecked(true);
  }, [props.chosen]);

  return (
    // @ts-ignore
    <div ref={ref} {...rest}>
      <button
        className={!checked ? `${styles.container}` : `${styles.container} ${styles.chosen}`}
        style={!checked ? { backgroundImage: `url(${props.img})` } : { backgroundImage: `url(${props.imgActive})` }}
        onClick={decideChosen}
        disabled={props.disabled}
      >
        <p className={styles.text}>{props.label}</p>
      </button>
    </div>
  );
});

export default PollResultCard;
