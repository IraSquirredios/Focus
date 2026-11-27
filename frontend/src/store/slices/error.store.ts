import { PayloadAction, createSlice } from '@reduxjs/toolkit';

interface IState {
  dateError: boolean;
}

const initialState: IState = {
  dateError: false
};

export const error = createSlice({
  name: 'error',
  initialState,
  reducers: {    
    setDateError: (state, action: PayloadAction<boolean>) => {
      state.dateError = action.payload;
    }
  }
});

export const { setDateError } = error.actions;
export default error.reducer;
