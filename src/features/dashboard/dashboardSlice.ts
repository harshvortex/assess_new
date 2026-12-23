import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import seedData from "../../data/dashboard.json";
import { loadDashboardData } from "./storage";
import type { DashboardConfig, DashboardState } from "./types";

const seedConfig = seedData as DashboardConfig;

export function createInitialState(): DashboardState {
  const { categories, widgets } = loadDashboardData(seedConfig);
  return {
    title: seedConfig.title,
    breadcrumb: seedConfig.breadcrumb,
    categories,
    widgets,
    searchQuery: "",
    drawer: {
      isOpen: false,
      activeCategoryId: categories[0]?.id ?? "",
    },
  };
}

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: createInitialState(),
  reducers: {
    openDrawer(state, action: PayloadAction<string | undefined>) {
      state.drawer.isOpen = true;
      state.drawer.activeCategoryId =
        action.payload ?? state.categories[0]?.id ?? "";
    },
    closeDrawer(state) {
      state.drawer.isOpen = false;
    },
    setActiveCategory(state, action: PayloadAction<string>) {
      state.drawer.activeCategoryId = action.payload;
    },
    addCustomWidget(
      state,
      action: PayloadAction<{
        id?: string;
        categoryId: string;
        name: string;
        text: string;
      }>
    ) {
      const category = state.categories.find(
        (item) => item.id === action.payload.categoryId
      );
      const name = action.payload.name.trim();
      const text = action.payload.text.trim();

      if (!category || !name || !text) return;

      const widgetId = action.payload.id ?? crypto.randomUUID();
      state.widgets[widgetId] = {
        id: widgetId,
        name,
        type: "text",
        text,
        data: null,
      };

      if (!category.availableWidgetIds.includes(widgetId)) {
        category.availableWidgetIds.push(widgetId);
      }
      if (!category.widgetIds.includes(widgetId)) {
        category.widgetIds.push(widgetId);
      }
    },
    removeWidget(
      state,
      action: PayloadAction<{ categoryId: string; widgetId: string }>
    ) {
      const category = state.categories.find(
        (item) => item.id === action.payload.categoryId
      );
      if (!category) return;

      category.widgetIds = category.widgetIds.filter(
        (id) => id !== action.payload.widgetId
      );
    },
    setCategoryWidgets(
      state,
      action: PayloadAction<Record<string, string[]>>
    ) {
      for (const category of state.categories) {
        const selectedIds = action.payload[category.id];
        if (!selectedIds) continue;

        const validUniqueIds = Array.from(new Set(selectedIds)).filter(
          (id) => category.availableWidgetIds.includes(id) && id in state.widgets
        );
        category.widgetIds = validUniqueIds;
      }
      state.drawer.isOpen = false;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
  },
});

export const {
  openDrawer,
  closeDrawer,
  setActiveCategory,
  addCustomWidget,
  removeWidget,
  setCategoryWidgets,
  setSearchQuery,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
