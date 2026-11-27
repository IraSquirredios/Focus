import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface IState {
  isMenuSmall: boolean;
}

const initialState: IState = {
  isMenuSmall: false
};

export const uiStore = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    resetSliceUi: (state) => {
      Object.assign(state, initialState);
    },
    setMenuSmall: (state, action: PayloadAction<boolean>) => {
      state.isMenuSmall = action.payload;
    }
  }
});

export const { resetSliceUi, setMenuSmall } = uiStore.actions;
export default uiStore.reducer;
