/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ControlsChevronRight, GenericHome } from '@heathmont/moon-icons-tw';
import { Breadcrumb } from '@heathmont/moon-core-tw';
import accountModules from '@/config/accountModules';
import { appSettings } from '@/settings';
import { apiService } from '@/services';
import { getAscOrDescSorting, getDataFromLocalStorage, getFullname } from '@/utils';
import { cloneDeep } from '@/utils/cloneDeep';
import { useAppSelector } from '@/hooks';
import { report360Widget, reportComparisonWidget, reportEngagementWidget, reportStaffWidget, reportTeamWidget } from '@/mocks/widgets';
import { Sidebar, CompareBtn, Filters, BackToTopBtn, SearchComp, SearchPopup } from '@/components';
import { WidgetCreator } from '@/components/widgets/WidgetCreator/WidgetCreator';
import { formatWidgetCommon } from '@/composables/useWidgetsCommon';
import type { TypeModule, IWidget, IWidgetComposedData, IWidgetComposedDataTab } from '@/types';
import HelpButton from '@/components/HelpButton/HelpButton';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import './Reports.css';

const WIDGETS: any = {
  '360': report360Widget,
  staff: reportStaffWidget,
  engagement: reportEngagementWidget,
  team: reportTeamWidget,
  report: [reportComparisonWidget]
};

const Reports = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMenuSmall = useAppSelector((state) => state.ui.isMenuSmall);
  const { report } = useParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [name, setName] = useState('');
  const { indicators, organizations, allStats, deputyGovernor, filters, filterDeputies, structure } = useAppSelector((state) => state.government);
  const [selectOptions, setSelectOptions] = useState<any[]>([]);
  const [selectOptions2, setSelectOptions2] = useState<any[]>([]);
  const filterRef = useRef(null);
  const { filterIds, filterIds2 } = useParams();
  const [loading, setLoading] = useState(false);
  const [blocks, setBlocks] = useState(window.location.pathname.split('/').includes('block'));
  const [currentWidgetsData, setCurrentWidgetsData] = useState<IWidget[]>(!filterIds && !filterIds2 ? formatWidgetCommon(WIDGETS[report || ''], allStats, indicators) : []);

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.reports.is_blocked;

  const breadcrumbs = [
    <Link to="/" aria-label="Home">
      <GenericHome className="text-moon-24" />
    </Link>,
    <span key="Current" style={{ marginLeft: '8px' }}>
      {`Отчет «${name}»`}
    </span>
  ];

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && accessToken !== 'undefined') return;
    else
      navigate('/login', {
        state: {
          prevUrl: location.pathname
        }
      });
  }, [structure]);

  useEffect(() => {
    const deputies = deputyGovernor.map((dep) => ({
      value: dep.profile_data.profile_id,
      orgs: dep._organizations.flat(),
      label: getFullname(dep.profile_data?.first_name, dep.profile_data?.last_name, dep.profile_data?.middle_name),
      labelShort: `${dep.profile_data.last_name} ${dep.profile_data.first_name[0]}. ${dep.profile_data.middle_name[0]}.`
    }));

    setSelectOptions2(deputies);
  }, [deputyGovernor]);

  const clearDepartmentComparisonWidget = () => {
    const widget = { ...reportComparisonWidget[0] };
    const data = widget.data as IWidgetComposedData;
    data.tabs.forEach((tab) => {
      // @ts-expect-error any
      tab.widget.data.main.labels = [];
      // @ts-expect-error any
      tab.widget.data.main.datasets[0].data = [];
    });
    setCurrentWidgetsData([widget]);
  };

  const getDepartmentComparisonWidget = async (filterOptions: string[], selectedOrgs?: string[], selectedDeps?: { value: string; orgs: string[]; label: string; labelShort: string }[]) => {
    if (report !== 'departmentcomparison' || !filterOptions?.length || filterOptions.length < 2) {
      setLoading(false);
      clearDepartmentComparisonWidget();
      return;
    }

    const widget = { ...reportComparisonWidget[0] };
    const data = widget.data as IWidgetComposedData;

    const requests: Promise<any>[] = [];
    const blockRequests: Promise<any>[] = [];

    if (selectedOrgs && selectedDeps && blocks) {
      data.tabs.forEach((tab: IWidgetComposedDataTab) => {
        const assessments = tab.widget.meta?.assessments;
        const assessment = assessments?.length && assessments[0];
        if (!assessment) return;
        const orgsInBlocks = selectedDeps.map((el) => el.orgs);
        selectedOrgs.length ? orgsInBlocks.push(selectedOrgs) : {};

        orgsInBlocks
          .filter((block) => block.length)
          .forEach((block) => {
            blockRequests.push(
              apiService.request({ name: 'getStatsByOrganizationAndIndicators', pathParams: { organizations: block, indicators: [assessment] } }).then((resp: any) => {
                return {
                  resp,
                  block
                };
              })
            );
          });
      });
      await Promise.all(blockRequests).then((values: any[]) => {
        const neededValues = values.map((el) => el.resp);
        data.tabs.forEach((tab: IWidgetComposedDataTab, tabIndex) => {
          const assessments = tab.widget.meta?.assessments;
          const assessment = assessments?.length && assessments[0];
          if (!assessment) return;

          // @ts-expect-error any
          const tabWidgetData: any = data.tabs[tabIndex] && data.tabs[tabIndex].widget?.data?.main;
          tabWidgetData.datasets[0].data = [];
          tabWidgetData.labels = [];

          neededValues.forEach((resp) => {
            if (Object.keys(resp.data.indicators)[0] !== assessment) return;
            // const orgsInBlock = resp.data.stat.map((el: any) => el.organization_id);
            const chosenOrgs = values.find((el) => el.resp === resp).block;
            const block = selectedDeps.find((el) => {
              const elCopy = [...el.orgs];
              const chosenOrgsCopy = [...chosenOrgs];
              return elCopy.sort().join(',') === chosenOrgsCopy.sort().join(',');
            });
            if (block) {
              const orgName = block.labelShort;
              tabWidgetData.labels.push(`Блок «${orgName}»`);
              const avgBlockValue = resp.data.aggregate[assessment].average;
              tabWidgetData.datasets[0].data.push(avgBlockValue);
            } else {
              const orgs = resp.data.stat.map((el: any) => el.organization_id);
              orgs.forEach((element: string, index: number) => {
                const org = organizations?.find((org) => org.organization_id === element);
                const orgName = org?.additional_info?.title_abbreviation || org?.title.split(' ');
                tabWidgetData.labels.push(orgName);
                const orgIndicators = resp.data.stat[index].values;
                const indicator = orgIndicators[assessment];
                tabWidgetData.datasets[0].data.push(indicator?.value ?? null);
              });
            }
          });
        });
      });
    } else {
      filterOptions.forEach((orgSelectData) => {
        const organizationId = orgSelectData;
        requests.push(apiService.request({ name: 'getCommonIndicatorsByOrganization', pathParams: { organizationId } }));
      });
      await Promise.all(requests).then((values) => {
        data.tabs.forEach((tab: IWidgetComposedDataTab, tabIndex) => {
          const assessments = tab.widget.meta?.assessments;
          const assessment = assessments?.length && assessments[0];

          if (!assessment) return;

          // @ts-expect-error any
          const tabWidgetData: any = data.tabs[tabIndex] && data.tabs[tabIndex].widget?.data?.main;
          tabWidgetData.datasets[0].data = [];
          tabWidgetData.labels = [];
          values.forEach((resp) => {
            const orgId = resp.data.stat[0].organization_id;
            const orgIndicators = resp.data.stat[0].values;
            const indicator = orgIndicators[assessment];
            const org = organizations?.find((org) => org.organization_id === orgId);
            const orgName = org?.additional_info?.title_abbreviation || org?.title.split(' ');
            tabWidgetData.datasets[0].data.push(indicator?.value ?? null);
            tabWidgetData.labels.push(orgName);
          });

          if (tab.widget.sort) {
            const preSortedData = [...tabWidgetData.datasets[0].data];
            const labels = [...tabWidgetData.labels];
            const sortedDataDesc: [] = tabWidgetData.datasets[0].data.toSorted((a: number, b: number) => b - a);
            const sortedDataAsc: [] = tabWidgetData.datasets[0].data.toSorted((a: number, b: number) => a - b);
            // @ts-expect-error any
            const sorted = getAscOrDescSorting(preSortedData, labels, sortedDataAsc, sortedDataDesc, tab.widget.sort);
            tabWidgetData.labels = sorted.labels;
            tabWidgetData.datasets[0].data.sort(sorted.sorting);
          }
        });
      });
    }

    setLoading(false);
    setCurrentWidgetsData([widget]);
  };

  function onFilterChange(selectedOrgs?: string[], selectedDeputies?: any[]) {
    setLoading(true);
    let deputyControledOrgs = [];
    if (selectedDeputies?.length) {
      deputyControledOrgs = selectedDeputies.map((el) => el.orgs).flat();
    }
    const allChosenOrgs = [...new Set(selectedOrgs?.concat(deputyControledOrgs))];

    localStorage.setItem('selectedOrgs', allChosenOrgs.join(','));

    if (report === 'departmentcomparison') {
      if (blocks) getDepartmentComparisonWidget(allChosenOrgs, selectedOrgs, selectedDeputies);
      else getDepartmentComparisonWidget(allChosenOrgs);
      return;
    }
    const widgets = WIDGETS[report || ''];

    if (!allChosenOrgs.length) {
      setLoading(false);
      return setCurrentWidgetsData(formatWidgetCommon(widgets, allStats, indicators));
    }
    if (allChosenOrgs?.length === 1) {
      apiService
        .request({
          name: 'getCommonIndicatorsByOrganization',
          pathParams: { organizationId: allChosenOrgs[0] || '' }
        })
        .then((resp: any) => {
          setLoading(false);
          setLoading(false);
          setCurrentWidgetsData(formatWidgetCommon(widgets, resp.data?.stat[0]?.values, indicators));
        });
      return;
    }
    const organizations = [...allChosenOrgs];
    apiService.request({ name: 'getStatsByOrganizationAndIndicators', pathParams: { organizations } }).then((resp: any) => {
      setLoading(false);
      setCurrentWidgetsData(formatWidgetCommon(widgets, allStats, indicators, null, resp.data.aggregate));
    });
  }

  useEffect(() => {
    const opts = organizations
      ?.map((org) => ({
        value: org.organization_id,
        label: /*org.additional_info?.title_abbreviation ||*/ org.title,
        labelShort: org.additional_info?.title_abbreviation
      }))
      .filter((org) => org.value !== appSettings.projectId)
      .filter((org) => org.value !== appSettings.governmentId);

    if (opts) setSelectOptions(opts);
  }, []);

  useEffect(() => {
    if (!selectOptions.length || !selectOptions2.length) return;
    if (filters.length && !filterDeputies.length) {
      blocks ? window.history.replaceState({}, '', `/reports/${report}/filter/block/o/${filters.join(',')}`) : window.history.replaceState({}, '', `/reports/${report}/filter/o/${filters.join(',')}`);
    } else if (!filters.length && filterDeputies.length) {
      blocks
        ? window.history.replaceState({}, '', `/reports/${report}/filter/block/p/${filterDeputies.join(',')}`)
        : window.history.replaceState({}, '', `/reports/${report}/filter/p/${filterDeputies.join(',')}`);
    } else if (filterDeputies.length && filters.length) {
      blocks
        ? window.history.replaceState({}, '', `/reports/${report}/filter/block/p/${filterDeputies.join(',')}/o/${filters.join(',')}`)
        : window.history.replaceState({}, '', `/reports/${report}/filter/p/${filterDeputies.join(',')}/o/${filters.join(',')}`);
    } else if (blocks) {
      window.history.replaceState({}, '', `/reports/${report}/filter/block`);
    } else {
      window.history.replaceState({}, '', `/reports/${report}`);
    }
  }, [filters, filterDeputies, blocks]);

  useEffect(() => {
    const reportName = () => {
      switch (report) {
        case '360':
          setName('Компетентность');
          break;
        case 'staff':
          setName('Движение персонала');
          break;
        case 'engagement':
          setName('Вовлеченность и лояльность');
          break;
        case 'team':
          setName('Команда');
          break;
        case 'departmentcomparison':
          setName('Сравнение органов власти');
          break;
        default:
          setName('');
      }
    };

    // @ts-expect-error any
    filterRef.current?.reset();
    reportName();
    if (report === 'departmentcomparison') return;
    if (filterIds) return;
    setCurrentWidgetsData(formatWidgetCommon(WIDGETS[report || ''], allStats, indicators));
  }, [report]);

  return (
    <section className={isMenuSmall ? `reports_container reports_container_small` : 'reports_container'}>
      <Helmet>
        <title>{`Отчет «${name}»`}</title>
      </Helmet>
      <Sidebar />
      <div className="top_container">
        <CompareBtn />
        <Breadcrumb breadcrumbs={breadcrumbs} divider={<ControlsChevronRight className="text-moon-16 rtl:rotate-180" />} />
        <div className='icons'>
          <SearchComp setOpen={setSearchOpen} />
          <HelpButton />
        </div>
      </div>
      <div className="reports_container_top">
        <main className='reports_main'>
          <BackToTopBtn />

          <h1 className="reports_heading">{`Отчет «${name}»`}</h1>
          <AccessGuard hasAccess={isBlocked} style={isMenuSmall ? { width: 'calc(100vw - 140px)' } : { width: '81.85vw' }}>
            <div className="reports_content">
              {loading ? (
                <div className="reports_loading">Подождите, пожалуйста, идет загрузка...</div>
              ) : (
                <div className={`reports_charts reports_chart_${report}`}>
                  {currentWidgetsData.map((item, i) => (
                    <WidgetCreator {...cloneDeep(item)} key={report + String(i) + item.id} />
                  ))}
                </div>
              )}
            </div>
          </AccessGuard>
        </main>
        {!isBlocked && (
          <Filters
            selectOptions={selectOptions}
            onChange={onFilterChange}
            ref={filterRef}
            heading="Фильтры"
            title="ОИВ"
            btnMulti
            btnReset
            btnMain
            width="280px"
            title2="Заместитель Губернатора"
            selectOptions2={selectOptions2}
            checkBox={report === 'departmentcomparison' ? true : false}
            setBlocks={setBlocks}
            blocks={blocks}
          />
        )}
      </div>
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </section>
  );
};

export default Reports;
