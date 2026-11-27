import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useAppSelector } from '@/hooks';
import { getDataFromLocalStorage } from '@/utils';
import { Answers, Question, Report, EditPollInfo } from '@/types';
import { Text, TextArea, Checkbox, Scale, Radio, Select } from './Questions/index';
import { Loading } from '../UtilityParts';
import FinalPopup from '../Editting/FinalPage';
import Required from './Required';
import SurveyNotActive from './SurveyNotActive';
import styles from './Survey.module.css';

type Props = {
  preview?: boolean;
  template?: boolean;
};

const Survey = (props: Props) => {
  const savedInfo = useAppSelector((s) => s.templateEdit);
  const urlTemplateId = useParams().templateId;
  const urlParams = useParams().id || urlTemplateId;
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid');
  const exid = searchParams.get('exid');
  const assessment = searchParams.get('assessment');
  const currentDate = new Date();
  const [combinedQuestions, setCombinedQuestions] = useState<Question[]>([]);
  const [requiredQuestions, setRequiredQuestions] = useState<(string | number | undefined)[]>([]);
  const [pollId, setPollId] = useState<string | null>('');
  const [report, setReport] = useState<Report>(
    { pollId: '', answers: [], userId: null, assessorId: null, externalId: null }
  );
  const [response, setResponse] = useState<Answers[]>([]);
  const [templateInfo, setTemplateInfo] = useState<EditPollInfo>();
  const [dateStatus, setDateStatus] = useState<string>('');
  const [send, setSend] = useState<boolean>(false);
  const [finalActive, setFinalActive] = useState<boolean>(false);
  const [userId, setUserId] = useState<string>('');
  const [assessorId, setAssessorId] = useState<string>('');

  const profile = getDataFromLocalStorage('profile');

  let dateStart: Date | null;
  let dateEnd: Date | null;

  const checkDate = () => {
    if (props.preview) {
      setDateStatus('active');
      return;
    }
    if (dateStart) {
      if (currentDate.getTime() < dateStart.getTime()) setDateStatus('planned');
      else setDateStatus('active');
      if (dateEnd) {
        if (currentDate.getTime() > dateEnd.getTime()) setDateStatus('finished');
      }
    }
    if (dateEnd) {
      if (currentDate.getTime() > dateEnd.getTime()) setDateStatus('finished');
    }
  };

  useEffect(() => {
    if (savedInfo && props.preview && !props.template) {
      setTemplateInfo(savedInfo);
    } else if (urlParams) {
      localStorage.setItem('templateId', urlParams);
      setPollId(urlParams);
    }
  }, [savedInfo, props.preview, props.template, urlParams]);


  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : null;
  };

  const generateId = () => {
    const s4 = () => {
      return Math.floor((1 + Math.random()) * 0x10000)
        .toString(16)
        .substring(1);
    };
    
    return 'ss-s-s-s-sss'.replace(/s/g, s4);
  };

  const makeIds = () => {
    const qsUserId = uid;
    const qsAssessment = assessment === 'EXPERT';
    let lsProfileId = profile.profile_id ? profile.profile_id : '';
    let lsUserId = localStorage.getItem('userId') ? localStorage.getItem('userId') : '';
    // генерация идентификтора
    if (!lsProfileId && !lsUserId) {
      if (!qsUserId && qsAssessment) {
        lsProfileId = generateId();

        const updatedProfile = {
          ...profile,
          profile_id: lsProfileId,
        };

        localStorage.setItem('profile', JSON.stringify(updatedProfile));
      }
      if (qsUserId && !qsAssessment) {
        lsUserId = qsUserId;
        setUserId(lsUserId);
      }
    }
    // формируем userId
    if (qsUserId) {
      setUserId(qsUserId);
    } else {
      if (lsProfileId) {
        setUserId(lsProfileId);
      } else {
        setUserId(lsUserId ? lsUserId : '');
      }
    }
    // формируем assessorId
    if (qsAssessment) {
      if (!lsProfileId && lsUserId) {
        setAssessorId(lsUserId);
      } else {
        setAssessorId(lsProfileId ? lsProfileId : '');
      }
    } else {
      if (qsUserId) {
        if (!lsProfileId && lsUserId) {
          setAssessorId(lsUserId);
        } else {
          setAssessorId(lsProfileId ? lsProfileId : '');
        }
      }
    }
  };

  useEffect(() => {
    if (templateInfo) {
      dateStart = templateInfo.dateStart ? new Date(templateInfo.dateStart) : null;
      dateEnd = templateInfo.dateEnd ? new Date(templateInfo.dateEnd) : null;
      checkDate();

      if (templateInfo.segmentationQuestions) {
        setCombinedQuestions(
          templateInfo.segmentationQuestions
          .filter(q => !q.disabled)
          .concat(templateInfo.questions)
        );
      } else {
        setCombinedQuestions(templateInfo.questions);
      }

      const requiredArray = combinedQuestions.filter((q) => q.required).map((q) => q.id);
      setRequiredQuestions(requiredArray);
      const rgbColor = hexToRgb(templateInfo.themeColor);

      if (rgbColor) {
        document.documentElement.style.setProperty('--survey-color-full', templateInfo.themeColor);
        document.documentElement.style.setProperty('--survey-color', `${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}`);
      } else {
        document.documentElement.style.setProperty('--survey-color-full', '#7589b1');
        document.documentElement.style.setProperty('--survey-color', `117, 137, 177`);
      }

      makeIds();
    }
  }, [templateInfo]);

  useEffect(() => {
    if (combinedQuestions.length <= 0) return;

    const requiredArray = combinedQuestions.filter((q) => q.required).map((q) => q.id);
    setRequiredQuestions(requiredArray);
  }, [combinedQuestions]);

  useEffect(() => {
    if (pollId) {
      setReport({ pollId: pollId, templateId: templateInfo?.templateId, userId: userId, assessorId: assessorId, externalId: exid, answers: response });
    }
  }, [response]);

  useEffect(() => {
    if (report.answers.length > 0) {
      checkRequired(report, requiredQuestions);
    }
  }, [report, requiredQuestions]);

  useEffect(() => {
    if (requiredQuestions.length > 0) {
      checkRequired(report, requiredQuestions);
    }
  }, [report, requiredQuestions]);

  const checkRequired = (
    answers: { pollId: string; answers: Answers[] },
    requiredQs: (string | number | undefined)[]
  ) => {
    // если нет обяз вопросов
    if (requiredQs.length === 0) setSend(true);

    // все айди ответов
    const answerIds = answers.answers.map((answer) => {
      return answer.questionId;
    });
    // все ли обяз вопросы отвечены
    const result: boolean[] = [];
    requiredQs.forEach((id) => {
      result.push(answerIds.includes(id));
    });
    if (result.includes(false) || result.length === 0) setSend(false);
    else setSend(true);
  };

  return (
    <>
      {!templateInfo ? (
        <Loading text="Загрузка" whiteBackground={true} />
      ) : dateStatus !== 'active' ? (
        <SurveyNotActive dateStatus={dateStatus} dateStart={templateInfo.dateStart} />
      ) : (
        <div className={styles.container}>
          <main className={styles.main} style={props.preview ? { marginTop: 0, maxWidth: '1172px' } : {}}>
            <h1 className={styles.heading}>{templateInfo.pollName || ''}</h1>
            <p style={templateInfo.pollDescription ? {} : { display: 'none' }} className={styles.description}>
              {templateInfo.pollDescription}
            </p>
            <div className={styles.divider}></div>
            <form className={styles.form}>
              <ul className={styles.form_list}>
                {combinedQuestions.map((question) => {
                  return (
                    <li className={styles.form_item} key={question.id}>
                      {question.type === 'text' ? (
                        <Text question={question} disabled={props.preview ? true : false} response={response} setResponse={setResponse} />
                      ) : question.type === 'textarea' ? (
                        <TextArea setResponse={setResponse} response={response} question={question} disabled={props.preview ? true : false} />
                      ) : question.type === 'radio' ? (
                        <Radio question={question} disabled={props.preview ? true : false} setResponse={setResponse} response={response} />
                      ) : question.type === 'check' ? (
                        <Checkbox question={question} disabled={props.preview ? true : false} setResponse={setResponse} response={response} />
                      ) : question.type === 'select' ? (
                        <Select question={question} disabled={false} response={response} setResponse={setResponse} />
                      ) : question.type === 'scale' ? (
                        <Scale question={question} disabled={props.preview ? true : false} setResponse={setResponse} response={response} />
                      ) : (
                        <div></div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <button className={styles.btn} disabled={!send} type="button">
                Отправить
              </button>
              <p className={styles.btn_text}>Вы не можете завершить опрос, пока не ответите на все обязательные вопросы. Пожалуйста, вернитесь к опросу и ответьте на вопросы с пометкой</p>
              <div className={styles.required_container}>
                <Required required={true} decor={true} />
              </div>
            </form>
          </main>
          <FinalPopup
            active={finalActive}
            setActive={setFinalActive}
            heading={templateInfo.finalHeading}
            description={templateInfo.finalDescription}
            color={templateInfo.themeColor}
          />
        </div>
      )}
    </>
  );
};

export default Survey;
