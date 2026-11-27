import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles } from '@/constants';
import { useAppSelector } from '@/hooks';
import { createUserLayout } from '@/mocks/Dashbords';
import { getUser, patchUser } from '@/requests';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

type UserData = {
  user_id?: string;
  profile_id?: string;
  user_type?: 'login' | 'email' | 'phone' | string;
  login?: string;
  contact_phone?: Array<{ title?: string; value?: string }>;
  contact_email?: Array<{ title?: string; value?: string }>;
  additional_info?: { comment?: string };
  phone_verified?: boolean;
  email_verified?: boolean;
};

const EditEmployeeUser = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAppSelector((s) => (s as any).government || {});

  const uuidMatch = location.pathname.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
  const profileId = uuidMatch?.[0] ?? '';

  const [page, setPage] = useState('default');
  const [extendedSettings, setExtendedSettings] = useState(false);

  const [userId, setUserId] = useState('');
  const [authType, setAuthType] = useState('');
  const [login, setLogin] = useState('');
  const [tel, setTel] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);

  const toggleSettings = () => setExtendedSettings(!extendedSettings);

  useEffect(() => {
    if (!profileId) return;
    let cancelled = false;

    (async () => {
      try {
        setPage('loading');

        const resp: any = await getUser(profileId);
        const data = Array.isArray(resp?.data) ? resp.data[0] : resp?.data;

        const u = Array.isArray(data?.data) ? data.data[0] : data;
        if (!u) throw new Error('user not found');

        if (!cancelled) {
          setUserId(u.user_id || '');
          setAuthType(u.user_type || '');
          setLogin(u.login || '');
          setTel(u.contact_phone?.[0]?.value || '');
          setEmail(u.contact_email?.[0]?.value || '');
          setComment(u.additional_info?.comment || '');
          setEmailVerified(!!u.email_verified);
          setPhoneVerified(!!u.phone_verified);
          setPage('default');
        }
      } catch (e: any) {
        console.error('load user error', e);
        if (!cancelled) {
          setPage('error');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [profileId]);

  const formInvalid = useMemo(() => {
    return !authType || !login || (!tel && !email);
  }, [authType, login, tel, email]);

  const onSave = async () => {
    if (!token || !userId || formInvalid) return;

    const payload: UserData = {
      profile_id: profileId,
      user_type: authType,
      login: login,
      contact_phone: tel
        ? [
            {
              title: contactPhoneTitles.phone,
              value: tel
            }
          ]
        : [],
      contact_email: email
        ? [
            {
              title: 'email',
              value: email
            }
          ]
        : [],
      additional_info: {
        comment: comment || ''
      },
      phone_verified: phoneVerified,
      email_verified: emailVerified
    };

    try {
      setPage('loading');
      const res: any = await patchUser(payload as any, token, userId);
      if (res?.status >= 200 && res?.status < 300) {
        setPage('success');
      } else {
        setPage('error');
      }
    } catch (e) {
      console.error('save user error', e);
      setPage('error');
    }
  };

  const onBackToProfile = () => navigate(`/w/view/organizations/employees/${profileId}/view`);

  const widgets = [
    {
      type: 'select',
      id: 'select-1',
      label: 'Тип аутентификации',
      required: true,
      options: [
        { value: 'login', label: 'По логину' },
        { value: 'email', label: 'По почте' },
        { value: 'phone', label: 'По номеру телефона' }
      ],
      selected: authType,
      setSelected: setAuthType
    },
    { type: 'textInput', id: 'textInput-1', label: 'Логин', required: true, value: login, setValue: setLogin },
    { type: 'telInput', id: 'telInput-1', label: 'Телефон', required: false, value: tel, setValue: setTel },
    { type: 'emailInput', id: 'emailInput-1', label: 'Email', required: false, value: email, setValue: setEmail },
    { type: 'textInput', id: 'textInput-2', label: 'Комментарий', required: false, value: comment, setValue: setComment },

    { type: 'buttonNoBorder', id: 'buttonNoBorder-1', label: extendedSettings ? 'Скрыть расширенные настройки' : 'Расширенные настройки', onClick: toggleSettings },

    { type: 'textInput', id: 'textInput-3', label: 'ID пользователя', display: extendedSettings, required: false, value: userId, setValue: setUserId, disabled: true },
    { type: 'textInput', id: 'textInput-4', label: 'ID профиля', display: extendedSettings, required: false, value: profileId, setValue: () => {}, disabled: true },

    { type: 'checkbox', id: 'checkbox-1', label: 'Email подтвержден', display: extendedSettings, value: 'emailVerified', isChecked: setEmailVerified, checked: emailVerified },
    { type: 'checkbox', id: 'checkbox-2', label: 'Телефон подтвержден', display: extendedSettings, value: 'phoneVerified', isChecked: setPhoneVerified, checked: phoneVerified },

    { type: 'button', id: 'button-1', label: 'Сохранить изменения', disabled: formInvalid, onClick: onSave },
    { type: 'button', id: 'button-2', label: 'Назад к профилю', onClick: onBackToProfile }
  ];

  return page === 'default' ? (
    // @ts-expect-error any
    <LayoutTemplate widgets={widgets} containerClassName="create_user_layout" pageName="createUser" layout={createUserLayout} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : page === 'error' ? (
    <ErrorPage setPage={setPage} />
  ) : page === 'success' ? (
    <SuccessPage text="Данные пользователя сохранены" btnText="Вернуться к профилю" onClickMain={onBackToProfile} additionalText={[{ label: 'ID профиля', value: profileId }]} />
  ) : (
    <></>
  );
};

export default EditEmployeeUser;
