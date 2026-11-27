import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles, orgTypes } from '@/constants';
import { useAppSelector } from '@/hooks';
import { createOrganizationLayout } from '@/mocks/Dashbords';
import { linkOrgToAccount, linkOrgToProject, postNewOrg } from '@/requests';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type Contact = { title?: string; value?: string };

const parseRequisitesToObject = (text: string): Record<string, string> => {
  if (!text) return {};
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .reduce((acc: Record<string, string>, line) => {
      const sepIdx = line.indexOf(':') >= 0 ? line.indexOf(':') : line.indexOf('=');
      if (sepIdx > -1) {
        const key = line.slice(0, sepIdx).trim();
        const val = line.slice(sepIdx + 1).trim();
        if (key) acc[key] = val;
      }
      return acc;
    }, {});
};

const CreateOrganization = () => {
  const { token } = useAppSelector((s: any) => s.government || {});
  const navigate = useNavigate();
  const [page, setPage] = useState<'default' | 'loading' | 'error' | 'success'>('default');

  const [organizationType, setOrganizationType] = useState('');
  const [title, setTitle] = useState('');
  const [tin, setTin] = useState('');
  const [country, setCountry] = useState('');
  const [countryError, setCountryError] = useState<string | null>(null);
  const [tinError, setTinError] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [organizationId, setOrganizationId] = useState('');
  const [organizationIdError, setOrganizationIdError] = useState<string | null>(null);

  const [nameFullRu, setNameFullRu] = useState('');
  const [nameShortRu, setNameShortRu] = useState('');

  const [addressLegal, setAddressLegal] = useState('');
  const [addressMailing, setAddressMailing] = useState('');

  const [website, setWebsite] = useState('');
  const [phone, setPhone] = useState('');
  const [additionalPhone, setAdditionalPhone] = useState('');
  const [email, setEmail] = useState('');

  const [scheduleShort, setScheduleShort] = useState('');
  const [scheduleFull, setScheduleFull] = useState<string>('');

  const [requisites, setRequisites] = useState('');
  const [addField1, setAddField1] = useState('');
  const [addField2, setAddField2] = useState('');
  const [addField3, setAddField3] = useState('');

  const [parentOrg, setParentOrg] = useState('');

  const [extendedSettings, setExtendedSettings] = useState(false);
  const toggleSettings = () => setExtendedSettings(!extendedSettings);
  const resetForm = () => {
    setOrganizationType('');
    setTitle('');
    setTin('');
    setCountry('');
    setCountryError(null);
    setTinError(null);
    setOrganizationId('');
    setOrganizationIdError(null);
    setSubmitAttempted(false);
    setNameFullRu('');
    setNameShortRu('');
    setAddressLegal('');
    setAddressMailing('');
    setWebsite('');
    setPhone('');
    setAdditionalPhone('');
    setEmail('');
    setScheduleShort('');
    setScheduleFull('');
    setRequisites('');
    setAddField1('');
    setAddField2('');
    setAddField3('');
    setParentOrg('');
    setExtendedSettings(false);
  };

  const countryRegex = /^[A-Za-z]{2}$/;
  const innRegex = /^(?:\d{10}|\d{12})$/;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const isRussia = useMemo(() => country.trim().toUpperCase() === 'RU', [country]);
  const isForeign = useMemo(() => !!country && !isRussia, [country, isRussia]);

  const sendDisabled = useMemo(() => {
    return !token || !organizationType || !title || !country || !nameFullRu || !addressLegal || !!countryError || !!tinError;
  }, [token, organizationType, title, country, nameFullRu, addressLegal, countryError, tinError]);

  const handleCountryChange = (v: string) => {
    const next = (v || '').replace(/[^A-Za-z]/g, '').toUpperCase();
    setCountry(next);

    if (!next) {
      setCountryError(null);
    } else if (!countryRegex.test(next)) {
      setCountryError('Код страны должен состоять из 2 латинских букв (например: RU)');
    } else {
      setCountryError(null);
    }

    if (next && next !== 'RU') {
      setTinError(null);
    } else if (next === 'RU' && tin) {
      const digits = tin.replace(/\D/g, '');
      setTin(digits);
      if (digits && !innRegex.test(digits)) {
        setTinError('ИНН должен содержать 10 или 12 цифр');
      } else {
        setTinError(null);
      }
    }
  };

  const handleTinChange = (v: string) => {
    const raw = v || '';
    if (isForeign) {
      setTin(raw);
      setTinError(null);
      return;
    }

    const digits = raw.replace(/\D/g, '');
    setTin(digits);
    if (!digits) {
      setTinError(null);
    } else if (!innRegex.test(digits)) {
      setTinError('ИНН должен содержать 10 или 12 цифр');
    } else {
      setTinError(null);
    }
  };

  const handleOrganizationIdChange = (v: string) => {
    const next = (v || '').trim();
    setOrganizationId(next);
    if (!next) {
      setOrganizationIdError(null);
      return;
    }

    if (!uuidRegex.test(next)) {
      setOrganizationIdError('Укажите корректный UUID');
    } else {
      setOrganizationIdError(null);
    }
  };

  const onCreate = async () => {
    setSubmitAttempted(true);

    const trimmedCountry = country.trim();
    const countryOk = !!trimmedCountry && countryRegex.test(trimmedCountry);
    const tinOk = isForeign ? !!tin : !!tin && innRegex.test(tin);
    const trimmedOrgId = organizationId.trim();
    const orgIdValid = !!trimmedOrgId && uuidRegex.test(trimmedOrgId);

    if (!countryOk) {
      setCountryError('Код страны должен состоять из 2 латинских букв (например: RU)');
    }
    if (!tinOk) {
      setTinError(isForeign ? 'Укажите налоговый номер' : 'ИНН должен содержать 10 или 12 цифр');
    } else {
      setTinError(null);
    }
    if (trimmedOrgId && !orgIdValid) {
      setOrganizationIdError('Укажите корректный UUID');
    } else {
      setOrganizationIdError(null);
    }

    if (!countryOk || !tinOk) return;

    const payload: any = {
      organization_id: orgIdValid ? trimmedOrgId : undefined,
      organization_type: organizationType,
      title,
      tin: tin || undefined,
      country: trimmedCountry,
      name_legal_full: { ru: nameFullRu || '' },
      name_legal_short: nameShortRu ? { ru: nameShortRu } : undefined,
      address_legal: addressLegal || '',
      address_mailing: addressMailing || undefined,
      contact_website: website ? [{ title: 'website', value: website } as Contact] : [],
      contact_phone: [
        ...(phone ? [{ title: contactPhoneTitles.phone, value: phone } as Contact] : []),
        ...(additionalPhone ? [{ title: contactPhoneTitles.additional, value: additionalPhone } as Contact] : [])
      ],
      contact_email: email ? [{ title: 'email', value: email } as Contact] : [],
      schedule_full: scheduleFull
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      schedule_short: scheduleShort || undefined,
      requisites: parseRequisitesToObject(requisites),
      additional_info:
        addField1 || addField2 || addField3
          ? {
              logo: addField1 || undefined,
              description: addField2 || undefined,
              title_abbreviation: addField3 || undefined
            }
          : undefined,
      parent_organization: parentOrg || undefined
    };

    try {
      setPage('loading');

      const resp: any = await postNewOrg(payload, token);

      const ok = typeof resp?.status === 'number' ? resp.status >= 200 && resp.status < 300 : true;
      if (!ok) {
        setPage('error');
        return;
      }

      const orgId = resp?.data?.data?.[0]?.organization_id;
      if (!orgId) {
        console.warn('Не удалось извлечь organization_id из ответа postNewOrg', resp);
        const fallbackId = resp?.data?.data?.[0]?.organization_id;
        if (!fallbackId) {
          setPage('error');
          return;
        }
        const linkPayload = { organization_ids: [fallbackId] };
        const linkProjectResp: any = await linkOrgToProject(linkPayload);
        if (!(typeof linkProjectResp?.status === 'number' ? linkProjectResp.status >= 200 && linkProjectResp.status < 300 : true)) {
          console.error('Связка с проектом не удалась', linkProjectResp);
          setPage('error');
          return;
        }
        const linkAccountResp: any = await linkOrgToAccount(linkPayload);
        if (!(typeof linkAccountResp?.status === 'number' ? linkAccountResp.status >= 200 && linkAccountResp.status < 300 : true)) {
          console.error('Связка с аккаунтом не удалась', linkAccountResp);
          setPage('error');
          return;
        }
        resetForm();
        setPage('success');
        return;
      }

      const linkPayload = { organization_ids: [orgId] };
      const linkProjectResp: any = await linkOrgToProject(linkPayload);
      if (!(typeof linkProjectResp?.status === 'number' ? linkProjectResp.status >= 200 && linkProjectResp.status < 300 : true)) {
        console.error('Связка с проектом не удалась', linkProjectResp);
        setPage('error');
        return;
      }

      const linkAccountResp: any = await linkOrgToAccount(linkPayload);
      if (!(typeof linkAccountResp?.status === 'number' ? linkAccountResp.status >= 200 && linkAccountResp.status < 300 : true)) {
        console.error('Связка с аккаунтом не удалась', linkAccountResp);
        setPage('error');
        return;
      }

      resetForm();
      setPage('success');
    } catch (e) {
      console.error('postNewOrg/link error', e);
      setPage('error');
    }
  };

  const widgets = [
    { type: 'textInput', id: 'textInput-1', label: 'Заголовок (для вывода в списке)', placeholder: 'Введите заголовок', required: true, value: title, setValue: setTitle },
    {
      type: 'select',
      id: 'select-1',
      label: 'Тип организации',
      required: true,
      options: orgTypes,
      selected: organizationType,
      setSelected: setOrganizationType
    },
    { type: 'textInput', id: 'textInput-2', label: 'Полное официальное название организации', placeholder: 'Введите название', required: true, value: nameFullRu, setValue: setNameFullRu },
    {
      type: 'textInput',
      id: 'textInput-3',
      label: 'ИНН',
      placeholder: isForeign ? 'Укажите налоговый номер' : 'Укажите ИНН (10 или 12 цифр)',
      required: true,
      value: tin,
      setValue: handleTinChange,
      errorText: submitAttempted && !tin ? (isForeign ? 'Укажите налоговый номер' : 'Укажите ИНН (10 или 12 цифр)') : tinError || undefined,
      digitsOnly: !isForeign,
      maxLength: isForeign ? undefined : 12
    },
    {
      type: 'textInput',
      id: 'textInput-4',
      label: 'Сокращенное официальное название организации ',
      placeholder: 'Введите сокращенное название',
      required: true,
      value: nameShortRu,
      setValue: setNameShortRu
    },
    {
      type: 'textInput',
      id: 'textInput-5',
      label: 'Страна',
      placeholder: 'Укажите страну (например, RU)',
      required: true,
      value: country,
      setValue: handleCountryChange,
      errorText: submitAttempted && !country ? 'Укажите код страны (например: RU)' : countryError || undefined,
      lettersOnly: true,
      maxLength: 2
    },
    {
      type: 'textInput',
      id: 'textInput-6',
      label: 'Краткая аббревиатура для отчетов  (например, Минсельхоз)',
      placeholder: 'Введите аббревиатуру',
      required: false,
      value: addField3,
      setValue: setAddField3
    },
    { type: 'textInput', id: 'textInput-7', label: 'Юридический адрес', placeholder: 'Укажите адрес', required: true, value: addressLegal, setValue: setAddressLegal },

    { type: 'buttonNoBorder', id: 'buttonNoBorder-1', label: extendedSettings ? 'Скрыть расширенные настройки' : 'Расширенные настройки', onClick: toggleSettings },

    { type: 'header', id: 'header-1', text: 'Дополнительная информация', display: extendedSettings },

    {
      type: 'textareaInput',
      id: 'textareaInput-1',
      label: 'Описание организации',
      placeholder: 'Введите описание',
      display: extendedSettings,
      required: false,
      value: addField2,
      setValue: setAddField2,
      height: 90
    },
    { type: 'header', id: 'header-2', text: 'Контакты организации', display: extendedSettings },
    {
      type: 'telInput',
      id: 'telInput-1',
      label: 'Контактный номер телефона',
      display: extendedSettings,
      required: false,
      value: phone,
      setValue: setPhone,
      keepRawValue: isForeign,
      placeholder: isForeign ? 'Укажите номер с кодом страны' : '+ 7 (___) ___-__-__',
      maxLength: isForeign ? 32 : 18
    },
    {
      type: 'textareaInput',
      id: 'textareaInput-2',
      label: 'Реквизиты организации',
      placeholder: 'Укажите реквизиты',
      display: extendedSettings,
      required: false,
      value: requisites,
      setValue: setRequisites,
      height: 90
    },
    {
      type: 'telInput',
      id: 'telInput-2',
      label: 'Дополнительный номер телефона',
      display: extendedSettings,
      required: false,
      value: additionalPhone,
      setValue: setAdditionalPhone,
      keepRawValue: isForeign,
      placeholder: isForeign ? 'Укажите номер с кодом страны' : '+ 7 (___) ___-__-__',
      maxLength: isForeign ? 32 : 18
    },
    {
      type: 'textareaInput',
      id: 'textareaInput-3',
      label: 'Почтовый адрес',
      placeholder: 'Укажите адрес',
      display: extendedSettings,
      required: false,
      value: addressMailing,
      setValue: setAddressMailing,
      height: 90
    },
    { type: 'textInput', id: 'webInput-1', label: 'Сайт', placeholder: 'Вставьте ссылку', display: extendedSettings, required: false, value: website, setValue: setWebsite },
    {
      type: 'textareaInput',
      id: 'textareaInput-4',
      label: 'График работы',
      placeholder: 'Укажите график работы',
      display: extendedSettings,
      required: false,
      value: scheduleFull,
      setValue: setScheduleFull,
      height: 90
    },
    {
      type: 'emailInput',
      id: 'emailInput-1',
      label: 'Контактный адрес электронной почты',
      placeholder: 'Укажите почту',
      display: extendedSettings,
      required: false,
      value: email,
      setValue: setEmail
    },
    {
      type: 'textInput',
      id: 'textInput-12',
      label: 'Короткий график',
      placeholder: 'Укажите короткий график',
      display: extendedSettings,
      required: false,
      value: scheduleShort,
      setValue: setScheduleShort,
      height: 90
    },
    { type: 'textInput', id: 'textInput-13', label: 'Логотип', placeholder: 'Вставьте ссылку на изображение', display: extendedSettings, required: false, value: addField1, setValue: setAddField1 },
    {
      type: 'textInput',
      id: 'textInput-14',
      label: 'Родительская организация (UUID)',
      placeholder: 'Вставьте UUID',
      display: extendedSettings,
      required: false,
      value: parentOrg,
      setValue: setParentOrg
    },
    {
      type: 'textInput',
      id: 'textInput-15',
      label: 'ID организации (UUID)',
      placeholder: 'Вставьте UUID',
      display: extendedSettings,
      required: false,
      value: organizationId,
      setValue: handleOrganizationIdChange,
      errorText: organizationIdError || undefined
    },

    { type: 'button', id: 'button-1', label: 'Создать организацию', disabled: sendDisabled, onClick: onCreate },
    { type: 'button', id: 'button-2', label: 'К списку организаций', onClick: () => navigate('/w/view/organizations/list/view') }
  ];

  return page === 'default' ? (
    // @ts-expect-error any
    <LayoutTemplate widgets={widgets} containerClassName="create_profile_layout" pageName="createOrganization" layout={createOrganizationLayout} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : page === 'success' ? (
    <SuccessPage
      text="Организация создана"
      btnText="Создать ещё"
      onClickMain={() => {
        resetForm();
        setPage('default');
      }}
      additionalBtnText="К списку организаций"
      onClickAdditional={() => navigate('/w/view/organizations/list/view')}
    />
  ) : page === 'error' ? (
    <ErrorPage setPage={() => setPage('default')} />
  ) : (
    <></>
  );
};

export default CreateOrganization;
