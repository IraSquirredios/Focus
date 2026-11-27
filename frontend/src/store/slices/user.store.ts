import { TypeGroups } from '@/types';
import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface IState {
  id: string;
  groups: TypeGroups[];
}

const initialState: IState = {
  id: '',
  groups: []
};

export const user = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserId: (state, { payload }: PayloadAction<string>) => {
      state.id = payload;
    },
    setUserGroups: (state, { payload }: PayloadAction<TypeGroups[]>) => {
      state.groups = payload;
    },
  }
});

export const userActions = user.actions;
export default user.reducer;
