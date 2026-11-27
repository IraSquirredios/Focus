import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationActions } from '@/store/slices/application/application.store';
import { patchApplicationTaskStatus } from '@/requests';
import { useAppDispatch } from '@/hooks';
import { formatDate, formatPhone, returnStatus } from '@/utils';
import { IApplication, TypeChallengeStatus } from '@/types';
import { Can } from '@/components/Can/Can';
import RightSideInfoWidget from '@/components/RightSideInfoWidget/RightSideInfoWidget';
import DataRow from '@/components/DataRow/DataRow';
import Alert from '@/components/Alert/Alert';
import Avatar from '@/components/Avatar/Avatar';
import styles from './ApplicationLine.module.css';

type Props = {
  application: IApplication;
  onFetch: () => void;
};

const ApplicationLine = ({ application, onFetch }: Props) => {
  const [active, setActive] = useState<boolean>(false);
  const [alertActive, setAlertActive] = useState<boolean>(false);
  const [errorAlertActive, setErrorAlertActive] = useState<boolean>(false);
  const [confirmRejectAlertActive, setConfirmRejectAlertActive] = useState<boolean>(false);
  const [confirmApproveAlertActive, setConfirmApproveAlertActive] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [alertType, setAlertType] = useState<'approved' | 'rejected' | 'draft'>('approved');
  const [menu, setMenu] = useState<string>('Об участнике');
  const [loadingApprove, setLoadingApprove] = useState<boolean>(false);
  const [loadingReturnToDraft, setLoadingReturnToDraft] = useState<boolean>(false);
  const [loadingReject, setLoadingReject] = useState<boolean>(false);
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const statusInfo = returnStatus(application.status);
  const first_name = application.fields.participant.first_name;
  const last_name = application.fields.participant.last_name;
  const middle_name = application.fields.participant.middle_name;

  function getFullName() {
    if (middle_name) {
      return `${last_name} ${first_name} ${middle_name}`;
    }

    return `${last_name} ${first_name}`;
  }

  const getAppStatusTitle = (type: string) => {
    switch (type) {
      case 'approved':
        return ' одобрена';
      case 'rejected':
        return ' отклонена';
      default:
        return ' отправлена на доработку';
    }
  };

  const handleApplicationAction = async (action: TypeChallengeStatus) => {
    if (loadingApprove || loadingReject) return;

    if (action === 'approved') setLoadingApprove(true);
    if (action === 'draft') setLoadingReturnToDraft(true);
    if (action === 'rejected') setLoadingReject(true);

    try {
      const response = await patchApplicationTaskStatus(application.task_id, {
        status: action
      });

      const errorMsg = response?.response?.data?.detail?.message;

      if (errorMsg === 'Текущий статус нельзя сменить на запрашиваемый.') {
        setErrorAlertActive(true);
        setActive(false);
        setErrorMessage('Текущий статус нельзя сменить на запрашиваемый');
        return;
      }

      setActive(false);
      setConfirmRejectAlertActive(false);
      setConfirmApproveAlertActive(false);
      setAlertActive(true);
      setTimeout(() => {
        onFetch();
      }, 2000);
    } catch (error) {
      console.error('Ошибка одобрения/отклонения заявки', error);
    } finally {
      setLoadingApprove(false);
      setLoadingReject(false);
    }
  };

  useEffect(() => {
    if (active) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [active]);

  return (
    <>
      <li
        className={styles.competition_row}
        onClick={() => setActive(true)}
      >
        <span className={styles.competition_title}>{application.title}</span>
        <span className={styles.competition_title}>{application.fields.competition.category}</span>
        <span className={styles.competition_title}>{application.fields.organization.title}</span>
        <span className={styles.competition_date}>{formatDate(application.created_date)}</span>
        <span
          className={styles.competition_status}
          style={{
            color: statusInfo.color,
            backgroundColor: statusInfo.backgroundColor
          }}
        >
          {statusInfo.text}
        </span>
        <Can
          I="view"
          a="ApplicationLineEditButton"
        >
          {application.status === 'draft' && (
            <button
              onClick={() => {
                navigate(`/competition/${id}/applications/edit/${application.task_id}`);
                dispatch(applicationActions.setApplicationById(application.task_id));
                dispatch(applicationActions.clearErrors());
              }}
              className={styles.competition_btn}
            />
          )}
        </Can>
      </li>
      <RightSideInfoWidget
        active={active}
        setActive={setActive}
        setAlertActive={setAlertActive}
        setConfirmRejectAlertActive={setConfirmRejectAlertActive}
        setConfirmApproveAlertActive={setConfirmApproveAlertActive}
        setAlertType={setAlertType}
        header_title={application.fields.competition.category}
        status={application.status}
        loadingApprove={loadingApprove}
        loadingReturnToDraft={loadingReturnToDraft}
        loadingReject={loadingReject}
        tabs={['Об участнике', 'Материалы']}
        activeTab={menu}
        onTabChange={setMenu}
        onApproveApplication={() => handleApplicationAction('approved')}
        onReturnToDraft={() => handleApplicationAction('draft')}
        onRejectApplication={() => handleApplicationAction('rejected')}
      >
        {menu === 'Об участнике' && (
          <>
            <h3 className={styles.title}>Основная информация</h3>
            <div className={styles.employee_info}>
              <div className={styles.employee_avatar}>
                <Avatar
                  img_small={application.fields.participant?.photo_small}
                  img_main={application.fields.participant.photo_main}
                />
              </div>
              <div className={styles.employee_name}>{getFullName() || '-'}</div>
            </div>
            <DataRow
              label="Дата рождения:"
              value={formatDate(application.fields.participant.birth_date) || '-'}
            />
            <DataRow
              label="Должность:"
              value={application.fields.organization.specialty_title || '-'}
            />
            <DataRow
              label="Организация:"
              value={application.fields.organization.title || '-'}
              valueStyle={{ fontWeight: '600' }}
            />
            <Can
              I="view"
              a="ApplicationField"
            >
              <DataRow
                title="Контакты"
                label="Почта:"
                value={application.fields.participant.contact_email || '-'}
              />
              <DataRow
                label="Телефон:"
                value={application.fields.participant.contact_phone || '-'}
              />
            </Can>
            <DataRow
              title="Дополнительная информация"
              label="Номинация:"
              value={application.fields.competition.category || '-'}
            />
            <DataRow
              label="Дата подачи заявки:"
              value={formatDate(application.created_date)}
            />
            <DataRow
              title="Инициатор заявки:"
              label="ФИО:"
              value={`${application.author.last_name} ${application.author.first_name}`}
            />
            {application.author.contact_email?.[0]?.value && (
              <DataRow
                label="Почта:"
                value={application.author.contact_email[0].value}
              />
            )}
            {application.author.contact_phone?.[0]?.value && (
              <DataRow
                label="Телефон:"
                value={formatPhone(application.author.contact_phone[0].value)}
              />
            )}
          </>
        )}
        {menu === 'Материалы' && (
          <>
            {application.fields.competition.media[0].value && (
              <div className={styles.data_section}>
                <h3 className={styles.materials_title}>Файлы</h3>
                <div className={styles.urls_container}>
                  {application.fields.competition.media.map((url) => (
                    <a
                      key={url.value}
                      href={url.value}
                      target="_blank"
                      className={styles.link}
                    >
                      {url.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {(application.fields.competition.urls[0].value || application.fields.competition.urls[1].value) && (
              <div className={styles.data_section}>
                <h3 className={styles.materials_title}>Ссылки</h3>
                <div className={styles.urls_container}>
                  {application.fields.competition.urls[0].value && (
                    <a
                      href={application.fields.competition.urls[0].value}
                      target="_blank"
                      className={styles.link}
                    >
                      {application.fields.competition.urls[0].title}
                    </a>
                  )}
                  {application.fields.competition.urls[1].value && (
                    <a
                      href={application.fields.competition.urls[1].value}
                      target="_blank"
                      className={styles.link}
                    >
                      {application.fields.competition.urls[1].title}
                    </a>
                  )}
                </div>
              </div>
            )}
            <div className={styles.data_section}>
              {application.fields.competition.materials[0].value && (
                <DataRow
                  title="Описание профессионального пути"
                  value={application.fields.competition.materials[0].value}
                  titleStyle={{ marginBottom: '8px' }}
                  labelContainerStyle={{ display: 'block' }}
                  valueStyle={{ width: '100%' }}
                />
              )}
              {application.fields.competition.materials[1].value && (
                <DataRow
                  title="Цели участия в конкурсе"
                  value={application.fields.competition.materials[1].value}
                  titleStyle={{ marginBottom: '8px' }}
                  labelContainerStyle={{ display: 'block' }}
                  valueStyle={{ width: '100%' }}
                />
              )}
              {application.fields.competition.materials[2].value && (
                <DataRow
                  title="Обоснование выдвижения"
                  value={application.fields.competition.materials[2].value}
                  titleStyle={{ marginBottom: '8px' }}
                  labelContainerStyle={{ display: 'block' }}
                  valueStyle={{ width: '100%' }}
                />
              )}
              {application.fields.competition.materials[3].value && (
                <DataRow
                  title="Увлечения, хобби"
                  value={application.fields.competition.materials[3].value}
                  titleStyle={{ marginBottom: '8px' }}
                  labelContainerStyle={{ display: 'block' }}
                  valueStyle={{ width: '100%' }}
                />
              )}
              {application.fields.competition.materials[4].value && (
                <DataRow
                  title="Дополнительная информация"
                  value={application.fields.competition.materials[4].value}
                  titleStyle={{ marginBottom: '8px' }}
                  labelContainerStyle={{ display: 'block' }}
                  valueStyle={{ width: '100%' }}
                />
              )}
            </div>
          </>
        )}
      </RightSideInfoWidget>

      {!errorMessage && (
        <Alert
          active={alertActive}
          setActive={setAlertActive}
          title={
            <span className={styles.challenge_line}>
              Заявка <span className={styles.challenge_title}>{application.title}</span>
              {getAppStatusTitle(alertType)}.
            </span>
          }
          type={alertType}
        />
      )}

      <Alert
        active={errorAlertActive}
        setActive={setErrorAlertActive}
        type="error"
        title="Ошибка"
        description={errorMessage}
      />

      <Alert
        active={confirmRejectAlertActive}
        setActive={setConfirmRejectAlertActive}
        loading={loadingReject}
        setLoading={setLoadingReject}
        onSend={() => handleApplicationAction('rejected')}
        type='confirm'
        title={'Подтвердите действие'}
        description={'Вы действительно хотите отклонить заявку? Отменить это действие будет невозможно'}
        actionText={'Отклонить заявку'}
      />

      <Alert
        active={confirmApproveAlertActive}
        setActive={setConfirmApproveAlertActive}
        loading={loadingApprove}
        setLoading={setLoadingApprove}
        onSend={() => handleApplicationAction('approved')}
        type='confirm'
        title={'Подтвердите действие'}
        description={
          'Заявка действительно соответствует всем требованиям и вы хотите одобрить ее для участия в конкурсе? Отменить это действие будет невозможно'
        }
        actionText={'Одобрить заявку'}
      />
    </>
  );
};

export default ApplicationLine;
