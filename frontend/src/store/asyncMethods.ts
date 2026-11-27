import { formatWidgetCommon } from '@/composables/useWidgetsCommon';
import { commonWidgets } from '@/mocks/widgets';
import { apiService } from '@/services';
import { appSettings } from '@/settings';
import { store } from '@/store';
import { setDeputyGovernor, setGovernmentStats, setIndicatorItems, setIndicators, setOrganizations, setStructure, setWidgets } from '@/store/slices/government.store';

function getCommonState() {
  return apiService
    .request({
      name: 'getCommonIndicatorsByOrganization',
      pathParams: { organizationId: appSettings.governmentId || '' }
    })
    .then((resp: any) => {
      //TODO  посмотреть чтобы здесь запрос проходил верно
      const indicators = store.getState().government.indicators;

      const values = resp.data?.stat[0]?.values;
      store.dispatch(setGovernmentStats(values));

      const widgets = formatWidgetCommon(commonWidgets, values, indicators);
      store.dispatch(setWidgets(widgets));
    })
    .catch((err: any) => console.log(err));
}

function getCommonDepartments() {
  return apiService
    .request({ name: 'getOrganizationsList' })
    .then((resp: any) => {
      store.dispatch(setOrganizations(resp.data.data));
      // store.dispatch(setOrganizations(null));
    })
    .catch((err: any) => {
      err.response.data.detail.code === 'FORBIDDEN' ? store.dispatch(setOrganizations(null)) : {};
    });
}

function getGovernmentSreucture() {
  if (!localStorage.getItem('accessToken')) return;
  return apiService
    .request({ name: 'getGovernmentSreucture' })
    .then((resp: any) => {
      store.dispatch(setStructure(resp.data.data || []));
      store.dispatch(setDeputyGovernor(resp.data.data || []));
    })
    .catch((err: any) => {
      if (err.status === 401) {
        localStorage.clear();
        store.dispatch(setStructure([]));
      }
      err.response.data.detail.code === 'FORBIDDEN' ? store.dispatch(setStructure(null)) : {};
    });
}

// function getDeputyGovernor() {
//   return apiService.request({ name: 'getDeputyGovernor' }).then((resp: any) => {
//     store.dispatch(setDeputyGovernor(resp.data || []));
//   });
// }

export function getCommonIndicatorsById(indicatorId: string, organizations: string[]) {
  return apiService.request({ name: 'getCommonIndicatorsById', pathParams: { indicatorId, organizations } }).then((resp: any) => {
    store.dispatch(setIndicators(resp.data || {}));
  });
}

function getIndicatorItems() {
  return apiService
    .request({ name: 'getCommonIndicators' })
    .then((resp: any) => {
      store.dispatch(setIndicatorItems(resp.data || []));
    })
    .catch(() => store.dispatch(setIndicatorItems([])));
}

export async function initRequeests() {
  if (window.location.pathname.includes('/w/')) {
    await Promise.all([getCommonDepartments()]);
    await getCommonState();
    getGovernmentSreucture();
    return;
  }
  await Promise.all([getIndicatorItems(), getCommonDepartments()]);
  await getCommonState();
  getGovernmentSreucture();
  // getDeputyGovernor();
}
