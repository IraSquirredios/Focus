import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ITask, IDateRange, TypeStatus, IOptions } from '../types';


interface IFocusState {
  tasks: ITask[];
  count: number;
  dateRange: IDateRange | null;
  opening: boolean;
  status: TypeStatus;
  options: IOptions
}

const initialState: IFocusState = {
  tasks: [],
  count: 0,
  dateRange: null,
  opening: true,
  status: 'loading',
  options: {
    type: [],
    status: [],
    project: []
  }
};

export const focusSlice = createSlice({
  name: 'focus',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<ITask[]>) => {
      state.tasks = action.payload;
      state.count = action.payload.length;
    },
    setCount: (state, action: PayloadAction<number>) => {
      state.count = action.payload;
    },
    setDateRange: (state, action: PayloadAction<IDateRange | null>) => {
      state.dateRange = action.payload;
    },
    setOpening: (state, action: PayloadAction<boolean>) => {
      state.opening = action.payload;
    },
    setStatus: (state, action: PayloadAction<TypeStatus>) => {
      state.status = action.payload;
    },
    setOptions: (state, action: PayloadAction<IOptions>) => {
      state.options = action.payload;
    },
  },
});

export const { setTasks, setCount, setDateRange, setOpening, setStatus, setOptions } = focusSlice.actions;
export const focusReducer = focusSlice.reducer;
