import styles from './styles/Questions.module.css';
import { useState, useEffect } from 'react';
import { Options, Question, Answers, Answer } from '@/types';
import Required from '../Required';

type Props = {
  question: Question;
  disabled: boolean;
  setResponse: (arg: Answers[]) => void;
  response: Answers[];
};

const Radio = (props: Props) => {
  const item = props.question;
  const questionId = item.id;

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
      {item.options?.map((item: Options) => {
        return (
          <label className={props.disabled ? `${styles.radio_container} ${styles.radio_container_disabled}` : `${styles.radio_container}`} key={item.id}>
            <input
              className={styles.radio_input}
              type="radio"
              id={item.id.toString()}
              name={questionId.toString()}
              value={item.id.toString()}
              disabled={props.disabled}
              onChange={(e) => {
                setAnswerId(e.target.value);
                setAnswerValue(item.value);
              }}
            />
            <span className={styles.radio_fake}></span>
            <div className={styles.radio_label}>{item.value}</div>
          </label>
        );
      })}
    </div>
  );
};

export default Radio;
