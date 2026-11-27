// import { SelectSelected } from '@/types';
import { contactPhoneTitles } from '@/constants';
import { useEffect, useState } from 'react';
import { createUserLayout } from '@/mocks/Dashbords';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import { useAppSelector } from '@/hooks';
import { postNewUser } from '@/requests';

const CreateUser = () => {
  const [authType, setAuthType] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [tel, setTel] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [profileId, setProfileId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [userId, setUserId] = useState('');
  const [extendedSettings, setExtendedSettings] = useState(false);
  const [sendDisabled, setSendDisabled] = useState(true);
  const [emailVerified, setEmailVerified] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [successPageInfo, setSuccessPageInfo] = useState<{ label: string; value: string }[]>();
  const [page, setPage] = useState('default');
  const { token } = useAppSelector((state) => state.government);

  const toggleSettings = () => setExtendedSettings(!extendedSettings);

  const createUser = async () => {
    if (!token) return;
    const info = {
      user_id: userId || '',
      profile_id: profileId || '',
      user_type: authType,
      login: login,
      contact_phone: [
        {
          title: contactPhoneTitles.phone,
          value: tel
        }
      ],
      contact_email: [
        {
          title: 'email',
          value: email
        }
      ],
      additional_info: {
        comment: comment || ''
      },
      phone_verified: phoneVerified,
      email_verified: emailVerified,
      password: password
    };
    setPage('loading');
    // @ts-ignore
    const result = await postNewUser(info, token, accountId);
    if (result.status === 200) {
      setSuccessPageInfo([
        {
          label: 'Логин',
          value: login
        },
        {
          label: 'Пароль',
          value: password
        }
      ]);
      setPage('success');
    } else setPage('error');
  };

  useEffect(() => {
    if (!authType || !login || !password || !tel) return;
    else setSendDisabled(false);
  }, [authType, login, password, tel]);

  const widgets = [
    {
      type: 'select',
      id: 'select-1',
      label: 'Тип аутентификации',
      required: true,
      options: [
        {
          value: 'login',
          label: 'По логину'
        },
        {
          value: 'email',
          label: 'По почте'
        },
        {
          value: 'phone',
          label: 'По номеру телефона'
        }
      ],
      selected: authType,
      setSelected: setAuthType
    },
    {
      type: 'textInput',
      id: 'textInput-1',
      label: 'Логин',
      required: true,
      value: login,
      setValue: setLogin
    },
    {
      type: 'passwordInput',
      id: 'passwordInput-1',
      label: 'Пароль',
      required: true,
      value: password,
      setValue: setPassword
    },
    {
      type: 'telInput',
      id: 'telInput-1',
      label: 'Контактный номер телефона',
      required: true,
      value: tel,
      setValue: setTel
    },
    {
      type: 'emailInput',
      id: 'emailInput-1',
      label: 'Почта',
      required: false,
      value: email,
      setValue: setEmail
    },
    {
      type: 'textInput',
      id: 'textInput-2',
      label: 'Комментарий',
      required: false,
      value: comment,
      setValue: setComment
    },
    {
      type: 'buttonNoBorder',
      id: 'buttonNoBorder-1',
      label: extendedSettings ? 'Скрыть расширенные настройки' : 'Расширенные настройки',
      onClick: toggleSettings
    },
    {
      type: 'textInput',
      id: 'textInput-3',
      label: 'ID пользователя',
      display: extendedSettings,
      placeholder: 'Введите ID',
      value: userId,
      setValue: setUserId
    },
    {
      type: 'textInput',
      id: 'textInput-4',
      label: 'ID профиля',
      display: extendedSettings,
      placeholder: 'Введите ID',
      value: profileId,
      setValue: setProfileId
    },
    {
      type: 'textInput',
      id: 'textInput-5',
      label: 'ID аккаунта',
      display: extendedSettings,
      placeholder: 'Введите ID',
      value: accountId,
      setValue: setAccountId
    },
    {
      type: 'textInput',
      id: 'textInput-5',
      label: 'ID аккаунта',
      display: extendedSettings,
      placeholder: 'Введите ID',
      value: accountId,
      setValue: setAccountId
    },
    {
      type: 'checkbox',
      id: 'checkbox-1',
      label: 'Email подтвержден',
      value: 'emailVerified',
      isChecked: setEmailVerified,
      checked: emailVerified,
      display: extendedSettings
    },
    {
      type: 'checkbox',
      id: 'checkbox-2',
      label: 'Телефон подтвержден',
      value: 'phoneVerified',
      isChecked: setPhoneVerified,
      checked: phoneVerified,
      display: extendedSettings
    },
    {
      type: 'button',
      id: 'button-1',
      label: 'Создать пользователя',
      disabled: sendDisabled,
      onClick: createUser
    }
  ];

  return page === 'default' ? (
    // @ts-ignore
    <LayoutTemplate widgets={widgets} containerClassName="create_user_layout" pageName="createUser" layout={createUserLayout} />
  ) : page === 'error' ? (
    <ErrorPage setPage={setPage} />
  ) : page === 'success' ? (
    <SuccessPage text="Пользователь успешно создан" btnText="Создать нового пользователя" onClickMain={() => setPage('default')} additionalText={successPageInfo} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : (
    <></>
  );
};

export default CreateUser;
