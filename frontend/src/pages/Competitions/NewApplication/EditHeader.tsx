/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationActions, IApplicationStore } from '@/store/slices/application/application.store';
import { validateApplication } from '@/store/slices/application/application.validation';
import { patchApplication, patchApplicationTaskStatus, postApplication } from '@/requests';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { useFetchCompetition } from '@/customHooks/useFetchCompetition';
import { countFilledFields, getDataFromLocalStorage } from '@/utils';
import { ICompetition, Organization } from '@/types';
import Alert from '@/components/Alert/Alert';
import styles from './styles/Editting.module.css';

type Props = {
  mode: string;
  competition?: ICompetition;
  currentPage?: string;
  sideSmall: boolean;
  nextLink?: string;
  save: string;
  setPage?: (arg: string) => void;
  heading?: string;
  error?: boolean;
  loading: boolean;
  setLoading: (arg: boolean) => void;
  onValidationError?: (arg: Partial<Record<keyof IApplicationStore, string>>) => void;
};

const EditHeader = ({ competition, loading, setLoading, onValidationError, mode }: Props) => {
  const { application, items } = useAppSelector((state) => state.application);
  const [sendAlertActive, setSendAlertActive] = useState<boolean>(false);
  const [saveAlertActive, setSaveAlertActive] = useState<boolean>(false);
  const [successAlertActive, setSuccessAlertActive] = useState<boolean>(false);
  const [attentionAlertActive, setAttentionAlertActive] = useState<boolean>(false);
  const [errorAlertActive, setErrorAlertActive] = useState<boolean>(false);
  const [hasChanged, setHasChanged] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [newAppId, setNewAppId] = useState<string>('');
  const { id, appId } = useParams();
  const { fetchApplications, fetchCompetition } = useFetchCompetition({ questId: id });
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const orgsFromLS: Organization[] = getDataFromLocalStorage('organizations');
  const orgId = orgsFromLS?.[0].organization_id;

  const isFirstRender = useRef<boolean>(true);
  const isSavingRef = useRef<boolean>(false);
  const isApplicationInitializedRef = useRef<boolean>(false);
  const lastSavedCountRef = useRef<number>(0);
  const filledFieldsCount = 3;
  const timeInterval = 3 * 60 * 1000;

  const errors = validateApplication(application, orgsFromLS?.length);
  const participantType = competition?.categories.find((category) => category.category === application.category);

  const applicationPayload = useMemo(() => {
    return {
      process_id: competition?.options.application.process_id,
      title: `${application.last_name} ${application.first_name}`.trim(),
      description: '',
      fields: {
        competition: {
          quest_id: competition?.quest_id,
          category: application.category,
          materials: [
            {
              title: 'Описание профессионального пути',
              value: application.professional_description.trim()
            },
            {
              title: 'Цели участия в конкурсе',
              value: application.target.trim()
            },
            {
              title: 'Обоснование выдвижения',
              value: application.justification.trim()
            },
            {
              title: 'Увлечения',
              value: application.hobbies.trim()
            },
            {
              title: 'Дополнительная информация',
              value: application.additional_info.trim()
            }
          ],
          urls: [
            {
              title: 'Участие в конкурсах и премиях',
              value: application.competitions_description.trim()
            },
            {
              title: 'Дополнительные материалы',
              value: application.additional_material.trim()
            }
          ],
          media: [
            {
              title: 'Видеовизитка',
              value: application.video_link?.trim()
            }
          ]
        },
        participant: {
          participant_id: '',
          first_name: application.first_name.trim(),
          last_name: application.last_name.trim(),
          middle_name: application.middle_name.trim(),
          birth_date: application.birth_date,
          contact_phone: application.phone,
          contact_email: application.email.trim(),
          education: application.education.trim(),
          specialty: application.specialty.trim(),
          personal_data_consent: application.personal_data_consent,
          photo_main: application.photo_main,
          type: participantType?.participant_type ?? competition?.options.participant.types_default,
          sex: 'female'
        },
        organization: {
          organization_id: application.organization_id,
          specialty_title: application.job.trim(),
          start_work_date: application.getting_started
        }
      }
    };
  }, [application, competition, participantType]);

  /** функция автосохранения */
  const handleSilentSaveApplication = useCallback(async () => {
    if (isSavingRef.current) return;

    if (!newAppId && mode === 'create') {
      if (lastSavedCountRef.current >= filledFieldsCount) {
        try {
          isSavingRef.current = true;
          const result = await postApplication(applicationPayload);
          const newId = result[0]?.task_id;
          if (newId) {
            setNewAppId(newId);
            dispatch(applicationActions.setTaskId(newId));
            navigate(`/competition/${competition?.quest_id}/applications/edit/${newId}`, { replace: true });
          }
          setHasChanged(false);
        } catch (error) {
          console.error('Ошибка фонового создания заявки:', error);
        } finally {
          isSavingRef.current = false;
        }
      }
    } else if (appId && mode === 'edit') {
      try {
        isSavingRef.current = true;
        await patchApplication(appId, applicationPayload);
        setHasChanged(false);
      } catch (error) {
        console.error('Ошибка фонового обновления заявки:', error);
      } finally {
        isSavingRef.current = false;
      }
    } else {
      try {
        isSavingRef.current = true;
        await patchApplication(newAppId, applicationPayload);
        setHasChanged(false);
      } catch (error) {
        console.error('Ошибка фонового обновления заявки:', error);
      } finally {
        isSavingRef.current = false;
      }
    }
  }, [applicationPayload, appId, mode, newAppId, navigate, competition?.quest_id, dispatch]);

  /** функция отправки заявки */
  const handleSendApplication = async () => {
    if (loading) return;
    setLoading(true);

    const submitTask = async (taskId: string) => {
      await patchApplication(taskId, applicationPayload);
      const response = await patchApplicationTaskStatus(taskId, { status: 'in progress' });

      const errorMsg = response?.response?.data?.detail?.message;

      if (errorMsg === 'Номер телефона невалиден.') {
        setErrorAlertActive(true);
        setErrorMessage('Неправильный формат номера телефона');
        setSendAlertActive(false);
        return false;
      }

      if (errorMsg === 'Текущий статус нельзя сменить на запрашиваемый.') {
        setErrorAlertActive(true);
        setErrorMessage('Нельзя повторно отправить уже отправленную заявку');
        setSendAlertActive(false);
        return false;
      }

      return true;
    };

    try {
      let targetId = mode === 'edit' && appId ? appId : '';

      if (!targetId) {
        const result = await postApplication(applicationPayload);
        targetId = result[0]?.task_id;
      }

      const isSuccess = await submitTask(targetId);

      if (isSuccess) {
        setSendAlertActive(false);
        setSuccessAlertActive(true);
        dispatch(applicationActions.setIsSubmitted(false));
        setHasChanged(false);
      }
    } catch (error: any) {
      console.error('Ошибка при отправке заявки ', error);
    } finally {
      setLoading(false);
    }
  };

  /** функция сохранения черновика заявки */
  const handleSaveApplication = async () => {
    if (loading) return;

    try {
      if (mode === 'edit' && appId) {
        await patchApplication(appId, applicationPayload);
      } else if (newAppId) {
        await patchApplication(newAppId, applicationPayload);
      } else {
        const result = await postApplication(applicationPayload);
        const createdId = result[0]?.task_id;

        if (createdId) {
          // если бэк вернул id
          setNewAppId(createdId);
          setSaveAlertActive(true);
          dispatch(applicationActions.setTaskId(createdId));
          navigate(`/competition/${competition?.quest_id}/applications/edit/${createdId}`, { replace: true });
        } else {
          // если не вернул
          setSaveAlertActive(false);
          setErrorAlertActive(true);
          setErrorMessage('Неизвестная ошибка');
          return;
        }
      }

      setHasChanged(false);
    } catch (error) {
      console.error('Ошибка при сохранении заявки ', error);
    }

    setSaveAlertActive(true);
    setTimeout(() => setSaveAlertActive(false), 5000);
  };

  /** загрузка информации о заявке, если ее нет в хранилище/LS */
  const loadApplication = async () => {
    if (!id || !appId || appId === 'new') return;

    isApplicationInitializedRef.current = false;

    // проверяем LS (в сторе setApplicationById сделает это сам)
    const drafts = JSON.parse(localStorage.getItem('application_drafts_map') || '{}');
    if (drafts[appId]) {
      dispatch(applicationActions.setApplicationById(appId));
      return;
    }

    // проверяем redux
    const existing = items.find((item) => item.task_id === appId);
    if (existing) {
      dispatch(applicationActions.setApplicationById(existing.task_id));
      dispatch(applicationActions.setTaskId(existing.task_id));
      return;
    }

    // если нигде нет — загружаем с сервера
    try {
      setLoading(true);

      const competitionResult = await fetchCompetition(id);
      const processId = competitionResult?.options?.application?.process_id;

      const applications = await fetchApplications(processId);
      const target = applications?.find((app) => app.task_id === appId);

      if (target) {
        // cохраняем полученный объект в redux и LS
        dispatch(applicationActions.clearErrors());
        dispatch(applicationActions.setApplicationById(target.task_id));
        dispatch(applicationActions.setApplicationData(target));
        setLoading(false);
      }
    } catch (error) {
      console.error('Ошибка при загрузке заявки:', error);
    }
  };

  /** фоновое автосохранение при заполнении каждых 3-х полей с дебаунсом */
  useEffect(() => {
    const currentFilledCount = countFilledFields(application);

    if (!isApplicationInitializedRef.current) {
      lastSavedCountRef.current = currentFilledCount;

      if (mode === 'create' || application.task_id === appId) {
        isApplicationInitializedRef.current = true;
      }

      return;
    }

    const delta = currentFilledCount - lastSavedCountRef.current;

    if (delta >= 3) {
      const timerId = setTimeout(() => {
        handleSilentSaveApplication().then(() => {
          lastSavedCountRef.current = currentFilledCount;
        });
      }, 1500);

      return () => clearTimeout(timerId);
    }
  }, [application, handleSilentSaveApplication]);

  /** отслеживание изменений формы в Redux */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setHasChanged(true);
  }, [application]);

  useEffect(() => {
    if (!application.organization_id) {
      dispatch(applicationActions.updateField({ field: 'organization_id', value: orgId }));
    }
  }, [appId, dispatch, orgId, application.organization_id]);

  /** предупреждение перед закрытием/перезагрузкой вкладки */
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasChanged) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasChanged]);

  /** фоновое автосохранение по интервалу */
  useEffect(() => {
    const intervalId = setInterval(() => handleSilentSaveApplication(), timeInterval);
    return () => clearInterval(intervalId);
  }, [handleSilentSaveApplication, timeInterval]);

  useEffect(() => {
    loadApplication();
  }, [id, appId]);

  return (
    <header className={styles.header}>
      <div className={styles.header_container}>
        <div className={styles.header_title}>
          <h1 className={styles.header_heading}>Заявка на конкурс "{competition?.title}"</h1>
          <p className={styles.header_description}>
            Это режим редактирования заявки. Чтобы отправить заявку на конкурс, нажмите кнопку «Отправить заявку»
            справа. После отправки вы не сможете редактировать данные заявки. Вы можете сохранить ее в качестве
            черновика, если планируете изменить данные перед отправкой.
          </p>
        </div>
        <div className={styles.header_btns_container}>
          <button
            className={styles.header_btnDraft}
            onClick={handleSaveApplication}
          >
            Сохранить как черновик
          </button>
          <button
            className={styles.header_btnSave}
            onClick={() => {
              dispatch(applicationActions.setErrors(errors));

              if (Object.keys(errors).length > 0) {
                onValidationError?.(errors);
                setAttentionAlertActive(true);
                return;
              }

              setLoading(false);
              setSendAlertActive(true);
            }}
          >
            Отправить заявку
          </button>
        </div>
      </div>

      <Alert
        active={sendAlertActive}
        setActive={setSendAlertActive}
        loading={loading}
        setLoading={setLoading}
        onSend={handleSendApplication}
        title="Отправить заявку?"
        description="После отправки вы не сможете редактировать данные заявки"
      />

      <Alert
        active={saveAlertActive}
        setActive={setSaveAlertActive}
        description="Заявка успешно сохранена"
        type="save"
      />

      <Alert
        active={successAlertActive}
        setActive={setSuccessAlertActive}
        loading={loading}
        setLoading={setLoading}
        address={competition?.quest_id}
        title="Заявка успешно отправлена"
        description="Сотрудник из заявки теперь числится в вашей организации. Чтобы посмотреть карточку сотрудника, найдите ее в разделе «Сотрудники». Чтобы принимать более точные кадровые решения, посмотрите, что ещё может ваша HR-система."
        type="success"
      />

      <Alert
        active={errorAlertActive}
        setActive={setErrorAlertActive}
        title="Ошибка"
        description={errorMessage}
        onSend={handleSendApplication}
        type="error"
      />

      <Alert
        active={attentionAlertActive}
        setActive={setAttentionAlertActive}
        title="Заполните все обязательные поля"
        description={
          <span>
            Для того, чтобы отправить заявку, вам необходимо заполнить все обязательные поля, помеченные звездочкой
            <span style={{ color: '#e53935' }}> *</span>
          </span>
        }
        actionText="Вернуться к заполнению"
        type="confirm"
      />
    </header>
  );
};

export default EditHeader;
