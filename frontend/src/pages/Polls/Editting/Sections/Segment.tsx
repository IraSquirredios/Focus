import { useEffect, useState } from 'react';
import { addSegmentationOption, updateQuestionStatus } from '@/store/slices/templateEditSlice';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { SegmentationQuestion } from '@/types';
import SegmentOption from './SegmentOption';
import Toggle from '../../UtilityParts/Toggle';
import styles from './Sections.module.css';

type Props = {
  segmentNumber: number;
  info: SegmentationQuestion;
  mode: string;
  setHasChanged: (arg: boolean) => void;
  setSegment: (arg: boolean) => void;
};

const Segment = (props: Props) => {
  const savedInfo = useAppSelector((s) => s.templateEdit.segmentationQuestions);
  const savedQuestion = savedInfo.find((el) => el.id === props.info.id);
  const questionIndex = savedInfo.indexOf(savedQuestion!);
  const [inFocus, setInfocus] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const isActive = savedQuestion ? !savedQuestion.disabled : true;
  const dispatch = useAppDispatch();

  const addOption = () => {
    if (savedQuestion) {     
      dispatch(addSegmentationOption({
        questionIndex: questionIndex,
        option: { value: '', id: `${savedQuestion.id}-${savedQuestion.options.length + 10}` }
      }));

      setInfocus(true);
    }
  };

  const handleToggle = (value: boolean) => {
    dispatch(updateQuestionStatus({ 
      id: props.info.id, 
      disabled: !value 
    }));

    props.setHasChanged(true);
  };

  useEffect(() => {
  const isActive = savedQuestion ? !savedQuestion.disabled : true;
  
  if (!isActive) {
    setError(false);
    return;
  }

  const hasNoOptions = !savedQuestion?.options || savedQuestion.options.length === 0;
  const hasEmptyValues = savedQuestion?.options.some(opt => opt.value.trim() === '');

  setError(hasNoOptions || hasEmptyValues as boolean);
}, [savedQuestion, savedQuestion?.options]);

  return (
    <article className={styles.segment_container} style={isActive ? {} : { opacity: '0.55' }}>
      <Toggle 
        id={props.info.id}
        active={isActive}
        setActive={handleToggle}
        styleRight="20px"
      />
      <h3 className={styles.segment_heading} style={{ opacity: '1' }}>
        {`Сегмент ${props.segmentNumber} "${props.info.text.split(' ').slice(-1)[0]}"`}
      </h3>
      <h5 className={styles.segment_subheading}>Вопрос:</h5>
      <h4 className={styles.segment_question_heading}>{props.info.text}</h4>
      <h5 className={styles.segment_subheading}>Варианты ответа:</h5>
      {isActive ? (
        savedQuestion?.options?.map((item, index) => {
          return (
            <SegmentOption
              key={item.id}
              item={item}
              active={isActive !== undefined ? isActive : false}
              questionId={props.info.id}
              inFocus={index === savedQuestion.options.length - 1 && inFocus ? true : false}
            />
          );
        })
      ) : (
        <div></div>
      )}
      <div className={styles.segment_option}>
        <div className={styles.segment_mock_radio}></div>
        <button 
          type="button"
          className={styles.segment_add_option}
          disabled={!isActive}
          onClick={addOption}
        >
          Добавить вариант ответа
        </button>
      </div>

      {error &&
        <p className={styles.error}>
          {!savedQuestion?.options.length 
            ? 'Добавьте хотя бы один вариант ответа' 
            : 'Варианты ответа не могут быть пустыми'}
        </p>
      }
    </article>
  );
};

export default Segment;
