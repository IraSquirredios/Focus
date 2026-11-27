import { useEffect, useState } from 'react';
import styles from './BackToTopBtn.module.css';

const BackToTopBtn = () => {
  const [active, setActive] = useState(false);

  useEffect(() => {
    window.addEventListener('scroll', () => {
      if (scrollY > 100) setActive(true);
      else setActive(false);
    });
  }, []);

  const backToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return active && <button className={styles.btn} onClick={backToTop}></button>;
};

export default BackToTopBtn;
