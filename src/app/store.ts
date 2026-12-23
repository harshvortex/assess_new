import { configureStore } from "@reduxjs/toolkit";
import dashboardReducer from "../features/dashboard/dashboardSlice";
import { saveDashboardData } from "../features/dashboard/storage";

export const store = configureStore({
  reducer: {
    dashboard: dashboardReducer,
  },
});

let prevCategories = store.getState().dashboard.categories;
let prevWidgets = store.getState().dashboard.widgets;

store.subscribe(() => {
  const { categories, widgets } = store.getState().dashboard;
  if (categories === prevCategories && widgets === prevWidgets) return;

  prevCategories = categories;
  prevWidgets = widgets;
  saveDashboardData({ categories, widgets });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
