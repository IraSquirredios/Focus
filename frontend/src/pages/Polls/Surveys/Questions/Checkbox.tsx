import { useEffect, useRef, useState } from 'react';
import styles from './styles/Questions.module.css';
import Required from '../Required';
import { Options, Question, Answers, Answer } from '@/types';

type Props = {
  question: Question;
  disabled: boolean;
  setResponse: (arg: Answers[]) => void;
  response: Answers[];
};

const Checkbox = (props: Props) => {
  const item = props.question;
  const [customAnswer, setCustomAnswer] = useState(false);
  const [customId, setCustomId] = useState('');
  const [customValue, setCustomValue] = useState('');
  const [values, setValues] = useState<Answer[]>([]);
  const [answer, setAnswer] = useState<{
    questionId: string | number;
    text: string;
    answer: Answer[];
  }>({ questionId: item.id, text: item.text, answer: [] });

  const textInputRef = useRef<HTMLInputElement>(null);

  const addValue = (id: string, value: string) => {
    const matchIndex = values.findIndex((element) => element.id === id);
    const matchCustom = values.findIndex((element) => element.id === customId);
    if (id === customId && matchCustom >= 0 && customAnswer) {
      const newValues = values.map((value) => {
        if (value.id === customId) {
          value.value = customValue;
        }
        return value;
      });
      setValues(newValues);
    }
    if (matchIndex < 0) {
      setValues([...values, { id: id, value: value }]);
    }
  };

  const removeValue = (id: string) => {
    const matchIndex = values.findIndex((element) => element.id === id);
    if (matchIndex >= 0) {
      setValues((prev) => prev.filter((_el, index) => index !== matchIndex));
    }
  };

  const checkCustom = (id: string, focus: boolean) => {
    if (!customAnswer) {
      setCustomAnswer(true);
      if (textInputRef.current) textInputRef.current.focus();
      setCustomId(id);
    } else if (!focus) {
      setCustomId('');
      setCustomValue('');
      setCustomAnswer(false);
    }
  };

  useEffect(() => {
    if (!customAnswer) {
      removeValue(customId);
    }
  }, [customAnswer]);

  useEffect(() => {
    setAnswer({ ...answer, answer: values });
  }, [values]);

  useEffect(() => {
    if (customAnswer) {
      addValue(customId, customValue);
    }
  }, [customValue]);

  useEffect(() => {
    const matchIndex = props.response.findIndex((el: { questionId: string | number | undefined; text: string; answer: Answer[] }) => el.questionId === answer.questionId);
    if (answer.answer.length > 0 && matchIndex < 0) {
      props.setResponse([...props.response, answer]);
    } else if (answer.answer.length === 0) {
      const filteredArray = props.response.filter((el: { questionId: string | number | undefined; text: string; answer: Answer[] }) => el.questionId !== answer.questionId);
      props.setResponse(filteredArray);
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
    <div className={styles.question_container}>
      <span className={styles.question_label}>{item.text}</span>
      <Required required={item.required} decor={false} />
      <p className={styles.question_description} style={item.description ? {} : { display: 'none' }}>
        {item.description}
      </p>
      {item.options?.map((item: Options) => {
        if (item.value === '' || item.value === null) {
          return (
            <div className={styles.check_text_container} key={item.id}>
              <label
                className={
                  customAnswer
                    ? `${styles.check_container} ${styles.check_container_checked}`
                    : props.disabled
                    ? `${styles.check_container} ${styles.check_container_disabled}`
                    : `${styles.check_container}`
                }
                style={{ /*width: '192px'*/ marginTop: '0' }}
              >
                <input
                  className={styles.check_input}
                  type="checkbox"
                  id={item.id}
                  name={item.id}
                  value={item.id}
                  onChange={(e) => {
                    checkCustom(item.id, false);
                    addValue(e.target.value, item.value);
                    removeValue(e.target.value);
                  }}
                  checked={customAnswer}
                  disabled={props.disabled}
                  required={props.question.required}
                />
                <span className={styles.check_fake}></span>
                <div className={styles.check_label}>Свой ответ</div>
              </label>
              <label htmlFor="" className={styles.check_text_label}>
                <input
                  onFocus={() => setCustomAnswer(true)}
                  type="text"
                  placeholder="Введите текст"
                  className={props.disabled ? `${styles.check_text_input} ${styles.check_text_input_disabled}` : `${styles.check_text_input}`}
                  ref={textInputRef}
                  disabled={props.disabled}
                  onChange={(e) => {
                    checkCustom(item.id, true);
                    setCustomValue(e.target.value);
                  }}
                  value={customValue}
                  required={props.question.required && customAnswer ? true : false}
                />
              </label>
            </div>
          );
        } else {
          return (
            <label className={props.disabled ? `${styles.check_container} ${styles.check_container_disabled}` : `${styles.check_container}`} key={item.id}>
              <input
                className={styles.check_input}
                type="checkbox"
                id={item.id}
                name={item.id}
                value={item.id}
                disabled={props.disabled}
                onChange={(e) => {
                  addValue(e.target.value, item.value);
                  removeValue(e.target.value);
                }}
                required={props.question.required}
              />
              <span className={styles.check_fake}></span>
              <div className={styles.check_label}>{item.value}</div>
            </label>
          );
        }
      })}
    </div>
  );
};

export default Checkbox;
