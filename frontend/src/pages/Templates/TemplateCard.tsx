import styles from './Templates.module.css';
import { Template } from '@/types';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { numWords } from '../Polls/UtilityParts/Functions';

type Props = {
  template: Template;
  index: number;
};

const TemplateCard = (props: Props) => {
  const item = props.template;
  const navigate = useNavigate();

  const [hover, setHover] = useState(false);
  const [questions, setQuestions] = useState('');

  useEffect(() => {
    setQuestions(numWords(item.questions.length, ['вопрос', 'вопроса', 'вопросов']));
  }, []);

  const handleClick = (id: string) => {
    localStorage.setItem('templateId', id);
    navigate(`/poll/preview/${id}`);
  };

  return (
    <li className={styles.links_list_item} key={item.id} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {!hover ? (
        <div className={styles.non_hover_container}>
          <div className={styles.questions_amount}>{`${item.questions.length} ${questions}`}</div>
          <img src={`/imgs/template-imgs/template-${props.index}.png`} alt="иллюстрация к опросу" className={styles.img} />
          <h4 className={styles.template_heading}>{item.templateName}</h4>
          <p className={styles.template_description}>{item.templateDescription}</p>
        </div>
      ) : (
        <div className={styles.hover_container}>
          <h4 className={styles.template_heading}>{item.templateName}</h4>
          <p className={styles.template_description}>{item.templateDescription}</p>
          <button className={styles.template_btn} onClick={() => handleClick(item.id)}>
            Подробнее
          </button>
        </div>
      )}
    </li>
  );
};

export default TemplateCard;
