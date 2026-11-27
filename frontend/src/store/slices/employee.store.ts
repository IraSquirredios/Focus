import type { EmployeeInfo, IAssessments, IWidget } from '@/types';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface IState {
  widgetsSkills: IWidget[];
  widgets360: IWidget[];
  widgetsSkillsV2: IWidget[];
  widgets360V2: IWidget[];
  dynamicSkillHistory: IWidget[];
  dynamicSkillRadar: IWidget[];
  employee: EmployeeInfo;
  employeeOrgs: EmployeeInfo[];
  isLeader: boolean;
}

const initialState: IState = {
  widgetsSkills: [],
  widgets360: [],
  widgetsSkillsV2: [],
  widgets360V2: [],
  dynamicSkillHistory: [],
  dynamicSkillRadar: [],
  employee: {} as EmployeeInfo,
  employeeOrgs: [],
  isLeader: false
};

const LEADER_SKILL_ID = '2f0e26e6-1709-4ed9-ba3f-2613f91d8dc7';

export const employeeStore = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    resetSliceEmp: (state) => {
      Object.assign(state, initialState);
    },
    setWidgetsSkills: (state, action: PayloadAction<IWidget[]>) => {
      state.widgetsSkills = action.payload as any;
    },
    setWidgets360: (state, action: PayloadAction<IWidget[]>) => {
      state.widgets360 = action.payload as any;
    },
    setWidgetsSkillsV2: (state, action: PayloadAction<IWidget[]>) => {
      state.widgetsSkillsV2 = action.payload as any;
    },
    clearWidgetsSkillsV2: (state) => {
      state.widgetsSkillsV2 = [];
    },
    setWidgets360V2: (state, action: PayloadAction<IWidget[]>) => {
      state.widgets360V2 = action.payload as any;
    },
    setDynamicSkillHistory: (state, action: PayloadAction<IWidget[]>) => {
      state.dynamicSkillHistory = action.payload as any;
    },
    setDynamicSkillRadar: (state, action: PayloadAction<IWidget[]>) => {
      state.dynamicSkillHistory = action.payload as any;
    },
    clearWidgets360V2: (state) => {
      state.widgets360V2 = [];
    },
    setEmployee: (state, action: PayloadAction<EmployeeInfo>) => {
      state.employee = action.payload;
    },
    setEmployeeOrgs: (state, action: PayloadAction<EmployeeInfo[]>) => {
      state.employeeOrgs =
        action.payload.filter((org) => org.organization_data[0].organization_type !== 'reg_government') || [];
    },
    setLeaderState: (state, action: PayloadAction<IAssessments[]>) => {
      if (!Array.isArray(action.payload)) return;

      state.isLeader = !!action.payload.find((d) => d.skill_id === LEADER_SKILL_ID);
    }
  }
});

export const {
  resetSliceEmp,
  setWidgets360V2,
  setWidgetsSkillsV2,
  setEmployeeOrgs,
  setWidgetsSkills,
  setWidgets360,
  setEmployee,
  setLeaderState,
  clearWidgetsSkillsV2,
  clearWidgets360V2,
  setDynamicSkillHistory
} = employeeStore.actions;
export default employeeStore.reducer;
