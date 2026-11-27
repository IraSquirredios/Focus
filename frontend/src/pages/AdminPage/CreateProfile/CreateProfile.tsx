import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles } from '@/constants';
import { useAppSelector } from '@/hooks';
import { createProfileLayout, createProfileLayoutError } from '@/mocks/Dashbords';
import { postNewProfile } from '@/requests';
import { useEffect, useState } from 'react';

const CreateProfile = () => {
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [birthDate, setBirthdate] = useState('');
  const [gender, setGender] = useState('');
  const [photoFull, setPhotoFull] = useState('');
  const [photoSmall, setPhotoSmall] = useState('');
  const [tel, setTel] = useState('');
  const [email, setEmail] = useState('');
  const [profileVerified, setProfileVerified] = useState(false);
  const [extendedSettings, setExtendedSettings] = useState(false);
  const [sendDisabled, setSendDisabled] = useState(true);
  const [page, setPage] = useState('default');
  const [layout, setLayout] = useState(createProfileLayout);
  const [profileId, setProfileId] = useState('');
  const [dateValid, setDateValid] = useState(true);
  const [inputCode, setInputCode] = useState('');
  const [inputText, setInputText] = useState('');
  const [inputValue, setInputValue] = useState('');
  const { token } = useAppSelector((state) => state.government);

  const toggleSettings = () => setExtendedSettings(!extendedSettings);

  const createProfile = async () => {
    if (!token) return;

    const baseInvalid = !lastName || !firstName || !gender || (profileVerified && !tel) || !dateValid;

    const extendedInvalid = extendedSettings && (!inputCode || !inputText || !inputValue);

    if (baseInvalid || extendedInvalid) return;

    const info = {
      // profile_id: string;
      profile_type: profileVerified ? 'person' : 'anonymous',
      first_name: firstName,
      last_name: lastName,
      middle_name: middleName,
      birth_date: birthDate,
      sex: gender,
      contact_phone: tel
        ? [
            {
              title: contactPhoneTitles.phone,
              value: tel
            }
          ]
        : [],
      contact_email: [
        {
          title: 'email',
          value: email
        }
      ],
      info: extendedSettings
        ? {
            [inputCode]: {
              title: inputText,
              value: inputValue
            }
          }
        : {},
      photo_main: photoFull || null,
      photo_small: photoSmall || null
    };
    setPage('loading');
    // @ts-ignore
    const result = await postNewProfile(info, token);
    console.log(result);

    if (result.status === 200) {
      setProfileId(result.data.data[0].profile_id);
      setPage('success');
    } else setPage('error');
  };

  useEffect(() => {
    const baseInvalid = !lastName || !firstName || !gender || (profileVerified && !tel) || !dateValid;

    const extendedInvalid = extendedSettings && (!inputCode || !inputText || !inputValue);

    setSendDisabled(baseInvalid || extendedInvalid);
  }, [lastName, firstName, gender, profileVerified, tel, dateValid, extendedSettings, inputCode, inputText, inputValue]);

  useEffect(() => {
    if (new Date().getTime() < new Date(birthDate).getTime()) {
      setDateValid(false);
      setLayout(createProfileLayoutError);
    } else {
      setDateValid(true);
      setLayout(createProfileLayout);
    }
  }, [birthDate]);

  const widgets = [
    {
      type: 'textInput',
      id: 'textInput-1',
      label: 'Фамилия',
      required: true,
      value: lastName,
      setValue: setLastName,
      regex: /([a-zA-Zа-яА-ЯёЁ\s'-]+)/g
    },
    {
      type: 'textInput',
      id: 'textInput-2',
      label: 'Имя',
      required: true,
      value: firstName,
      setValue: setFirstName,
      regex: /([a-zA-Zа-яА-ЯёЁ\s'-]+)/g
    },
    {
      type: 'textInput',
      id: 'textInput-3',
      label: 'Отчество',
      required: false,
      value: middleName,
      setValue: setMiddleName,
      regex: /([a-zA-Zа-яА-ЯёЁ\s'-]+)/g
    },
    {
      type: 'dateInput',
      id: 'dateInput-1',
      label: 'Дата рождения',
      required: false,
      value: birthDate,
      setValue: setBirthdate,
      maxDate: new Date().toISOString().split('T')[0]
    },
    {
      type: 'radioInput',
      id: 'radioInput-1',
      label: 'Пол',
      required: true,
      value: gender,
      setValue: setGender,
      options: [
        {
          label: 'Женский',
          value: 'female'
        },
        {
          label: 'Мужской',
          value: 'male'
        }
      ]
    },
    {
      type: 'textInput',
      id: 'textInput-4',
      label: 'Адрес полноразмерной фотографии',
      required: false,
      value: photoFull,
      setValue: setPhotoFull
    },
    {
      type: 'textInput',
      id: 'textInput-5',
      label: 'Адрес миниатюрного фото',
      required: false,
      value: photoSmall,
      setValue: setPhotoSmall
    },
    {
      type: 'telInput',
      id: 'telInput-1',
      label: 'Номер телефона',
      required: profileVerified,
      value: tel,
      setValue: setTel
    },
    {
      type: 'emailInput',
      id: 'emailInput-1',
      label: 'Адрес электронной почты ',
      required: false,
      value: email,
      setValue: setEmail
    },
    {
      type: 'checkbox',
      id: 'checkbox-1',
      label: 'Профиль подтвержден',
      value: 'profileVerified',
      isChecked: setProfileVerified,
      checked: profileVerified
    },
    {
      type: 'buttonNoBorder',
      id: 'buttonNoBorder-1',
      label: extendedSettings ? 'Скрыть расширенные настройки' : 'Расширенные настройки',
      onClick: toggleSettings
    },
    {
      type: 'textInput',
      id: 'textInput-6',
      label: 'Код поля',
      display: extendedSettings,
      required: extendedSettings,
      placeholder: 'Введите код поля.',
      value: inputCode,
      setValue: setInputCode
    },
    {
      type: 'textInput',
      id: 'textInput-7',
      label: 'Заголовок поля',
      display: extendedSettings,
      required: extendedSettings,
      placeholder: 'Введите заголовок поля.',
      value: inputText,
      setValue: setInputText
    },
    {
      type: 'textInput',
      id: 'textInput-8',
      label: 'Значение поля',
      display: extendedSettings,
      required: extendedSettings,
      placeholder: 'Введите значение поля.',
      value: inputValue,
      setValue: setInputValue
    },
    {
      type: 'button',
      id: 'button-1',
      label: 'Создать профиль',
      disabled: sendDisabled,
      onClick: createProfile
    }
  ];

  useEffect(() => {
    if (page === 'error' || page === 'success') {
      setFirstName('');
      setLastName('');
      setMiddleName('');
      setBirthdate('');
      setGender('');
      setPhotoFull('');
      setPhotoSmall('');
      setTel('');
      setEmail('');
      setInputCode('');
      setInputText('');
      setInputValue('');
      setProfileVerified(false);
      setSendDisabled(false);
    }
  }, [page]);

  return page === 'default' ? (
    // @ts-ignore
    <LayoutTemplate widgets={widgets} containerClassName="create_profile_layout" pageName="createProfile" layout={layout} />
  ) : page === 'error' ? (
    <ErrorPage setPage={setPage} />
  ) : page === 'success' ? (
    <SuccessPage text="Профиль успешно создан" btnText="Создать новый профиль" onClickMain={() => setPage('default')} additionalText={[{ label: 'ID профиля', value: profileId }]} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : (
    <></>
  );
};

export default CreateProfile;
