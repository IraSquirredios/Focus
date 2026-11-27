import styles from './Sections.module.css';
import Survey from '../../Surveys/Survey';

const Preview = () => {
  return (
    <div className={styles.container}>
      <Survey preview={true} />
    </div>
  );
};

export default Preview;
