import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles } from '@/constants';
import { apiService } from '@/services';
import { FC, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type ServerContact = { title?: string; value?: string };
type ServerOrg = {
  organization_id: string;
  organization_type?: string;
  title?: string;
  tin?: string;
  country?: string;
  name_legal_full?: { ru?: string };
  name_legal_short?: { ru?: string };
  address_legal?: string;
  address_mailing?: string;
  contact_website?: ServerContact[];
  contact_phone?: ServerContact[];
  contact_email?: ServerContact[];
  schedule_full?: string[];
  schedule_short?: string;
  requisites?: Record<string, string>;
  additional_info?: Record<string, string>;
  parent_organization?: string;
};

type Org = {
  id: string;
  title: string;
  legalName?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  scheduleShort?: string;
  raw?: ServerOrg;
};

const getFirst = (arr?: ServerContact[]) => (arr && arr.length > 0 && arr[0]?.value ? String(arr[0].value).trim() : undefined);

const shouldShowTitle = (title?: string) => {
  const t = (title || '').toLowerCase();
  return !!t && t !== contactPhoneTitles.phone && t !== contactPhoneTitles.additional;
};

const getPhoneContacts = (contacts?: ServerContact[] | null) => {
  if (!Array.isArray(contacts)) return { phone: null as ServerContact | null, optional: [] as ServerContact[] };
  const prepared = contacts.filter((item) => item && item.value).map((item) => ({ ...item, title: (item?.title || '').trim() }));
  const phoneIdxRaw = prepared.findIndex((item) => item.title.toLowerCase() === contactPhoneTitles.phone);
  const phoneIdx = phoneIdxRaw >= 0 ? phoneIdxRaw : prepared.length ? 0 : -1;
  const phone = phoneIdx >= 0 ? prepared[phoneIdx] : null;
  const optional = prepared.filter((_, idx) => idx !== phoneIdx);
  return { phone, optional };
};

const formatPhone = (c?: ServerContact | null) => {
  if (!c || !c.value) return undefined;
  return shouldShowTitle(c.title) ? `${c.value} — ${c.title}` : c.value;
};

const mapServerToUI = (list: ServerOrg[]): Org[] =>
  (list || [])
    .map((o) => {
      const id = String(o.organization_id || '').trim();
      const title = String(o.title ?? o.name_legal_short?.ru ?? o.name_legal_full?.ru ?? '').trim();

      const legalName = o.name_legal_full?.ru || o.name_legal_short?.ru;
      const address = (o.address_legal || o.address_mailing || '').trim() || undefined;
      const phones = getPhoneContacts(o.contact_phone);

      return {
        id,
        title,
        legalName: legalName?.trim(),
        address,
        phone: formatPhone(phones.phone) || formatPhone(phones.optional[0]),
        email: getFirst(o.contact_email),
        website: getFirst(o.contact_website),
        scheduleShort: o.schedule_short || undefined,
        raw: o
      } as Org;
    })
    .filter((o) => o.id && o.title)
    .sort((a, b) => a.title.localeCompare(b.title, 'ru'));

const OrganizationsView: FC = () => {
  const pageName = 'organizationsView';
  const navigate = useNavigate();

  const [orgs, setOrgs] = useState<Org[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState('');

  const fetchOrganizations = async (): Promise<Org[]> => {
    const resp: any = await apiService.request({ name: 'getOrganizationsList' });
    const data: ServerOrg[] = Array.isArray(resp?.data?.data) ? resp.data?.data : [];
    return mapServerToUI(data);
  };

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const data = await fetchOrganizations();
        if (!data.length) setErr('Организации не найдены');
        setOrgs(data);
      } catch (e) {
        console.error('getOrganizationsList error:', e);
        setErr('Не удалось загрузить организации');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return orgs;
    return orgs.filter(
      (o) =>
        o.title.toLowerCase().includes(s) ||
        (o.legalName || '').toLowerCase().includes(s) ||
        (o.address || '').toLowerCase().includes(s) ||
        (o.phone || '').toLowerCase().includes(s) ||
        (o.email || '').toLowerCase().includes(s) ||
        (o.website || '').toLowerCase().includes(s)
    );
  }, [q, orgs]);

  const openOrg = (o: Org) =>
    navigate(`/w/view/organizations/organization/${o.id}/view`, {
      state: o
    });

  return (
    <>
      <LayoutTemplate widgets={[]} widgetType="element" containerClassName="admin-grid" pageName={pageName} layout={{ rowHeight: 10, lgCols: 12, margin: 8, grid: { lg: [] } }} />

      <div className="admin-list space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск" className="input input-bordered w-96" />
          <button onClick={() => navigate('/w/action/organizations/manage/create-org')} className="rounded-xl px-4 py-2 bg-[#F86642] text-white hover:opacity-90 transition">
            Создать организацию
          </button>
        </div>

        {loading && <div className="rounded-xl bg-white border border-slate-200 px-4 py-6 text-slate-500">Загрузка...</div>}
        {!loading && err && <div className="rounded-xl bg-white border border-slate-200 px-4 py-6 text-slate-500">{err}</div>}

        {!loading &&
          !err &&
          (filtered.length === 0 ? (
            <div className="rounded-xl bg-white border border-slate-200 px-4 py-6 text-center text-slate-500">Ничего не найдено</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((o) => (
                <button key={o.id} onClick={() => openOrg(o)} className="group text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 opacity-90 group-hover:opacity-100 transition" />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{o.title}</div>
                      {o.legalName && <div className="text-xs text-slate-500 truncate">{o.legalName}</div>}
                      {o.address && <div className="mt-2 text-sm text-slate-600 truncate">{o.address}</div>}
                      {(o.phone || o.email || o.website || o.scheduleShort) && (
                        <div className="mt-3 flex flex-col gap-1 text-sm text-slate-600">
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {o.phone && <span className="truncate">{o.phone}</span>}
                            {o.email && <span className="truncate opacity-80">{o.email}</span>}
                            {o.website && <span className="truncate opacity-80">{o.website}</span>}
                          </div>
                          {o.scheduleShort && <div className="text-slate-500 text-xs">График: {o.scheduleShort}</div>}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wide text-slate-500">Перейти к организации</span>
                    <span className="text-slate-400 group-hover:text-blue-600 transition">→</span>
                  </div>
                </button>
              ))}
            </div>
          ))}
      </div>
    </>
  );
};

export default OrganizationsView;
