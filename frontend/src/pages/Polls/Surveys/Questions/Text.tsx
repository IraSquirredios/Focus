import { useEffect, useState } from 'react';
import styles from './styles/Questions.module.css';
import { Question, Answers, Answer } from '@/types';
import Required from '../Required';

type Props = {
  question: Question;
  disabled: boolean;
  setResponse: (arg: Answers[]) => void;
  response: Answers[];
};
const Text = (props: Props) => {
  const item = props.question;
  const [value, setValue] = useState('');
  const [id, setId] = useState('');
  // const [active, setActive] = useState(true);
  const [answer, setAnswer] = useState<{
    questionId: string | number;
    text: string;
    answer: Answer[];
  }>({ questionId: item.id, text: item.text, answer: [] });

  useEffect(() => {
    if (id) {
      addValue(id, value.trim());
    }
  }, [value]);

  const addValue = (id: string, value: string) => {
    if (value !== '') {
      setAnswer({ ...answer, answer: [{ id: id, value: value }] });
    } else {
      const filteredArray = props.response.filter((el: { questionId: string | number | undefined; text: string; answer: Answer[] }) => el.questionId !== answer.questionId);
      props.setResponse(filteredArray);
    }
  };

  useEffect(() => {
    const matchIndex = props.response.findIndex((el: { questionId: string | number | undefined; text: string; answer: Answer[] }) => el.questionId === answer.questionId);
    if (answer.answer.length > 0 && matchIndex < 0) {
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
  }, [answer]);

  return (
    <label className={styles.question_container}>
      <span className={styles.question_label}>{item.text}</span>
      <Required required={item.required} decor={false} />
      <p className={styles.question_description} style={item.description ? {} : { display: 'none' }}>
        {item.description}
      </p>
      <input
        className={styles.text_input}
        type="text"
        placeholder={value ? value : 'Введите текст'}
        // style={small ? { marginTop: '4px', marginBottom: '32px' } : {}}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setId(`${item.id}-1`);
        }}
        disabled={props.disabled}
      />
    </label>
  );
};

export default Text;
