import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  addFinalDescription,
  addFinalHeading,
  addPollDescription,
  addPollName,
  addQuestions,
  addTemplateId,
  addThemeColor,
  addAdminHeading,
  addAdminDescription,
  addDateStart,
  addDateEnd,
  setSegmentation,
  changeSegmentExperience,
  changeSegmentTeams,
  setPollId
} from '@/store/slices/templateEditSlice';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { LoadingPage } from '@/components';
import { department, workPeriod } from '@/data/segmentQuestions.data';
import { Template, EditPollInfo, EditPageInfo } from '@/types';
import { editingConfig } from './EditingConfig';
import EditHeader from './EditHeader';
import EditSideBar from './EditSideBar';
import styles from './styles/Editting.module.css';

type Props = {
  mode: string;
  templateInfo?: Template;
  pollInfo?: EditPollInfo;
};

const EditPage = (props: Props) => {
  const { mode } = useParams();
  const [sideSmall] = useState<boolean>(true);
  const [editPage, setEditPage] = useState<string>(editingConfig[0].section);
  const [ready, setReady] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [pollIdLocal, setPollIdLocal] = useState<string>('');
  const [hasChanged, setHasChanged] = useState<boolean>(false);
  const [pageInfo, setPageInfo] = useState<EditPageInfo>();
  const templateEditInfo = useAppSelector((s) => s.templateEdit);
  const segmentTeams = useAppSelector((s) => s.templateEdit.isSegmentTeams);
  const segmentExperience = useAppSelector((s) => s.templateEdit.isSegmentExperience);
  const templateInfo = props.templateInfo;
  const pollInfo = props.pollInfo;
  const dispatch = useAppDispatch();

  const callComponent = () => {
    if (!pageInfo) return;

    const props = {
      error: error,
      setError: setError,
      hasChanged: hasChanged,
      templateInfo: templateInfo,
      pollInfo: pollInfo,
      department: department,
      workPeriod: workPeriod,
      mode: mode,
      setHasChanged: setHasChanged
    };
    return pageInfo.info.page({ ...props });
  };


  useEffect(() => {
    const currentInfo = editingConfig.find((el) => el.section === editPage);

    if (!currentInfo) return;

    setPageInfo(currentInfo);
  }, [editPage]);

  useEffect(() => {
    const teams =
      templateEditInfo.segmentationQuestions
        .filter((el) => el.id === 100).length > 0
          ? templateEditInfo.segmentationQuestions.find((el) => el.id === 100)
          : department;

    const expirience = 
      templateEditInfo.segmentationQuestions
        .filter((el) => el.id === 200).length > 0
          ? templateEditInfo.segmentationQuestions.find((el) => el.id === 200)
          : workPeriod;

    if (teams && expirience) {
      if (segmentExperience && segmentTeams) {
        dispatch(setSegmentation({ array: [teams, expirience] }));
      } else if (segmentExperience) {
        dispatch(setSegmentation({ array: [expirience] }));
      } else if (segmentTeams) {
        dispatch(setSegmentation({ array: [teams] }));
      } else {
        dispatch(setSegmentation({ array: [] }));
      }
    }
  }, [segmentTeams, segmentExperience]);

  useEffect(() => {
    if (!hasChanged) return;
    const handleOnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      return (event.returnValue = '');
    };

    window.addEventListener('beforeunload', handleOnBeforeUnload, { capture: true });

    return () => {
      window.removeEventListener('beforeunload', handleOnBeforeUnload, { capture: true });
    };
  }, [hasChanged]);

  useEffect(() => {
    setHasChanged(true);
    if (templateInfo !== undefined) {
      dispatch(addQuestions({ questions: templateInfo.questions }));
      dispatch(addPollName({ pollName: templateInfo.templateName }));
      dispatch(addPollDescription({ pollDescription: templateInfo.templateDescription }));
      dispatch(
        addFinalHeading({
          finalHeading: 'Спасибо за участие в опросе. Нам было важно узнать ваше мнение. Страницу можно закрывать'
        })
      );
      dispatch(
        addFinalDescription({
          finalDescription:
            'Вы можете принять участие в других опросах нашей компании. Для этого перейдите на доску “опросы” в таск-трекере и найдите опрос, в котором вы не принимали участие. С заботой о вас, команда HR-специалистов'
        })
      );
      dispatch(addThemeColor({ themeColor: '#7589B1' }));
    }
  }, [templateInfo]);

  useEffect(() => {
    if (pollInfo !== undefined) {
      setPollIdLocal(pollInfo.id);
      dispatch(setPollId(pollInfo.id));
      dispatch(addTemplateId({ templateId: pollInfo.templateId }));
      dispatch(addAdminHeading({ adminHeading: pollInfo.adminHeading }));
      dispatch(addAdminDescription({ adminDescription: pollInfo.adminDescription }));
      dispatch(addQuestions({ questions: pollInfo.questions }));
      dispatch(addPollName({ pollName: pollInfo.pollName }));
      dispatch(addPollDescription({ pollDescription: pollInfo.pollDescription }));
      dispatch(addFinalHeading({ finalHeading: pollInfo.finalHeading }));
      dispatch(
        addFinalDescription({
          finalDescription: pollInfo.finalDescription
        })
      );
      dispatch(addThemeColor({ themeColor: pollInfo.themeColor }));
      dispatch(addDateStart({ dateStart: pollInfo.dateStart }));
      dispatch(addDateEnd({ dateEnd: pollInfo.dateEnd }));
      dispatch(changeSegmentExperience(pollInfo.isSegmentExperience));
      dispatch(changeSegmentTeams(pollInfo.isSegmentTeams));

      const allSegments = [
        { ...department }, 
        { ...workPeriod }
      ];

      const mergedSegments = allSegments.map(segment => {
        const savedSegment = pollInfo.segmentationQuestions?.find((s) => s.id === segment.id);

        if (savedSegment) {
          return { ...savedSegment, disabled: false };
        } else {
          return { ...segment, disabled: true };
        }
      });

      dispatch(setSegmentation({ array: mergedSegments }));
      setReady(true);
    }
  }, [pollInfo, dispatch]);
 

  const checkIfError = () => {
    if (editPage === 'Info' && !templateEditInfo.adminHeading.replace(/\s+/g, '')) return true;
    else return false;
  };

  return (templateInfo || (pollInfo && ready)) && pageInfo ? (
    <div className={styles.container}>
      <EditHeader
        mode={mode || ''}
        sideSmall={sideSmall}
        save={mode === 'create' ? 'Создать опрос' : 'Сохранить изменения'}
        nextLink={pageInfo.info.nextLink}
        setPage={setEditPage}
        pollId={pollIdLocal}
        hasChanged={hasChanged}
        setHasChanged={setHasChanged}
        error={error}
      />
      <EditSideBar 
        mainSideSmall={sideSmall}
        page={editPage}
        setPage={setEditPage}
        error={error}
        setError={setError}
      />
      <main 
        className={!sideSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}
        style={editPage === 'Segmentation' || editPage === 'Preview' ? { height: '100%' } : {}}
      >
        <form action="" onChange={() => setHasChanged(true)}>
          {templateInfo || (pollInfo && ready) ? callComponent() : <></>}
        </form>

        <div className={styles.btn_container}>
          <button
            disabled={!pageInfo.info.prevLink}
            className={styles.header_btnNext}
            onClick={() => {
              setEditPage(pageInfo.info.prevLink);
            }}
          >
            Назад
          </button>
          <button
            disabled={!pageInfo.info.nextLink}
            className={styles.header_btnNext}
            onClick={() => {
              const err = checkIfError();
              setError(err);
              if (!err) setEditPage(pageInfo.info.nextLink);
            }}
          >
            Далeе
          </button>
        </div>
      </main>
    </div>
  ) : (
    <LoadingPage />
  );
};

export default EditPage;
