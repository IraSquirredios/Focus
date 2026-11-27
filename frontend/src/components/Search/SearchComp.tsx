import styles from './Search.module.css';

type Props = {
  setOpen: (arg: boolean) => void;
};

const SearchComp = (props: Props) => {
  return (
    <button
      className={styles.search_comp_btn}
      onClick={() => props.setOpen(true)}
    />
  );
};

export default SearchComp;
