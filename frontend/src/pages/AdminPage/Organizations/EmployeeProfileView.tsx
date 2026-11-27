import { ErrorPage, LoadingPage } from '@/components';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { employeePageActionsLayout } from '@/mocks/Dashbords';
import { getUser } from '@/requests';
import { apiService } from '@/services';
import { FC, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

type ServerContact = { title?: string; value?: string };
type ServerEmployeeItem = {
  profile_data?: {
    profile_id?: string;
    profile_type?: 'person' | 'anonymous';
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    birth_date?: string;
    sex?: 'male' | 'female' | string;
    contact_phone?: ServerContact[];
    contact_email?: ServerContact[];
    social_media?: ServerContact[];
    info?: Record<string, { title?: string; value?: string }>;
    photo_main?: string;
    photo_small?: string;
  };
  organization_data?: Array<{
    organization_id?: string;
    title?: string;
    address_legal?: string;
  }>;
  specialty_data?: Array<{ title?: string }>;
};

type Employee = {
  id?: string;
  profileType?: 'person' | 'anonymous' | string;
  fullName?: string;
  birthDate?: string | null;
  sex?: 'male' | 'female' | string | null;
  position?: string;
  workplace?: string;
  contacts?: { phone?: string; email?: string };
  social?: { title?: string; value?: string }[] | null;
  address?: string;
  photo?: string | null;
};

const getFirst = (arr?: ServerContact[]) => (arr && arr.length > 0 && arr[0]?.value ? String(arr[0].value).trim() : undefined);

const joinName = (last?: string, first?: string, middle?: string) => [last, first, middle].filter(Boolean).join(' ').trim() || undefined;

const mapServerToEmployee = (item?: ServerEmployeeItem): Employee | undefined => {
  if (!item) return undefined;
  const p = item.profile_data ?? {};
  const orgItem = (item.organization_data && item.organization_data[0]) || {};
  const spec = (item.specialty_data && item.specialty_data[0]) || {};

  const id = String(p.profile_id || '').trim();
  if (!id) return undefined;

  const fio = joinName(p.last_name, p.first_name, p.middle_name) || id;
  const position = (spec.title || '').trim() || undefined;

  const phone = getFirst(p.contact_phone);
  const email = getFirst(p.contact_email);
  const photo = p.photo_main || p.photo_small || null;

  const workplace = (orgItem.title || '').trim() || undefined;
  const address = (orgItem.address_legal || '').trim() || undefined;

  return {
    id,
    profileType: p.profile_type || 'anonymous',
    fullName: fio,
    birthDate: p.birth_date || null,
    sex: p.sex || null,
    position,
    workplace,
    contacts: { phone, email },
    social: p.social_media ?? null,
    address,
    photo
  };
};

const asHumanSex = (sex?: string | null) => {
  if (!sex) return '—';
  if (sex === 'male') return 'Мужской';
  if (sex === 'female') return 'Женский';
  return sex;
};

const asProfileType = (t?: string | null) => (t === 'person' ? 'Персональный' : t === 'anonymous' ? 'Анонимный' : t || '—');

const EmployeeProfile: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const uuidMatch = location.pathname.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
  const idFromUrl = uuidMatch?.[0] ?? '';

  const stateEmployee = (location.state as any)?.employee as Employee | undefined;

  const [employee, setEmployee] = useState<Employee | undefined>(stateEmployee);
  const [orgId, setOrgId] = useState('');
  const [hasUser, setHasUser] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const id = idFromUrl.trim();
    if (!id) return;

    let cancelled = false;

    (async () => {
      try {
        setErr(null);
        setIsFetching(true);

        const { data }: any = await apiService.request({
          name: 'getEmployeeById',
          pathParams: { employeeId: id }
        });

        const raw: ServerEmployeeItem | undefined = Array.isArray(data?.data) ? data.data.find((x: any) => x?.profile_data?.profile_id === id) : data?.data || data;

        const mapped = mapServerToEmployee(raw);
        if (!mapped) throw new Error('employee_not_found');

        const orgIdFromResponse = raw?.organization_data?.[0]?.organization_id;
        if (orgIdFromResponse && typeof orgIdFromResponse === 'string') {
          setOrgId(orgIdFromResponse);
        }

        try {
          const userResp: any = await getUser(mapped.id!);
          const userData = Array.isArray(userResp?.data) ? userResp.data[0] : userResp?.data;
          const user = Array.isArray(userData?.data) ? userData.data[0] : userData;

          if (user?.login) {
            mapped.contacts = {
              ...mapped.contacts,
              email: mapped.contacts?.email || user.login
            };
            (mapped as any).login = user.login;
            setHasUser(true);
          } else {
            setHasUser(false);
          }
        } catch {
          setHasUser(false);
        }

        if (!cancelled) {
          setEmployee((prev) => ({
            ...mapped,
            ...prev,
            contacts: mapped.contacts || prev?.contacts
          }));
        }
      } catch (e) {
        console.error('fetchEmployeeById error', e);
        if (!cancelled) setErr('Не удалось загрузить данные сотрудника');
      } finally {
        if (!cancelled) setIsFetching(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [idFromUrl]);

  const safeEmployee: Employee = useMemo(
    () =>
      employee || {
        fullName: 'Сотрудник',
        position: '—',
        workplace: '—',
        contacts: { phone: '—', email: '—' },
        address: '—',
        birthDate: null,
        sex: null,
        profileType: 'anonymous',
        social: null,
        photo: null
      },
    [employee]
  );

  const actionButtons = [
    {
      type: 'button',
      id: 'btn-edit-specialty',
      label: 'Изменить должность сотрудника',
      onClick: () => navigate(`/w/search/employee/specialty/edit-specialty/${idFromUrl}`)
    },
    {
      type: 'button',
      id: 'btn-fire-employee',
      label: 'Освободить от должности сотрудника',
      onClick: () => navigate(`/w/search/employee/manage/fire-employee/${idFromUrl}`)
    },
    {
      type: 'button',
      id: 'btn-edit-profile',
      label: 'Изменить профильные данные сотрудника',
      onClick: () => navigate(`/w/action/employee/manage/edit-profile/${idFromUrl}`)
    },
    {
      type: 'button',
      id: 'btn-edit-user',
      label: 'Изменить пользовательские данные сотрудника',
      disabled: !hasUser,
      onClick: () => navigate(`/w/action/employee/manage/edit-user/${idFromUrl}`)
    },
    {
      type: 'button',
      id: 'btn-back',
      label: 'Назад к списку сотрудников',
      onClick: () => navigate(`/w/view/organizations/organization/${orgId}/employees`)
    }
  ];

  if (isFetching) return <LoadingPage />;
  if (err) return <ErrorPage setPage={() => {}} />;
  if (!employee) return <ErrorPage setPage={() => {}} />;

  return (
    <div className="admin-list space-y-4">
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-3">
          <div className="rounded-xl overflow-hidden bg-slate-100 aspect-[3/4] flex items-center justify-center">
            {safeEmployee.photo ? <img src={safeEmployee.photo} alt={safeEmployee.fullName || 'Сотрудник'} className="w-full h-full object-cover" /> : <div className="text-slate-400">нет фото</div>}
          </div>
        </div>

        <div className="col-span-12 md:col-span-9 space-y-4">
          <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
            <div className="text-2xl font-semibold">{safeEmployee.fullName || safeEmployee.id || 'Сотрудник'}</div>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
            <div className="text-sm opacity-60">Логин</div>
            <div className="mt-1 text-lg font-medium">{(employee as any)?.login || '—'}</div>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
            <div className="text-sm opacity-60">Должность</div>
            <div className="mt-1 text-lg font-medium">{safeEmployee.position || '—'}</div>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-6">
              <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
                <div className="text-sm opacity-60">Личные данные</div>
                <div className="mt-2 text-sm space-y-1">
                  <div>
                    <span className="opacity-60">Пол:&nbsp;</span>
                    <span>{asHumanSex(safeEmployee.sex)}</span>
                  </div>
                  <div>
                    <span className="opacity-60">Дата рождения:&nbsp;</span>
                    <span>{safeEmployee.birthDate || '—'}</span>
                  </div>
                  <div>
                    <span className="opacity-60">Тип профиля:&nbsp;</span>
                    <span>{asProfileType(safeEmployee.profileType)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-6">
              <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
                <div className="text-sm opacity-60">Контакты</div>
                <div className="mt-1 space-y-1 text-sm">
                  <div>{safeEmployee.contacts?.phone || '—'}</div>
                  <div className="truncate">{safeEmployee.contacts?.email || '—'}</div>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 lg:col-span-6">
              <div className="rounded-xl bg-white border border-slate-200 px-4 py-3">
                <div className="text-sm opacity-60">Место работы</div>
                <div className="mt-1 font-medium">{safeEmployee.workplace || '—'}</div>
                <div className="mt-2 text-sm text-slate-600">
                  <div className="opacity-60">Адрес:</div>
                  <div>{safeEmployee.address || '—'}</div>
                </div>
              </div>
            </div>
          </div>
          {/* @ts-expect-error any */}
          <LayoutTemplate widgets={actionButtons} containerClassName="create_profile_layout" pageName="employeePage" layout={employeePageActionsLayout} />
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;
