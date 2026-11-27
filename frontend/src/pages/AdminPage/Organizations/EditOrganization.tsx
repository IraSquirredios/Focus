import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles, orgTypes } from '@/constants';
import { useAppSelector } from '@/hooks';
import { createOrganizationLayout } from '@/mocks/Dashbords';
import { patchOrg } from '@/requests';
import { apiService } from '@/services';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

type Contact = { title?: string; value?: string };
type ServerContact = { title?: string; value?: string };
type ServerOrg = {
  organization_id: string;
  organization_type?: string;
  title?: string;
  tin?: string;
  country?: string;
  name_legal_full?: { ru?: string; [k: string]: string | undefined };
  name_legal_short?: { ru?: string; [k: string]: string | undefined };
  address_legal?: string;
  address_mailing?: string;
  contact_website?: ServerContact[];
  contact_phone?: ServerContact[];
  contact_email?: ServerContact[];
  schedule_full?: string[];
  schedule_short?: string;
  requisites?: Record<string, any>;
  additional_info?: Record<string, any>;
  parent_organization?: string;
};

const getFirst = (arr?: ServerContact[]) => (arr && arr.length > 0 && arr[0]?.value ? String(arr[0].value).trim() : '');

const normalizeScheduleToLines = (arr: any): string =>
  (Array.isArray(arr) ? arr : [])
    .map((item) => {
      if (typeof item === 'string') return item.trim();
      if (item && typeof item === 'object') {
        const t = (item.title ?? item.day ?? '').toString().trim();
        const v = (item.value ?? item.time ?? '').toString().trim();
        return t && v ? `${t}: ${v}` : t || v;
      }
      return '';
    })
    .filter(Boolean)
    .join('\n');

const linesToScheduleArray = (text: string): string[] =>
  text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const EditOrganization = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { orgId: orgIdFromParams } = useParams<{ orgId: string }>();
  const { token } = useAppSelector((s: any) => s.government || {});

  const uuidMatch = location.pathname.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
  const orgId = (orgIdFromParams || uuidMatch?.[0] || '').trim();

  const [page, setPage] = useState<'default' | 'loading' | 'error' | 'success'>('loading');
  const [errorText, setErrorText] = useState<string | null>(null);

  const [organizationType, setOrganizationType] = useState('company');
  const [title, setTitle] = useState('');
  const [tin, setTin] = useState('');
  const [country, setCountry] = useState('');
  const [countryError, setCountryError] = useState<string | null>(null);
  const [tinError, setTinError] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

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

  const countryRegex = /^[A-Za-z]{2}$/;
  const innRegex = /^(?:\d{10}|\d{12})$/;
  const isRussia = useMemo(() => country.trim().toUpperCase() === 'RU', [country]);
  const isForeign = useMemo(() => !!country && !isRussia, [country, isRussia]);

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

  const requisitesObj = requisites
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .reduce((acc: Record<string, string>, line) => {
      const sepIdx = line.indexOf(':') >= 0 ? line.indexOf(':') : line.indexOf('=');
      if (sepIdx > -1) {
        const key = line.slice(0, sepIdx).trim();
        const val = line.slice(sepIdx + 1).trim();
        if (key) acc[key] = val;
      } else {
        acc[line] = '';
      }
      return acc;
    }, {});

  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;

    (async () => {
      try {
        setPage('loading');
        setErrorText(null);

        const resp: any = await apiService.request({ name: 'getOrganizationsList' });
        const payload = resp?.data?.data ?? resp?.data ?? resp;

        let found: ServerOrg | undefined;
        if (Array.isArray(payload)) {
          found = payload.find((o: any) => String(o?.organization_id) === orgId);
        } else if (payload && typeof payload === 'object' && Array.isArray((payload as any).data)) {
          found = (payload as any).data.find((o: any) => String(o?.organization_id) === orgId);
        }

        if (!found) throw new Error('organization_not_found');

        if (!cancelled) {
          setOrganizationType(found.organization_type || 'company');
          setTitle(found.title || found.name_legal_short?.ru || found.name_legal_full?.ru || '');
          setTin(found.tin || '');
          setCountry(found.country || '');

          setNameFullRu(found.name_legal_full?.ru || '');
          setNameShortRu(found.name_legal_short?.ru || '');

          setAddressLegal(found.address_legal || '');
          setAddressMailing(found.address_mailing || '');

          setWebsite(getFirst(found.contact_website));
          setPhone(getFirst(found.contact_phone));
          if (found.contact_phone && Array.isArray(found.contact_phone)) {
            const phones = found.contact_phone.filter(Boolean);
            const main = phones.find((p) => p.title === contactPhoneTitles.phone)?.value || phones[0]?.value || '';
            const extra = phones.find((p) => p.title === contactPhoneTitles.additional)?.value || phones[1]?.value || '';
            setPhone(main);
            setAdditionalPhone(extra);
          } else {
            setPhone('');
            setAdditionalPhone('');
          }
          setEmail(getFirst(found.contact_email));

          setScheduleShort(found.schedule_short || '');
          setScheduleFull(normalizeScheduleToLines(found.schedule_full));

          const reqObj = found.requisites && typeof found.requisites === 'object' ? found.requisites : {};
          const reqLines = Object.entries(reqObj)
            .filter(([k, v]) => k && v != null && String(v).trim().length > 0)
            .map(([k, v]) => `${k}: ${String(v).trim()}`);
          setRequisites(reqLines.join('\n'));
          setAddField1((found.additional_info && (found.additional_info['logo'] as any)) || '');
          setAddField2((found.additional_info && (found.additional_info['description'] as any)) || '');
          setAddField3((found.additional_info && (found.additional_info['title_abbreviation'] as any)) || '');

          setParentOrg(found.parent_organization || '');

          setPage('default');
        }
      } catch (e: any) {
        console.error('load organization error', e);
        if (!cancelled) {
          setPage('error');
          setErrorText('Не удалось загрузить организацию');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const sendDisabled = useMemo(() => {
    return !token || !organizationType || !title || !country || !nameFullRu || !addressLegal;
  }, [token, organizationType, title, country, nameFullRu, addressLegal]);

  const onSave = async () => {
    setSubmitAttempted(true);

    const countryOk = !!country && countryRegex.test(country.trim());
    const tinOk = isForeign ? !!tin : !!tin && innRegex.test(tin);

    if (!countryOk) {
      setCountryError('Код страны должен состоять из 2 латинских букв (например: RU)');
    }
    if (!tinOk) {
      setTinError(isForeign ? 'Укажите налоговый номер' : 'ИНН должен содержать 10 или 12 цифр');
    }
    if (!countryOk || !tinOk) return;

    const isUUID = (v?: string) => !!v && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

    const parentOrganization = typeof parentOrg === 'string' && isUUID(parentOrg.trim()) ? parentOrg.trim() : null;

    const payload = {
      organization_type: organizationType,
      title,
      tin,
      country: country.trim(),
      name_legal_full: { ru: nameFullRu || '' },
      name_legal_short: nameShortRu ? { ru: nameShortRu } : {},
      address_legal: addressLegal,
      address_mailing: addressMailing,
      contact_website: website ? [{ title: 'website', value: website } as Contact] : [],
      contact_phone: [
        ...(phone ? [{ title: contactPhoneTitles.phone, value: phone } as Contact] : []),
        ...(additionalPhone ? [{ title: contactPhoneTitles.additional, value: additionalPhone } as Contact] : [])
      ],
      contact_email: email ? [{ title: 'email', value: email } as Contact] : [],
      schedule_full: linesToScheduleArray(scheduleFull),
      schedule_short: scheduleShort,
      requisites: requisitesObj,
      additional_info:
        addField1 || addField2 || addField3
          ? {
              logo: addField1 || undefined,
              description: addField2 || undefined,
              title_abbreviation: addField3 || undefined
            }
          : {},
      parent_organization: parentOrganization
    };

    try {
      setPage('loading');
      const res: any = await patchOrg(payload as any, orgId, token);
      if (res?.status >= 200 && res?.status < 300) {
        setPage('success');
      } else {
        setPage('error');
        setErrorText('Сохранить изменения не удалось');
      }
    } catch (e) {
      console.error('save organization error', e);
      setPage('error');
      setErrorText('Ошибка при сохранении');
    }
  };

  const onBack = () =>
    navigate(`/w/view/organizations/organization/${orgId}/view`, {
      state: {
        id: orgId,
        title,
        legalName: nameFullRu || nameShortRu || undefined,
        address: addressLegal || addressMailing || undefined,
        contacts: { tel: phone || undefined, email: email || undefined, website: website || undefined },
        scheduleShort: scheduleShort || undefined
      }
    });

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
      placeholder: isForeign ? 'Укажите налоговый номер' : 'Укажите ИНН',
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
      placeholder: 'Укажите страну',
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

    {
      type: 'header',
      id: 'header-1',
      text: 'Дополнительная информация',
      display: extendedSettings
    },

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
    { type: 'telInput', id: 'telInput-1', label: 'Контактный номер телефона', display: extendedSettings, required: false, value: phone, setValue: setPhone },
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
    { type: 'telInput', id: 'telInput-2', label: 'Дополнительный номер телефона', display: extendedSettings, required: false, value: additionalPhone, setValue: setAdditionalPhone },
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

    { type: 'button', id: 'button-1', label: 'Изменить организацию', disabled: sendDisabled, onClick: onSave },
    { type: 'button', id: 'button-2', label: 'Назад', disabled: sendDisabled, onClick: onBack }
  ];

  return page === 'default' ? (
    // @ts-expect-error any
    <LayoutTemplate widgets={widgets} containerClassName="create_profile_layout" pageName="createOrganization" layout={createOrganizationLayout} />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : page === 'error' ? (
    // @ts-expect-error any
    <ErrorPage setPage={() => setPage('default')} text={errorText || ''} />
  ) : page === 'success' ? (
    <SuccessPage text="Изменения сохранены" btnText="Вернуться к организации" onClickMain={onBack} />
  ) : (
    <></>
  );
};

export default EditOrganization;
