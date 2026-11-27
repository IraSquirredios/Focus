import type { Employee, EmployeeInfo, EmployeeFull, IOrganiztionIndicatorType, ISkill, IWidget, OrgInfo, Team } from '@/types';
import { getFullname } from '@/utils';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface IState {
  department: OrgInfo | undefined;
  employees: EmployeeFull[];
  widgets: IWidget[];
  employeesComparison: string[];
  employeesToCompare: EmployeeFull[];
  indicatorsToCompate: any;
  widgetsLoaded: boolean;
  indicatorsEmployees: any;
  indicatorName: string;
  teams: Team[];
}

const initialState: IState = {
  department: undefined,
  widgetsLoaded: false,
  widgets: [],
  employeesComparison: [],
  employees: [],
  indicatorsEmployees: [],
  employeesToCompare: [],
  indicatorsToCompate: [],
  indicatorName: '',
  teams: []
};

export const indicatorsDepartmentsMap: any = {
  potential: '7aed6ef6-cf3e-4c91-be7f-2b8e7e79a004',
  threeSixty: '15cc83fe-0da5-4daa-b28b-67f84c5a4f10',
  threeSixtySelf: 'f404d4b9-5e06-49d6-8336-0ddaedf30447',
  threeSixtyNoSelf: '66576a84-acd4-4a8c-af23-5438c4b411b9',
  threeSixtyBoss: '9fffaaad-5545-472d-b47c-044ed7f623e4',
  threeSixtySubordinates: '245fd9ea-b48a-40d0-aa99-a27d3df2a238',
  threeSixtyColleagues: '57c30e19-1feb-4034-8f2f-c924fe8a724f',
  responsibilityEffectiveness: 'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
  focusOnNeeds: '6603685d-8ab7-449e-a2c1-6381cf061968',
  communicationInfluence: '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
  teamWork: '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
  readyForChanges: 'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
  leading: 'b316afd3-d467-4b68-9017-506ab5cadc1a',
  typeOfThinking: '614e00cf-0706-421d-85bd-c1e13111ff8b',
  corpCultureLeader: '2f0e26e6-1709-4ed9-ba3f-2613f91d8dc7',
  teamRole: 'decd8404-1d2e-4a7e-9b06-5e730ea3589d',
  burnoutLevel: '12858222-5167-42a7-8110-8ab440d0bbb0',
  burnoutPoints: 'beee95e3-5fc9-45ad-a89b-992eeb2e3d59',
  talentManagement: '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
  strategyThinking: '1a57e0b5-406a-4d95-8198-1bd663c084e2',
  category: '',
  contacts: ''
};

export function getIndicatorNameById(id: string): IOrganiztionIndicatorType | string {
  for (const indName in indicatorsDepartmentsMap) {
    if (indicatorsDepartmentsMap[indName] === id) return indName;
  }
  return 'other';
}

export const departmentStore = createSlice({
  name: 'department',
  initialState,
  reducers: {
    resetSliceDep: (state) => {
      Object.assign(state, initialState);
    },
    setWidgets: (state, action: PayloadAction<IWidget[]>) => {
      state.widgets = action.payload as any;
      state.widgetsLoaded = true;
    },
    setDepartment: (state, action: PayloadAction<OrgInfo>) => {
      state.department = action.payload;
    },
    setEmployeesToCompare: (state, action: PayloadAction<EmployeeInfo[]>) => {
      state.employeesToCompare = action.payload.map((item) => {
        return {
          person: {
            name: getFullname(item.profile_data?.first_name, item.profile_data?.last_name, item.profile_data?.middle_name) || 'Имени нет',
            photo_small: item.profile_data?.photo_small,
            profile_id: item.profile_data?.profile_id,
            organization: item.organization_data && item.organization_data[0].title
          },
          organization_id: item.organization_id,
          birth_date: item.profile_data?.birth_date,
          first_name: item.profile_data?.first_name,
          last_name: item.profile_data?.last_name,
          middle_name: item.profile_data?.middle_name,
          photo_small: item.profile_data?.photo_small,
          photo_main: item.profile_data?.photo_main,
          link_weight: item.specialty_data?.length ? item.specialty_data[0].weight : 0,
          profile_code: item.profile_data?.profile_code,
          profile_id: item.profile_data?.profile_id,
          profile_id_link: item.profile_id,
          profile_type: item.profile_data?.profile_type,
          sex: item.profile_data?.sex,
          data: {
            potential: '',
            threeSixty: '',
            threeSixtyNoSelf: '',
            threeSixtyColleagues: '',
            threeSixtySubordinates: '',
            threeSixtyBoss: '',
            threeSixtySelf: '',
            typeOfThinking: '',
            corpCultureLeader: '',
            teamRole: '',
            burnoutLevel: '',
            burnoutPoints: '',
            category: item.profile_data?.project_info?.category,
            responsibilityEffectiveness: '',
            focusOnNeeds: '',
            communicationInfluence: '',
            teamWork: '',
            readyForChanges: '',
            leading: '',
            talentManagement: '',
            strategyThinking: '',
            contacts: '',
            phoneNumber: item.profile_data?.phone || '-',
            email: item.profile_data?.email || '-'
          },
          jobTitle: item.specialty_data?.length ? item.specialty_data[0].title : item.profile_data?.project_info?.category
        };
      });
    },
    deleteEmployeeToCompare: (state, action: PayloadAction<string>) => {
      const index = state.employeesToCompare.findIndex((el) => el.profile_id === action.payload);
      state.employeesToCompare.splice(index, 1);
    },
    setupEmployeesIndicatorsToCompare: (state, action: PayloadAction<ISkill[]>) => {
      if (action.payload.length === 0) {
        state.employeesToCompare.forEach((employee) => {
          // @ts-expect-error something in the middle
          employee.data[action.payload.skillName] = '-';
        });
      }
      state.employeesToCompare.forEach((employee) => {
        action.payload.forEach((item) => {
          const skillID = item.skills[0].skill_id;
          const indicatorName = getIndicatorNameById(skillID) || skillID;
          if (item.evaluated_id === employee.profile_id) return;
          // @ts-expect-error something in the middle
          else employee.data[indicatorName] = '-';
        });
      });
      action.payload.forEach((skill) => {
        if (!skill.skills?.length) return;
        state.employeesToCompare.forEach((employee) => {
          if (skill.evaluated_id === employee.profile_id) {
            skill.skills.forEach((el) => {
              const skillID = el.skill_id;
              const indicatorName = getIndicatorNameById(skillID) || skillID;
              const skillValue = el.assessment?.organization?.value ?? '-';
              // @ts-expect-error something in the middle
              employee.data[indicatorName] = skillValue;
            });
            skill.skills.forEach((el) => {
              const skillID = el.skill_id;
              const indicatorName = getIndicatorNameById(skillID) || skillID;
              const skillValue = el.assessment?.organization?.value ?? '-';
              // @ts-expect-error something in the middle
              employee.data[indicatorName] = skillValue;
            });
          }
        });

        // const skillValue = skill.skills[0].assessment?.organization?.value ?? '-';
        // const indicatorName = getIndicatorNameById(skillID) || skillID;
      });
    },
    setEmployees: (state, action: PayloadAction<Employee[]>) => {
      state.employees = action.payload.map((item) => {
        return {
          person: {
            name: getFullname(item.profile_data?.first_name, item.profile_data?.last_name, item.profile_data?.middle_name) || 'Имени нет',
            photo_small: item.profile_data?.photo_small,
            profile_id: item.profile_data?.profile_id
          },
          organization_id: item.organization_data[0].organization_id,
          birth_date: item.profile_data?.birth_date,
          first_name: item.profile_data?.first_name,
          last_name: item.profile_data?.last_name,
          middle_name: item.profile_data?.middle_name,
          photo_small: item.profile_data?.photo_small,
          photo_main: item.profile_data?.photo_main,
          link_weight: item.organization_data[0].specialties[0].weight || 0,
          profile_code: item.profile_data?.profile_code,
          profile_id: item.profile_data.profile_id,
          profile_id_link: item.profile_data.profile_id,
          profile_type: item.profile_data?.profile_type,
          sex: item.profile_data?.sex,
          data: {
            potential: '',
            threeSixty: '',
            typeOfThinking: '',
            corpCultureLeader: '',
            teamRole: '',
            burnoutLevel: '',
            contacts: '',
            phoneNumber: item.profile_data?.phone || '-',
            email: item.profile_data?.email || '-'
          },
          jobTitle: item.specialty_data.length ? item.specialty_data[0].title || item.specialty_data[0].title : item.profile_data?.project_info?.category
        };
      });
      // .sort((emp) => emp.link_weight);
      // .sort((a, b) => (a.person.name > b.person.name ? 1 : -1));
    },
    setIndicatorName: (state, action: PayloadAction<string>) => {
      state.indicatorName = action.payload;
    },
    addEmployeeToCompare: (state, action: PayloadAction<string>) => {
      state.employeesComparison.push(action.payload);
    },
    removeEmployeeToCompare: (state, action: PayloadAction<string>) => {
      const index = state.employeesComparison.indexOf(action.payload);
      state.employeesComparison.splice(index, 1);
      // state.employeesComparison.push(action.payload);
    },
    setTeams: (state, action: PayloadAction<Team[]>) => {
      state.teams = action.payload;
    },
    setupEmployeesIndicators: (state, action: PayloadAction<ISkill[]>) => {
      if (action.payload.length === 0) {
        state.employees.forEach((employee) => {
          // @ts-expect-error something in the middle
          employee.data[state.indicatorName] = '-';
        });
      }
      state.employees.forEach((employee) => {
        action.payload.forEach((item) => {
          const skillID = item.skills[0].skill_id;
          const indicatorName = getIndicatorNameById(skillID) || skillID;
          if (item.evaluated_id === employee.profile_id) return;
          // @ts-expect-error something in the middle
          else employee.data[indicatorName] = '-';
        });
      });
      action.payload.forEach((skill) => {
        if (!skill.skills?.length) return;
        const skillID = skill.skills[0].skill_id;
        const skillValue = skill.skills[0].assessment?.organization?.value ?? '-';
        const indicatorName = getIndicatorNameById(skillID) || skillID;

        state.employees.forEach((employee) => {
          if (skill.evaluated_id === employee.profile_id) {
            // @ts-expect-error something in the middle
            employee.data[indicatorName] = skillValue;
          }
        });
      });
    }
  }
});

export const {
  resetSliceDep,
  setWidgets,
  setDepartment,
  setEmployees,
  setupEmployeesIndicators,
  setIndicatorName,
  addEmployeeToCompare,
  removeEmployeeToCompare,
  setEmployeesToCompare,
  setupEmployeesIndicatorsToCompare,
  deleteEmployeeToCompare,
  setTeams
} = departmentStore.actions;
export default departmentStore.reducer;
