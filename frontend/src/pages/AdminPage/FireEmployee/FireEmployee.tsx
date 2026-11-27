import { useEffect, useState } from 'react';
import { fireEmployeeLayout } from '@/mocks/Dashbords';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { ErrorPage, LoadingPage, SuccessPage } from '@/components';
import { getEmpInfo } from '@/utils';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ProfileInfo } from '@/types';
import { fireEmp } from '@/requests';
import { useAppSelector } from '@/hooks';

const reasons = [
  {
    label: 'соглашение сторон',
    value: 'mutual_agreement'
  },
  {
    label: 'по инициативе работника',
    value: 'employee_initiative'
  },
  {
    label: 'по инициативе работодателя',
    value: 'employer_initiative'
  },
  {
    label: 'истечение срока трудового договора (контракта)',
    value: 'contract_expiration'
  },
  {
    label: 'перевод к другому работодателю',
    value: 'employee_transfer'
  },
  {
    label: 'окончание совмещения должностей',
    value: 'combination_end'
  },
  {
    label: 'прочее',
    value: 'other'
  }
];

const FireEmployee = () => {
  const [empInfo, setEmpInfo] = useState<ProfileInfo>();
  const [specialties, setSpecialties] = useState<{ organizationId: string; specialtyId: string; active: boolean }[]>([]);
  const [orgs, setOrgs] = useState<{ id: string; active: boolean }[]>([]);
  const [reason, setReason] = useState('');
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');
  const { empId, section, block, action } = useParams();
  const { token } = useAppSelector((state) => state.government);
  const navigate = useNavigate();
  const location = useLocation();
  const [sendDisabled, setSendDisabled] = useState(true);
  const [page, setPage] = useState('loading');

  useEffect(() => {
    if (!empId) {
      navigate(`/w/search/${section}/${block}/${action}/`);
      return;
    }
    getEmpInfo(empId, setEmpInfo);
  }, []);

  useEffect(() => {
    if (!empInfo) return;
    setPage('default');
    const empSpecialties = empInfo.organizationData
      ?.map((el) => {
        return el.specialties.map((spec) => ({
          organizationId: el.id,
          specialtyId: spec.id,
          active: true
        }));
      })
      .flat();
    const activeOrgs = empInfo.organizationData?.map((el) => ({
      id: el.id,
      active: true
    }));
    if (activeOrgs) setOrgs(activeOrgs);
    if (empSpecialties) setSpecialties(empSpecialties);
  }, [empInfo]);

  const handleSend = async () => {
    if (!empId || !token) return;
    setPage('loading');
    const info = specialties
      .filter((spec) => !spec.active)
      .map((spec) => ({
        organization_id: spec.organizationId,
        specialty_id: spec.specialtyId,
        reason: reason,
        end_date: date,
        comment: comment
      }));
    const result = await fireEmp(info, empId, token);
    if (result.status !== 200) setPage('error');
    else setPage('success');
  };

  useEffect(() => {
    if (specialties.find((el) => !el.active)) setSendDisabled(false);
    else setSendDisabled(true);
  }, [specialties]);

  const widgets = [
    {
      type: 'empCard',
      id: 'empCard-1',
      empInfo: empInfo
    },
    {
      type: 'paragraph',
      id: 'paragraph-1',
      value:
        '1. Выберите в организации должность, от которой нужно освободить сотрудника. Вы можете выбрать организацию целиком, в таком случае сотрудник будет считаться уволенным со всех должностей внутри организации',
      styles: {
        color: '#595D62',
        fontSize: '14px',
        lineHeight: '24px'
      }
    },
    {
      type: 'checkboxList',
      id: 'checkboxList-1',
      empInfo: empInfo,
      specialties: specialties,
      setSpecialties: setSpecialties,
      orgs: orgs,
      setOrgs: setOrgs
    },
    {
      type: 'paragraph',
      id: 'paragraph-2',
      value: '2. Затем выберите причину и укажите дату увольнения сотрудника, при необходимости добавьте комментарий',
      styles: {
        color: '#595D62',
        fontSize: '14px',
        lineHeight: '24px'
      }
    },
    {
      type: 'divider',
      id: 'divider-1',
      color: '#E2E3E6',
      height: '100%'
    },
    {
      type: 'select',
      id: 'select-1',
      label: 'Причина увольнения',
      required: false,
      options: reasons,
      selected: reason,
      setSelected: setReason
    },
    {
      type: 'dateInput',
      id: 'dateInput-1',
      label: 'Дата увольнения',
      required: false,
      value: date,
      setValue: setDate
      // maxDate: new Date().toISOString().split('T')[0]
    },
    {
      type: 'textInput',
      id: 'textInput-1',
      label: 'Комментарий',
      required: false,
      value: comment,
      setValue: setComment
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
      type: 'button',
      id: 'button-2',
      label: 'Освободить от должности',
      onClick: handleSend,
      disabled: sendDisabled
    }
  ];

  useEffect(() => {
    if (page === 'error' || page === 'success') {
      setReason('');
      setDate('');
      setComment('');
      setSendDisabled(true);
    }
  }, [page]);

  return page === 'default' ? (
    // @ts-ignore
    <LayoutTemplate widgets={widgets} containerClassName="fire_employee_layout" pageName="fireEmployee" layout={fireEmployeeLayout} />
  ) : page === 'error' ? (
    <ErrorPage setPage={setPage} />
  ) : page === 'success' ? (
    <SuccessPage
      text="Сотрудник освобожден от должности"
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

export default FireEmployee;
