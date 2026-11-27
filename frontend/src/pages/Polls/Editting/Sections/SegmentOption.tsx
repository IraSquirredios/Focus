import { useEffect, useState, useRef } from 'react';
import { changeSegmentationOption, deleteSegmentationOption } from '@/store/slices/templateEditSlice';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { SegmentationOptions } from '@/types';
import styles from './Sections.module.css';

type Props = {
  questionId: string | number;
  item: SegmentationOptions;
  active?: boolean;
  inFocus: boolean;
};

const SegmentOption = (props: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const [value, setValue] = useState<string>(props.item.value);
  const savedInfo = useAppSelector((s) => s.templateEdit.segmentationQuestions);
  const savedQuestion = savedInfo.filter((el) => el.id === props.questionId)[0];
  const questionIndex = savedInfo.indexOf(savedQuestion);
  const optionIndex = savedQuestion?.options?.indexOf(props.item);
  const dispatch = useAppDispatch();

  useEffect(() => {
    props.inFocus && inputRef.current ? inputRef.current.focus() : {};
  }, []);

  const deleteOption = () => {
    dispatch(deleteSegmentationOption({ questionIndex: questionIndex, optionIndex: optionIndex }));
  };

  useEffect(() => {
    if (savedQuestion) {
      dispatch(
        changeSegmentationOption({ questionIndex: questionIndex, optionIndex: optionIndex, text: value })
      )
    }
  }, [value]);

  return (
    <div key={props.item.id} className={styles.segment_option}>
      <div className={styles.segment_mock_radio}></div>
      <input 
        ref={inputRef}
        type="text"
        value={value}
        disabled={!props.active}
        className={styles.segment_input}
        onChange={(e) => setValue(e.target.value)}
      />
      <button
        disabled={!props.active}
        className={styles.segment_close_btn}
        onClick={deleteOption}
      ></button>
    </div>
  );
};

export default SegmentOption;
