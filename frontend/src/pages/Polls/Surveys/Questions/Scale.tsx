import { useEffect, useState } from 'react';
import styles from './styles/Questions.module.css';
import Required from '../Required';
import { Options, Question, Answers, Answer } from '@/types';

type Props = {
  question: Question;
  disabled: boolean;
  setResponse: (arg: Answers[]) => void;
  response: Answers[];
};

const Scale = (props: Props) => {
  const item = props.question;
  const [answerId, setAnswerId] = useState('');
  const [answerValue, setAnswerValue] = useState('');
  const [answer, setAnswer] = useState<{
    questionId: string | number;
    text: string;
    answer: Answer[];
  }>({ questionId: item.id, text: item.text, answer: [] });

  useEffect(() => {
    if (answerId !== '') {
      setAnswer({ ...answer, answer: [{ value: answerValue, id: answerId }] });
    }
  }, [answerId]);

  useEffect(() => {
    const matchIndex = props.response.findIndex((el: { questionId: string | number | undefined; text: string; answer: Answer[] }) => el.questionId === answer.questionId);
    if (answer.answer.length > 0) {
      if (props.response.length === 0 || matchIndex < 0) {
        props.setResponse([...props.response, answer]);
      } else {
        const newResponse = props.response.map((el: { questionId: string | number | undefined; text: string; answer: Answer[] }) => {
          if (el.questionId === answer.questionId) {
            el = answer;
          }
          return el;
        });
        props.setResponse(newResponse);
      }
    }
  }, [answer]);

  return (
    <div className={styles.question_container}>
      <span className={styles.question_label}>{item.text}</span>
      <Required required={item.required} decor={false} />
      <p className={styles.question_description} style={item.description ? {} : { display: 'none' }}>
        {item.description}
      </p>
      <div className={styles.scale_container}>
        {item.options?.map((item: Options) => {
          return (
            <label className={props.disabled ? `${styles.scale_item} ${styles.scale_item_disabled}` : `${styles.scale_item}`} key={item.id}>
              <input
                className={props.disabled ? `${styles.scale_input} ${styles.scale_input_disabled}` : `${styles.scale_input}`}
                type="radio"
                id={item.id}
                name="scale_btn"
                value={item.id}
                disabled={props.disabled ? true : false}
                onChange={(e) => {
                  setAnswerId(e.target.value);
                  setAnswerValue(item.value);
                }}
              />
              <span className={styles.scale_label}>{item.value}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default Scale;
