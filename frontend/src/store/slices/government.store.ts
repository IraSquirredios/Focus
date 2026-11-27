import { appSettings } from '@/settings';
import type { Employee, IGovIndicatorType, IGovernmentStructure, IIndicatorItem, IIndicatorsBtOrgs, IIndicatorsState, IOrganizationIndicator, IWidget, Organization } from '@/types';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface IState {
  widgets: IWidget[];
  widgetsLoaded: boolean;
  organizations: Organization[] | null;
  indicatorsDepartments: IIndicatorsBtOrgs;
  indicatorsLoadingState: IIndicatorsState;
  structure: Employee[] | null;
  deputyGovernor: Employee[];
  indicators: IIndicatorItem[];
  allStats: any;
  filters: string[];
  filterDeputies: string[];
  token: string;
  // allEmployees: Employee[];
  // isInBlocks: boolean;
}

const initialState: IState = {
  widgetsLoaded: false,
  widgets: [],
  organizations: [],
  indicatorsDepartments: {},
  structure: [],
  deputyGovernor: [],
  indicatorsLoadingState: {},
  indicators: [],
  allStats: [],
  filters: [],
  filterDeputies: [],
  token: ''
  // allEmployees: []
  // isInBlocks: false
};

export const indicatorsDepartmentsMap: any = {
  employees_amount: 'd3b9c4a0-148f-4d9f-ae80-a1100ed4bbda',
  turnover: '880817cf-c2c3-474c-981f-ab258e349c60',
  staffing: '18c059ac-a801-42f1-9bc1-dd17b0f3a882',
  engagement: 'f164a500-5aa4-4dfe-80aa-858569bf652a',
  loyalty: 'e21ac8c8-8657-4853-870f-89b93e78813a',
  threeSixty: 'a1b9d903-94fd-4d18-bf6f-0c6b84e24152',
  burnout: 'beee95e3-5fc9-45ad-a89b-992eeb2e3d59',
  corp_culture_leaders: 'f499da63-bea1-424f-ab1a-19c333a7a6a2',
  training_ratio: 'fa50d790-adc1-42d9-8211-a85b4025d26d',
};

export function getIndicatorNameById(id: string): IGovIndicatorType | string {
  for (const indName in indicatorsDepartmentsMap) {
    if (indicatorsDepartmentsMap[indName] === id) return indName;
  }
  return 'other';
}

export const governmentStore = createSlice({
  name: 'governmant',
  initialState,
  reducers: {
    resetSliceGov: (state) => {
      Object.assign(state, initialState);
    },
    setWidgets: (state, action: PayloadAction<IWidget[]>) => {
      state.widgets = action.payload as any;
      state.widgetsLoaded = true;
    },
    setOrganizations: (state, action: PayloadAction<Organization[] | null>) => {
      state.organizations = action.payload;
    },
    setIndicatorItems: (state, action: PayloadAction<IIndicatorItem[]>) => {
      state.indicators = action.payload;
    },
    setIndicators: (state, action: PayloadAction<IOrganizationIndicator>) => {
      const indicators = action.payload.stat;
      const organizations = state.organizations;
      if (!indicators?.length || !organizations?.length) return;

      const indicatorId: string = Object.keys(action.payload.indicators)[0];
      const indicatorName: IGovIndicatorType | string = getIndicatorNameById(indicatorId);
      const result: IIndicatorsBtOrgs = { ...state.indicatorsDepartments };

      organizations.forEach((org) => {
        if (!org.organization_type) return;

        const organizationID = org.organization_id;
        if (!result[organizationID]) result[organizationID] = {};

        const indicatorValue = indicators.find((ind) => ind.organization_id === organizationID)?.values[indicatorId]?.value;
        result[organizationID][indicatorName] = indicatorValue ?? '-';
      });

      state.indicatorsDepartments = result;
    },
    setStructure: (state, action: PayloadAction<Employee[] | null>) => {
      const result: IGovernmentStructure = {};
      if (!action.payload) {
        state.structure = null;
        return;
      }
      action.payload.forEach((employee) => {
        const employeeOrgId = employee.organization_data[0].organization_id;
        if (employeeOrgId === appSettings.projectId) return;

        const employeeId = employee.profile_data.profile_id;
        if (!result[employeeId]) {
          result[employeeId] = { ...employee };
          result[employeeId]._organizations = [];
        }

        if (employee.organization_data.find((el: any) => el.organization_type === 'reg_government')) return;
        const orgs = employee.organization_data.map((el: any) => el.organization_id);
        result[employeeId]._organizations = [...orgs];
      });

      state.structure = Object.values(result).sort((a, b) => b.link_weight - a.link_weight);
    },
    // setAllEmployees: (state, action: PayloadAction<Employee[]>) => {
    //   const result: IGovernmentStructure = {};

    //   action.payload.forEach((employee) => {
    //     const employeeOrgId = employee.organization_id;
    //     if (employeeOrgId === appSettings.projectId) return;

    //     const employeeId = employee.profile_id;
    //     if (!result[employeeId]) {
    //       result[employeeId] = { ...employee };
    //       result[employeeId]._organizations = [];
    //     }

    //     if (employee.organization_data?.organization_type === 'reg_government') return;
    //     result[employeeId]._organizations.push(employee.organization_id);
    //   });

    //   state.allEmployees = Object.values(result).sort((a, b) => b.link_weight - a.link_weight);
    // },
    setDeputyGovernor: (state, action: PayloadAction<Employee[]>) => {
      const result: IGovernmentStructure = {};

      action.payload.forEach((employee) => {
        const employeeOrgIds = employee.organization_data.map((el: any) => el.organization_id).filter((el: any) => el !== appSettings.governmentId);
        // .filter((el: any) => el.organization_id !== appSettings.projectId && el.organization_id !== appSettings.governmentId);
        const weight = employee.specialty_data[0].weight;
        if (!employeeOrgIds.length) return;
        if (weight !== 0.8) return;

        const employeeId = employee.profile_data.profile_id;
        if (!result[employeeId]) {
          result[employeeId] = { ...employee };
          result[employeeId]._organizations = [];
        }

        // if (employee.organization_data[0].organization_type === 'reg_government') return;
        // @ts-ignore
        result[employeeId]._organizations.push([...employeeOrgIds]);
      });

      state.deputyGovernor = Object.values(result);
    },
    // setDeputyGovernor: (state, action: PayloadAction<Employee[]>) => {
    //   const result: IGovernmentStructure = {};

    //   action.payload.forEach((employee) => {
    //     const employeeOrgId = employee.organization_id;
    //     const weight = employee.link_weight;
    //     if (employeeOrgId === appSettings.projectId) return;
    //     if (weight !== 0.8) return;

    //     const employeeId = employee.profile_id;
    //     if (!result[employeeId]) {
    //       result[employeeId] = { ...employee };
    //       result[employeeId]._organizations = [];
    //     }

    //     if (employee.organization_data?.organization_type === 'reg_government') return;
    //     result[employeeId]._organizations.push(employee.organization_id);
    //   });

    //   state.deputyGovernor = Object.values(result);
    // },
    changeIndicatorLoadingState: (state, action: PayloadAction<IGovIndicatorType>) => {
      const result = { ...state.indicatorsLoadingState };
      result[action.payload] = 'loading';
      state.indicatorsLoadingState = result;
    },
    setGovernmentStats: (state, action: PayloadAction<any>) => {
      state.allStats = action.payload;
    },

    setFilters: (state, action: PayloadAction<string[]>) => {
      state.filters = action.payload;
    },
    setFilterDeputies: (state, action: PayloadAction<string[]>) => {
      state.filterDeputies = action.payload;
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    }
    // setIsInBlocks: (state, action: PayloadAction<boolean>) => {
    //   state.isInBlocks = action.payload;
    // }
  }
});

export const {
  resetSliceGov,
  setWidgets,
  setOrganizations,
  setIndicators,
  setStructure,
  changeIndicatorLoadingState,
  setIndicatorItems,
  setGovernmentStats,
  setFilters,
  setDeputyGovernor,
  setFilterDeputies,
  setToken
  // setAllEmployees
} = governmentStore.actions;
export default governmentStore.reducer;
