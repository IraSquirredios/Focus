import styles from './UtilityParts.module.css';

type Props = {
  id: string | number;
  active: boolean;
  setActive: (a: boolean) => void;
  styleRight?: string;
};

const Toggle = (props: Props) => {
  const handleToggle = () => {
    props.active ? props.setActive(false) : props.setActive(true);
  };

  return (
    <div
      className={styles.toggle_container}
      style={props.styleRight ? { right: props.styleRight } : {}}
    >      
      <input 
        type="checkbox"
        id={props.id.toString()}
        className={styles.toggle_input}
        checked={props.active}
        onChange={handleToggle}
      />
      <label 
        htmlFor={props.id.toString()}
        className={styles.toggle_label}
      ></label>
    </div>
  );
};

export default Toggle;
