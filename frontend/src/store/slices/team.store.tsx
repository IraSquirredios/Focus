import type { EmployeeFull, ISkill, Team, TeamMember } from '@/types';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { getIndicatorNameById } from './department.store';

interface IState {
  team: Team | undefined;
  members: TeamMember[];
  membersInfo: EmployeeFull[];
  indicatorName: string;
}

const initialState: IState = {
  team: undefined,
  members: [],
  membersInfo: [],
  indicatorName: ''
};

export const teamStore = createSlice({
  name: 'department',
  initialState,
  reducers: {
    resetSliceDep: (state) => {
      Object.assign(state, initialState);
    },
    setTeam: (state, action: PayloadAction<Team>) => {
      state.team = action.payload;
    },
    setTeamMembers: (state, action: PayloadAction<TeamMember[]>) => {
      state.members = action.payload;
    },
    setTeamMembersInfo: (state, action: PayloadAction<EmployeeFull[]>) => {
      state.membersInfo = action.payload;
    },
    setIndicatorNameTeam: (state, action: PayloadAction<string>) => {
      state.indicatorName = action.payload;
    },
    setupMembersIndicators: (state, action: PayloadAction<ISkill[]>) => {
      if (action.payload.length === 0) {
        state.membersInfo.forEach((employee) => {
          // @ts-expect-error something in the middle
          employee.data[state.indicatorName] = '-';
        });
      }
      state.membersInfo.forEach((employee) => {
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

        state.membersInfo.forEach((employee) => {
          if (skill.evaluated_id === employee.profile_id) {
            // @ts-expect-error something in the middle
            employee.data[indicatorName] = skillValue;
          }
        });
      });
    }
  }
});

export const { setTeam, setTeamMembers, setTeamMembersInfo, setupMembersIndicators, setIndicatorNameTeam } = teamStore.actions;
export default teamStore.reducer;
