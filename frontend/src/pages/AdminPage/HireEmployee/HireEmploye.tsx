import { useEffect, useState } from 'react';
import { hireEmployeeLayout } from '@/mocks/Dashbords';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import { getEmpInfo } from '@/utils';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ProfileInfo, SelectOption } from '@/types';
import { fetchSpecialties, hireEmp } from '@/requests';
import { useAppSelector } from '@/hooks';

const workFormatOptions = [
  {
    label: 'офис',
    value: 'office'
  },
  {
    label: 'удаленно',
    value: 'remote'
  },
  {
    label: 'гибрид',
    value: 'hybrid'
  }
];

const contractOptions = [
  {
    label: 'трудовой',
    value: 'employment'
  },
  {
    label: 'ГПХ',
    value: 'civil'
  },
  {
    label: 'самозанятый',
    value: 'self-employed'
  },
  {
    label: 'прочее',
    value: 'other'
  }
];

const workerCategories = [
  {
    label: 'Специалист',
    value: 'specialist'
  },
  {
    label: 'Руководитель',
    value: 'leader'
  }
];

const HireEmployee = () => {
  const [empInfo, setEmpInfo] = useState<ProfileInfo>();
  const [orgs, setOrgs] = useState<SelectOption[]>([]);
  const [specialtiesData, setSpecialtiesData] = useState<SelectOption[]>([]);
  const [chosenOrg, setChosenOrg] = useState('');
  const [chosenSpec, setChosenSpec] = useState('');
  const [chosenFormat, setChosenFormat] = useState('');
  const [chosenContract, setChosenContract] = useState('');
  const [schedule, setSchedule] = useState('');
  const [engagement, setEngagement] = useState<number>();
  const [category, setCategory] = useState<SelectOption>();
  const [weight, setWeight] = useState<number>();
  const [extendedSettings, setExtendedSettings] = useState(false);
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');
  const [sendDisabled, setSendDisabled] = useState(true);
  const [page, setPage] = useState('default');
  const { empId, section, block, action } = useParams();
  const { organizations, token } = useAppSelector((state) => state.government);
  const navigate = useNavigate();
  const location = useLocation();

  const getSpecialties = async () => {
    setPage('loading');
    const specialties = await fetchSpecialties(token);

    const formattedSpecialties = specialties.data.map((el: any) => {
      return {
        value: el.specialty_id,
        label: el.title.RU || el.title.EN || el.title.ru || el.title.en
      };
    });
    setSpecialtiesData(formattedSpecialties);
    setPage('default');
  };

  const toggleSettings = () => setExtendedSettings(!extendedSettings);

  useEffect(() => {
    if (!empId) {
      navigate(`/w/search/${section}/${block}/${action}/`);
      return;
    }
    getEmpInfo(empId, setEmpInfo);
  }, []);

  useEffect(() => {
    if (!token) return;
    getSpecialties();
  }, [token]);

  useEffect(() => {
    if (!organizations?.length) return;
    const formattedOrgs = organizations.map((el) => ({
      label: el.additional_info?.title_abbreviation || el.title,
      value: el.organization_id
    }));
    setOrgs(formattedOrgs);
  }, [organizations]);

  const handleSend = async () => {
    if (!empId || !token || !chosenOrg || !chosenSpec) return;
    setPage('loading');
    const info = {
      profile_id: empId,
      schedule_short: schedule,
      specialty_id: chosenSpec,
      specialty_weight: weight || undefined,
      start_work_date: date || undefined,
      work_format: chosenFormat || undefined,
      engagement: engagement || undefined,
      category: category?.value,
      agreement_type: chosenContract || undefined,
      additional_info: {
        comment: comment
      }
    };
    const result = await hireEmp(info, chosenOrg, token);
    if (result.status !== 200) setPage('error');
    else setPage('success');
  };

  const widgets = [
    {
      type: 'empCard',
      id: 'empCard-1',
      empInfo: empInfo
    },
    {
      type: 'select',
      id: 'select-1',
      label: 'Организация',
      required: true,
      options: orgs,
      selected: chosenOrg,
      setSelected: setChosenOrg
    },
    {
      type: 'select',
      id: 'select-2',
      label: 'Должность',
      required: true,
      options: specialtiesData,
      selected: chosenSpec,
      setSelected: setChosenSpec
    },
    {
      type: 'dateInput',
      id: 'dateInput-1',
      label: 'Дата начала работы',
      required: false,
      value: date,
      setValue: setDate
    },
    {
      type: 'buttonNoBorder',
      id: 'buttonNoBorder-1',
      label: extendedSettings ? 'Скрыть расширенные настройки' : 'Расширенные настройки',
      onClick: toggleSettings
    },
    {
      type: 'select',
      id: 'select-3',
      label: 'Формат работы',
      required: false,
      display: extendedSettings,
      options: workFormatOptions,
      selected: chosenFormat,
      setSelected: setChosenFormat
    },
    {
      type: 'textInput',
      id: 'textInput-1',
      label: 'Расписание',
      display: extendedSettings,
      required: false,
      value: schedule,
      setValue: setSchedule,
      placeholder: 'Укажите расписание в любом формате'
    },
    {
      type: 'select',
      id: 'select-4',
      label: 'Договор',
      required: false,
      display: extendedSettings,
      options: contractOptions,
      selected: chosenContract,
      setSelected: setChosenContract
    },
    {
      type: 'textInput',
      id: 'textInput-2',
      label: 'Занятость',
      display: extendedSettings,
      required: false,
      value: engagement,
      setValue: setEngagement,
      placeholder: 'Введите число от 0 до 1',
      inputType: 'number'
    },
    {
      type: 'textInput',
      id: 'textInput-3',
      label: 'Вес должности',
      display: extendedSettings,
      required: false,
      value: weight,
      setValue: setWeight,
      placeholder: 'Введите число от 0 до 1',
      inputType: 'number'
    },
    {
      type: 'textInput',
      id: 'textInput-4',
      label: 'Дополнительная информация',
      display: extendedSettings,
      required: false,
      value: comment,
      setValue: setComment,
      placeholder: 'Введите текст'
    },
    {
      type: 'button',
      id: 'button-1',
      label: 'Назад',
      backgroundColor: '#F6F7FA',
      color: '#595D62',
      onClick: () => navigate(location?.state?.prevUrl ? location?.state?.prevUrl : `/w/search/employee/${empId}`)
    },
    {
      type: 'radioInput',
      id: 'radioInput-1',
      label: 'Категория работника',
      display: extendedSettings,
      required: false,
      value: category,
      setValue: setCategory,
      options: workerCategories
    },
    {
      type: 'button',
      id: 'button-2',
      label: 'Принять',
      onClick: handleSend,
      disabled: sendDisabled
    }
  ];

  useEffect(() => {
    if (empId && chosenOrg && chosenSpec) setSendDisabled(false);
    else setSendDisabled(true);
  }, [empId, chosenOrg, chosenSpec]);

  useEffect(() => {
    if (page === 'error' || page === 'success') {
      setChosenOrg('');
      setChosenSpec('');
      setChosenFormat('');
      setChosenContract('');
      setSchedule('');
      setCategory(undefined);
      setEngagement(undefined);
      setWeight(undefined);
      setExtendedSettings(false);
      setDate('');
      setComment('');
      setSendDisabled(true);
    }
  }, [page]);

  return page === 'default' ? (
    // @ts-ignore
    <LayoutTemplate widgets={widgets} containerClassName="hire_employee_layout" pageName="hireEmployee" layout={hireEmployeeLayout} />
  ) : page === 'error' ? (
    <ErrorPage setPage={setPage} />
  ) : page === 'success' ? (
    <SuccessPage
      text="Сотрудник принят на работу"
      btnText="Выбрать другого сотрдуника"
      onClickMain={() => navigate('/w/search/employee')}
      additionalBtnText="Продолжить с этим сотрудником"
      onClickAdditional={() => navigate(`/w/search/employee/${empId}`)}
    />
  ) : page === 'loading' ? (
    <LoadingPage />
  ) : (
    <></>
  );
};

export default HireEmployee;
