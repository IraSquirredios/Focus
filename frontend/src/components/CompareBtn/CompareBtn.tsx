import { useEffect, useState } from 'react';
import styles from './CompareBtn.module.css';
import { useNavigate } from 'react-router-dom';

const CompareBtn = () => {
  const [empsToCompare, setEmpsToCompare] = useState<string[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // if (!localStorage.getItem('employeesToCompare')) return;

    const checkLocalStoarge = () => {
      const empsString = localStorage.getItem('employeesToCompare');
      const employees = empsString?.split(',');
      employees ? setEmpsToCompare(employees) : {};
    };
    checkLocalStoarge();
    window.addEventListener('storage', checkLocalStoarge);
    return () => {
      window.removeEventListener('storage', checkLocalStoarge);
    };
  }, []);

  const handleCompare = () => {
    navigate(`/employees/comparison/${empsToCompare.join(',')}`);
  };

  return empsToCompare.length ? (
    <div className={styles.container}>
      <button className={styles.btn} onClick={handleCompare}>
        Сравнить
      </button>
      <div className={styles.count}>{empsToCompare.length <= 9 ? empsToCompare.length : '9+'}</div>
    </div>
  ) : (
    <></>
  );
};

export default CompareBtn;
