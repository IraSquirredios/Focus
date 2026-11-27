import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles } from '@/constants';
import { useAppSelector } from '@/hooks';
import { createProfileLayout } from '@/mocks/Dashbords';
import { patchProfile } from '@/requests';
import { apiService } from '@/services';
import { ProfileData } from '@/types';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const EditEmployeeProfile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAppSelector((s) => (s as any).government || {});

  const uuidMatch = location.pathname.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
  const profileId = uuidMatch?.[0] ?? '';

  const [page, setPage] = useState<'default' | 'loading' | 'error' | 'success'>('default');
  const [errorText, setErrorText] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState('');
  const [telValue, setTelValue] = useState('');
  const [emailValue, setEmailValue] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [inputText, setInputText] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [photoMain, setPhotoMain] = useState('');
  const [photoSmall, setPhotoSmall] = useState('');

  const [sendDisabled, setSendDisabled] = useState(true);
  const [extendedSettings, setExtendedSettings] = useState(false);

  const toggleSettings = () => setExtendedSettings(!extendedSettings);

  useEffect(() => {
    if (!profileId) return;
    let cancelled = false;

    (async () => {
      try {
        setPage('loading');
        setErrorText(null);

        const { data }: any = await apiService.request({
          name: 'getEmployeeById',
          pathParams: { employeeId: profileId }
        });

        const raw: any = Array.isArray(data?.data) ? data.data.find((x: any) => x?.profile_data?.profile_id === profileId) : data?.data || data;
        const p: ProfileData = raw?.profile_data || {};
        console.log(p.first_name);

        if (!p) {
          if (!cancelled) {
            setPage('error');
            setErrorText('Профиль не найден');
          }
          return;
        }

        if (p?.info && typeof p.info === 'object') {
          const [firstKey, firstValue] = Object.entries(p.info)[0] || [];
          if (firstKey && typeof firstValue === 'object') {
            setInputCode(firstKey);
            setInputText(firstValue.title || '');
            setInputValue(firstValue.value || '');
          }
        }

        if (!cancelled) {
          setFirstName(p.first_name || '');
          setLastName(p.last_name || '');
          setMiddleName(p.middle_name || '');
          setBirthDate(p.birth_date || '');
          setSex((p.sex as any) || '');
          setTelValue(p.contact_phone?.[0]?.value || '');
          setEmailValue(p.contact_email?.[0]?.value || '');
          setPhotoMain(p.photo_main || '');
          setPhotoSmall(p.photo_small || '');
          setPage('default');
        }
      } catch (e: any) {
        console.error('load profile error', e);
        if (!cancelled) {
          setPage('error');
          setErrorText('Не удалось загрузить профиль');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [profileId]);

  const formInvalid = useMemo(() => {
    return !lastName || !firstName || !sex;
  }, [lastName, firstName, sex]);

  useEffect(() => {
    const hasAnyExt = !!(inputCode || inputText || inputValue);
    const hasAllExt = !!(inputCode && inputText && inputValue);

    const extendedInvalid = extendedSettings ? !hasAllExt : hasAnyExt && !hasAllExt;

    setSendDisabled(formInvalid || extendedInvalid);
  }, [extendedSettings, inputCode, inputText, inputValue, formInvalid]);

  const onSave = async () => {
    if (!profileId || formInvalid) return;

    const hasAnyExt = !!(inputCode || inputText || inputValue);
    const hasAllExt = !!(inputCode && inputText && inputValue);
    const extendedInvalid = extendedSettings ? !hasAllExt : hasAnyExt && !hasAllExt;
    if (extendedInvalid) return;

    const payload = {
      first_name: firstName,
      last_name: lastName,
      middle_name: middleName,
      birth_date: birthDate,
      sex: sex,
          contact_phone: telValue
            ? [
                {
                  title: contactPhoneTitles.phone,
                  value: telValue
                }
              ]
        : [],
      contact_email: emailValue
        ? [
            {
              title: 'email',
              value: emailValue
            }
          ]
        : [],
      info: hasAllExt ? { [inputCode]: { title: inputText || '', value: inputValue || '' } } : {},
      photo_main: photoMain || null,
      photo_small: photoSmall || null
    };

    try {
      setPage('loading');
      const res: any = await patchProfile(payload, token, profileId);

      if (res?.status >= 200 && res?.status < 300) {
        setPage('success');
      } else {
        setPage('error');
        setErrorText('Сохранить изменения не удалось');
      }
    } catch (e) {
      console.error('save profile error', e);
      setPage('error');
      setErrorText('Ошибка при сохранении');
    }
  };

  const onBackToProfile = () => navigate(`/w/view/organizations/employees/${profileId}/view`);

  const widgets = [
    { type: 'textInput', id: 'textInput-1', label: 'Фамилия', required: true, value: lastName, setValue: setLastName, regex: /([a-zA-Zа-яА-ЯёЁ\s'-]+)/g },
    { type: 'textInput', id: 'textInput-2', label: 'Имя', required: true, value: firstName, setValue: setFirstName, regex: /([a-zA-Zа-яА-ЯёЁ\s'-]+)/g },
    { type: 'textInput', id: 'textInput-3', label: 'Отчество', required: false, value: middleName, setValue: setMiddleName, regex: /([a-zA-Zа-яА-ЯёЁ\s'-]+)/g },
    { type: 'dateInput', id: 'dateInput-1', label: 'Дата рождения', required: false, value: birthDate, setValue: setBirthDate, maxDate: new Date().toISOString().split('T')[0] },
    {
      type: 'radioInput',
      id: 'radioInput-1',
      label: 'Пол',
      required: true,
      value: sex,
      setValue: setSex,
      options: [
        { label: 'Мужской', value: 'male' },
        { label: 'Женский', value: 'female' }
      ]
    },

    { type: 'textInput', id: 'textInput-4', label: 'Адрес полноразмерной фотографии', required: false, value: photoMain, setValue: setPhotoMain },
    { type: 'textInput', id: 'textInput-5', label: 'Адрес миниатюрного фото', required: false, value: photoSmall, setValue: setPhotoSmall },

    { type: 'telInput', id: 'telInput-1', label: 'Телефон', required: false, value: telValue, setValue: setTelValue },
    { type: 'emailInput', id: 'emailInput-1', label: 'Email', required: false, value: emailValue, setValue: setEmailValue },

    { type: 'buttonNoBorder', id: 'buttonNoBorder-1', label: extendedSettings ? 'Скрыть расширенные настройки' : 'Расширенные настройки', onClick: toggleSettings },

    { type: 'textInput', id: 'textInput-6', label: 'Код поля', display: extendedSettings, required: extendedSettings, value: inputCode, setValue: setInputCode },
    { type: 'textInput', id: 'textInput-7', label: 'Заголовок поля', display: extendedSettings, required: extendedSettings, value: inputText, setValue: setInputText },
    { type: 'textInput', id: 'textInput-8', label: 'Значение поля', display: extendedSettings, required: extendedSettings, value: inputValue, setValue: setInputValue },

    { type: 'button', id: 'button-1', label: 'Сохранить изменения', disabled: sendDisabled, onClick: onSave },
    { type: 'button', id: 'button-2', label: 'Назад к профилю', onClick: onBackToProfile }
  ];

  return page === 'default' ? (
    // @ts-expect-error any
    <LayoutTemplate widgets={widgets} containerClassName="create_profile_layout" pageName="createProfile" layout={createProfileLayout} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : page === 'error' ? (
    // @ts-expect-error any
    <ErrorPage setPage={() => setPage('default')} text={errorText || ''} />
  ) : page === 'success' ? (
    <SuccessPage text="Данные сохранены" btnText="Вернуться к профилю" onClickMain={onBackToProfile} additionalText={[{ label: 'ID профиля', value: profileId }]} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : (
    <></>
  );
};

export default EditEmployeeProfile;
