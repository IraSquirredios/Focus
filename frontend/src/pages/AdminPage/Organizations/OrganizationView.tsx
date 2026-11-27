import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { contactPhoneTitles } from '@/constants';
import { apiService } from '@/services';
import { FC, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';

type ServerContact = { title?: string; value?: string };
type ServerOrg = {
  organization_id: string;
  title?: string;
  name_legal_full?: { ru?: string };
  name_legal_short?: { ru?: string };
  address_legal?: string;
  address_mailing?: string;
  contact_phone?: ServerContact[];
  contact_email?: ServerContact[];
  contact_website?: ServerContact[];
  schedule_full?: string[];
  schedule_short?: string;
};

type PhoneContacts = { phone: ServerContact | null; optional: ServerContact[] };

type OrgData = {
  id: string;
  title: string;
  legalName?: string;
  address?: string;
  contacts: { tel?: string; optional?: string[]; email?: string; website?: string };
  scheduleShort?: string;
  raw?: ServerOrg;
};

const shouldShowTitle = (title?: string) => {
  const t = (title || '').toLowerCase();
  return !!t && t !== contactPhoneTitles.phone && t !== contactPhoneTitles.additional;
};

const formatPhone = (c?: ServerContact | null) => {
  if (!c || !c.value) return undefined;
  return shouldShowTitle(c.title) ? `${c.value} — ${c.title}` : c.value;
};

const getPhoneContacts = (contacts?: ServerContact[] | null): PhoneContacts => {
  if (!Array.isArray(contacts)) return { phone: null, optional: [] };
  const prepared = contacts.filter((item) => item && item.value).map((item) => ({ ...item, title: (item?.title || '').trim() }));
  const phoneIdxRaw = prepared.findIndex((item) => item.title.toLowerCase() === contactPhoneTitles.phone);
  const phoneIdx = phoneIdxRaw >= 0 ? phoneIdxRaw : prepared.length ? 0 : -1;
  const phone = phoneIdx >= 0 ? prepared[phoneIdx] : null;
  const optional = prepared.filter((_, idx) => idx !== phoneIdx);
  return { phone, optional };
};

const getFirst = (arr?: ServerContact[]) => (arr && arr.length > 0 && arr[0]?.value ? String(arr[0].value).trim() : undefined);

const mapServerOrg = (o: ServerOrg): OrgData => {
  const title = String(o.title ?? o.name_legal_short?.ru ?? o.name_legal_full?.ru ?? '').trim();
  const legalName = o.name_legal_full?.ru || o.name_legal_short?.ru;
  const address = (o.address_legal || o.address_mailing || '').trim() || undefined;
  const phones = getPhoneContacts(o.contact_phone);
  return {
    id: String(o.organization_id || '').trim(),
    title,
    legalName: legalName?.trim(),
    address,
    contacts: {
      tel: formatPhone(phones.phone),
      optional: phones.optional.map((p) => formatPhone(p)).filter(Boolean) as string[],
      email: getFirst(o.contact_email),
      website: getFirst(o.contact_website)
    },
    scheduleShort: o.schedule_short || undefined,
    raw: o
  };
};

const OrgInfo: FC<{ org: OrgData }> = ({ org }) => {
  const list = [org.contacts.tel, ...(org.contacts.optional || [])].filter(Boolean) as string[];
  const phoneLine = list.length ? Array.from(new Set(list)).join(', ') : '—';

  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 lg:col-span-8">
        <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-3">
          {org.legalName && (
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">Юридическое название</div>
              <div className="text-slate-900">{org.legalName}</div>
            </div>
          )}
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">Адрес</div>
            <div className="text-slate-900">{org.address || '—'}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-500">Контакты</div>
            <div className="text-slate-900 space-y-1">
              <div>Телефон: {phoneLine}</div>
              <div>Email: {org.contacts.email || '—'}</div>
              <div>Сайт: {org.contacts.website || '—'}</div>
            </div>
          </div>
          {org.scheduleShort && (
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-500">График</div>
              <div className="text-slate-900">{org.scheduleShort}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const OrganizationView: FC = () => {
  const { state } = useLocation();
  const { orgId: orgIdParam } = useParams<{ orgId: string }>();
  const [sp] = useSearchParams();

  const stateOrg = (state as Partial<OrgData> | undefined) || undefined;

  const uuidMatch = window.location.pathname.match(/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
  const orgIdFromPath = uuidMatch?.[0] || '';

  const [org, setOrg] = useState<OrgData>(() => ({
    id: (stateOrg?.id || orgIdParam || orgIdFromPath || '').trim(),
    title: stateOrg?.title || (sp.get('title') ? decodeURIComponent(sp.get('title')!) : 'Организация'),
    legalName: stateOrg?.legalName,
    address: stateOrg?.address || sp.get('address') || undefined,
    contacts: {
      tel: stateOrg?.contacts?.tel || sp.get('tel') || undefined,
      email: stateOrg?.contacts?.email || sp.get('email') || undefined,
      website: stateOrg?.contacts?.website || sp.get('website') || undefined
    },
    scheduleShort: stateOrg?.scheduleShort
  }));

  const orgId = org.id;

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchOrg = async () => {
      if (!orgId) return;
      setLoading(true);
      setErr(null);
      try {
        const resp: any = await apiService.request({ name: 'getOrganizationsList' });
        const payload = resp?.data?.data ?? resp?.data ?? resp;

        let found: ServerOrg | undefined;
        if (Array.isArray(payload)) {
          found = payload.find((o: any) => String(o?.organization_id) === orgId);
        } else if (payload && typeof payload === 'object' && Array.isArray((payload as any).data)) {
          found = (payload as any).data.find((o: any) => String(o?.organization_id) === orgId);
        }

        if (!cancelled && found) {
          setOrg(mapServerOrg(found));
        }
      } catch (e) {
        console.error('fetch org error:', e);
        if (!cancelled) setErr('Не удалось загрузить организацию');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOrg();
    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const layout = useMemo(() => ({ rowHeight: 10, lgCols: 12, margin: 8, grid: { lg: [] as any } }), []);

  return (
    <>
      <LayoutTemplate widgets={[]} widgetType="element" containerClassName="admin-grid" pageName="organization-view" layout={layout} />

      <div className="text-2xl font-semibold mb-4">{org.title}</div>

      {loading && <div className="rounded-xl bg-white border border-slate-200 px-4 py-6 text-slate-500">Загрузка...</div>}
      {err && !loading && <div className="rounded-xl bg-white border border-slate-200 px-4 py-6 text-slate-500">{err}</div>}

      {!loading && !err && (
        <>
          <OrgInfo org={org} />

          <div className="mt-4 flex flex-col gap-3 items-start">
            <Link
              to={`/w/view/organizations/organization/${orgId}/employees`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F86642] px-5 py-2 text-white font-medium hover:opacity-90 transition w-auto"
              state={{ orgTitle: org.title }}
            >
              Сотрудники организации
            </Link>

            <Link
              to={`/w/action/organizations/manage/edit-org/${orgId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F86642] px-5 py-2 text-white font-medium hover:opacity-90 transition w-auto"
              state={{ orgTitle: org.title }}
            >
              Изменить информацию об организации
            </Link>
            <Link
              to={'/w/view/organizations/list/view'}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F86642] px-5 py-2 text-white font-medium hover:opacity-90 transition w-auto"
              state={{ orgTitle: org.title }}
            >
              Назад к списку организаций
            </Link>
          </div>
        </>
      )}
    </>
  );
};

export default OrganizationView;
