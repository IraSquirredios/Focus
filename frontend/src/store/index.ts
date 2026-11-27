import { configureStore } from '@reduxjs/toolkit';
import governmentReducer from './slices/government.store';
import departmentReducer from './slices/department.store';
import employeeReducer from './slices/employee.store';
import uiReducer from './slices/ui.store';
import errorReducer from './slices/error.store';
import templateEditReducer from './slices/templateEditSlice';
import teamReducer from './slices/team.store';
import applicationReducer from './slices/application/application.store';
import userReducer from './slices/user.store';

import { focusReducer } from '@/modules/focus/store/slices';

export const store = configureStore({
  reducer: {
    government: governmentReducer,
    department: departmentReducer,
    employee: employeeReducer,
    ui: uiReducer,
    error: errorReducer,
    templateEdit: templateEditReducer,
    team: teamReducer,
    application: applicationReducer,
    user: userReducer,
    focus: focusReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
