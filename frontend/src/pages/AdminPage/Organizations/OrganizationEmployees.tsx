import { ErrorPage, LoadingPage } from '@/components';
import Avatar from '@/components/Avatar/Avatar';
import { apiService } from '@/services';
import { FC, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';

type ServerContact = { title?: string; value?: string };
type ServerEmployeeItem = {
  profile_data?: {
    profile_id?: string;
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    birth_date?: string;
    sex?: string;
    profile_type?: string;
    contact_phone?: ServerContact[];
    contact_email?: ServerContact[];
    photo_main?: string;
    photo_small?: string;
  };
  organization_data?: Array<{
    title?: string;
    address_legal?: string;
  }>;
  specialty_data?: Array<{
    title?: string;
  }>;
};

type Employee = {
  id: string;
  fio?: string;
  position?: string;
  workplace?: string;
  contacts?: { phone?: string; email?: string };
  address?: string;
  photo?: string | null;
  sex?: string;
  birthDate?: string;
  profileType?: string;
};

const getFirst = (arr?: ServerContact[]) => (arr && arr.length > 0 && arr[0]?.value ? String(arr[0].value).trim() : undefined);

const joinName = (last?: string, first?: string, middle?: string) => [last, first, middle].filter(Boolean).join(' ').trim() || undefined;

const OrganizationEmployees: FC = () => {
  const isUUID = (v?: string) => !!v && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

  const params = useParams<{ type?: string; section?: string; block?: string; action?: string; empId?: string }>();
  const orgId = [params.empId, params.action].find(isUUID) || '';

  const { state } = useLocation() as { state?: { orgTitle?: string } };
  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const active = sp.get('emp') || undefined;

  const mapEmployees = (list: ServerEmployeeItem[]): Employee[] =>
    (list || [])
      .map((item) => {
        const p = item.profile_data ?? {};
        const orgItem = (item.organization_data && item.organization_data[0]) || {};
        const spec = (item.specialty_data && item.specialty_data[0]) || {};

        const id = String(p.profile_id || '').trim();
        if (!id) return null;

        const fio = joinName(p.last_name, p.first_name, p.middle_name) || id;
        const position = (spec.title || '').trim() || undefined;

        const phone = getFirst(p.contact_phone);
        const email = getFirst(p.contact_email);
        const photo = p.photo_main || p.photo_small || null;

        const workplace = (orgItem.title || '').trim() || undefined;
        const address = (orgItem.address_legal || '').trim() || undefined;

        const sex = p.sex || undefined;
        const birthDate = p.birth_date || undefined;
        const profileType = p.profile_type || undefined;

        return {
          id,
          fio,
          position,
          workplace,
          contacts: { phone, email },
          address,
          photo,
          sex,
          birthDate,
          profileType
        } as Employee;
      })
      .filter(Boolean) as Employee[];

  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const { data }: any = await apiService.request({
          name: 'getEmployessByOrgId',
          pathParams: { orgId, ignoreLinkWeight: true }
        });
        const raw: ServerEmployeeItem[] = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
        if (!cancelled) setEmployees(mapEmployees(raw));
      } catch (e: any) {
        console.error('fetchEmployees error', e);
        if (!cancelled) {
          setEmployees([]);
          setErr(e);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const list = useMemo(() => employees, [employees]);

  const filtered = useMemo(() => {
    const v = q.trim().toLowerCase();
    if (!v) return list;
    return list.filter((e) => {
      const fio = (e.fio || e.id || '').toLowerCase();
      const pos = (e.position || '').toLowerCase();
      const phone = (e.contacts?.phone || '').toLowerCase();
      const email = (e.contacts?.email || '').toLowerCase();
      const wp = (e.workplace || '').toLowerCase();
      return fio.includes(v) || pos.includes(v) || phone.includes(v) || email.includes(v) || wp.includes(v);
    });
  }, [q, list]);

  const go = (e: Employee) => {
    navigate(`/w/view/organizations/employees/${e.id}/view`, {
      state: {
        employee: {
          id: e.id,
          fullName: e.fio || e.id,
          position: e.position,
          workplace: e.workplace,
          address: e.address,
          photo: e.photo,
          contacts: e.contacts,
          sex: e.sex,
          birthDate: e.birthDate,
          profileType: e.profileType
        }
      }
    });
  };

  if (loading) {
    return <LoadingPage />;
  }

  // @ts-expect-error any
  if (err && err?.response?.status === 404) {
    return (
      <div className="p-6 flex flex-col items-center justify-center text-center">
        <div className="text-2xl font-semibold mb-4">{state?.orgTitle || 'Сотрудники организации'}</div>

        <div className="rounded-xl border border-slate-200 bg-white px-8 py-10 text-slate-500 max-w-xl w-full">Сотрудников не найдено.</div>

        <div className="mt-8 flex flex-col items-center gap-4 w-full max-w-sm">
          <button
            type="button"
            onClick={() => navigate('/w/action/employee/manage/create-profile')}
            className="w-full rounded-xl px-6 py-3 bg-[#F86642] text-white font-medium hover:opacity-90 transition"
          >
            Создать профиль для сотрудника
          </button>

          <button type="button" onClick={() => navigate('/w/action/user/manage/create-user')} className="w-full rounded-xl px-6 py-3 bg-[#F86642] text-white font-medium hover:opacity-90 transition">
            Создать пользователя для сотрудника
          </button>
          <button
            type="button"
            onClick={() => navigate('/w/search/employee/manage/hire-employee')}
            className="w-full rounded-xl px-6 py-3 bg-[#F86642] text-white font-medium hover:opacity-90 transition"
          >
            Поиск сотрудника для приема на работу
          </button>
        </div>
      </div>
    );
  }

  if (err && !loading) {
    return <ErrorPage setPage={() => {}} />;
  }

  return (
    <div className="p-6">
      <div className="text-2xl font-semibold mb-4">{state?.orgTitle || 'Сотрудники организации'}</div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <input
          className="w-full md:w-96 rounded-xl border border-slate-200 px-4 py-2 outline-none focus:border-slate-400"
          placeholder="Поиск (ФИО, должность, телефон, email)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          disabled={loading}
        />

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => navigate('/w/action/employee/manage/create-profile')} className="rounded-xl px-4 py-2 bg-[#F86642] text-white hover:opacity-90 transition">
            Создать профиль для сотрудника
          </button>

          <button type="button" onClick={() => navigate('/w/action/user/manage/create-user')} className="rounded-xl px-4 py-2 bg-[#F86642] text-white hover:opacity-90 transition">
            Создать пользователя для сотрудника
          </button>
          <button type="button" onClick={() => navigate('/w/search/employee/manage/hire-employee/')} className="rounded-xl px-4 py-2 bg-[#F86642] text-white hover:opacity-90 transition">
            Добавить должность сотруднику
          </button>
          <button type="button" onClick={() => navigate(`/w/view/organizations/organization/${orgId}/view`)} className="rounded-xl px-4 py-2 bg-[#F86642] text-white hover:opacity-90 transition">
            Назад к информации об организации
          </button>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden bg-white border border-slate-200">
        <div className="grid grid-cols-[48px_1.4fr_1fr_1.2fr_32px] items-center gap-4 px-6 py-3 text-xs uppercase text-slate-500 bg-slate-50">
          <input type="checkbox" aria-label="select all" disabled />
          <div>Сотрудник</div>
          <div>Должность</div>
          <div>Контакты</div>
          <div />
        </div>

        <div className="divide-y">
          {filtered.map((e) => {
            const isActive = active === e.id;
            return (
              <button
                key={e.id}
                onClick={() => go(e)}
                className={[
                  'w-full grid grid-cols-[48px_1.4fr_1fr_1.2fr_32px] items-center gap-4 px-6 py-4 text-left hover:bg-slate-50 transition',
                  isActive ? 'bg-amber-50 ring-1 ring-[#F86642]/30 border-l-4 border-l-[#F86642]' : ''
                ].join(' ')}
              >
                <input type="checkbox" onClick={(ev) => ev.stopPropagation()} aria-label={`select ${e.fio || e.id}`} />

                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
                    {e.photo && (
                      <Avatar
                        img_small={e.photo}
                        alt={e.fio || e.id}
                        className='w-full h-full object-cover'
                        referrerPolicy='no-referrer'
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{e.fio || e.id}</div>
                  </div>
                </div>

                <div className="text-slate-700 truncate">{e.position || '—'}</div>

                <div className="text-sm text-slate-600 truncate">
                  <div className="truncate">{e.contacts?.phone || '—'}</div>
                  <div className="truncate opacity-80">{e.contacts?.email || '—'}</div>
                </div>

                <div className="text-slate-400">→</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrganizationEmployees;
