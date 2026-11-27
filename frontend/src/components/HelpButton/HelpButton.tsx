import { useNavigate } from "react-router-dom";
import styles from './HelpButton.module.css';


const HelpButton = () => {
  const navigate = useNavigate();

  return (
    <button
      title="справка"
      className={styles.button_help}
      onClick={() => navigate('/help')}
    />
  );
};

export default HelpButton;
