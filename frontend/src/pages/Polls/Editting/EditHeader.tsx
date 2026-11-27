import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPoll, editPoll } from '@/requests';
import { useAppSelector } from '@/hooks';
import { EditPollInfo } from '@/types';
import { Save, Publish } from './Popups/index';
import styles from './styles/Editting.module.css';

type Props = {
  mode: string;
  currentPage?: string;
  sideSmall: boolean;
  nextLink?: string;
  save: string;
  setPage?: (arg: string) => void;
  heading?: string;
  paragraph?: string;
  pollId?: string;
  hasChanged: boolean;
  setHasChanged?: (arg: boolean) => void;
  error?: boolean;
};

const EditHeader = (props: Props) => {
  const templateEditInfo = useAppSelector((s) => s.templateEdit);
  const error = useAppSelector((s) => s.error.dateError);
  const [publishActive, setPublishActive] = useState<boolean>(false);
  const [saveActive, setSaveActive] = useState<boolean>(false);
  const [newPollId, setNewPollId] = useState<string>('');
  const templateId = localStorage.getItem('templateId');
  const POLL_PATH = '/poll';
  const navigate = useNavigate();

  const currentBtn = getCurrentAction();
  const isBtnDisabled = props.mode !== 'preview' && !templateEditInfo.adminHeading;
  const isFormValid = !error &&
    templateEditInfo.segmentationQuestions.every(q => 
      q.disabled || (q.options.length > 0 && q.options.every(opt => opt.value.trim() !== ''))
);

  const createNewPoll = async (editInfo: EditPollInfo) => {
    const pollData = {
      ...editInfo,
      segmentationQuestions: editInfo.segmentationQuestions.filter(q => !q.disabled)
    };

    try {
      const result = await createPoll(pollData);
      
    if (result && templateEditInfo.dateStart) {
        setNewPollId(result.data[0].id);
      } else {
        setSaveActive(true);
        props.setHasChanged ? props.setHasChanged(false) : {};
      }
    } catch (error) {
      console.error("Ошибка при создании опроса: ", error);
    }
  };

  const editThisPoll = async (editInfo: EditPollInfo) => {
    if (!props.pollId) return;

    const pollData = {
      ...editInfo,
      segmentationQuestions: editInfo.segmentationQuestions.filter(q => !q.disabled)
    };

    try {
      const result = await editPoll(pollData, props.pollId);

      if (result) {
        setSaveActive(true);
        props.setHasChanged ? props.setHasChanged(false) : {};
      }
    } catch (error) {
      console.error("Ошибка при редактировании опроса: ", error);
    }
  };

  function getCurrentAction() {
    if (props.mode === 'preview' && templateId) {
      return {
        heading: `Опрос «${props.heading}»`,
        label: 'Использовать этот шаблон',
        action: () => navigate(`${POLL_PATH}/create/${templateId}`)
      };
    }
    
    if (props.mode === 'edit' && props.pollId) {
      return {
        heading: 'Режим редактирования опроса',
        label: 'Сохранить изменения',
        action: () => editThisPoll(templateEditInfo)
      };
    }

    return {
      heading: 'Режим создания опроса',
      label: !templateEditInfo.dateStart ? 'Сохранить как черновик' : 'Создать опрос',
      action: () => createNewPoll(templateEditInfo)
    };
  }

  useEffect(() => {
    if (newPollId !== '') {
      setPublishActive(true);
    }
  }, [newPollId]);

  return (
    <header className={styles.header}>
      <div className={styles.header_container}>
        <h1 className={styles.header_heading}>{currentBtn.heading}</h1>
        <div className={styles.header_btns_container}>
          <button 
            className={styles.header_btnSave}
            onClick={currentBtn.action}
            disabled={isBtnDisabled || !isFormValid}
          >
            {currentBtn.label}
          </button>
        </div>
      </div>
      {newPollId
        ? <Publish 
            active={publishActive}
            setActive={setPublishActive}
            newPollId={newPollId}
            mode={props.mode}
          />
        : <></>}
      <Save 
        active={saveActive}
        setActive={setSaveActive}
        mode={props.mode}
      />
    </header>
  );
};

export default EditHeader;
