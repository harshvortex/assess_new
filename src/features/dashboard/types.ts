export type WidgetType = "donut" | "bar" | "empty" | "text";

export interface ChartSegment {
  label: string;
  value: number;
  color: string;
}

export interface ChartData {
  totalLabel: string;
  segments: ChartSegment[];
}

export interface Widget {
  id: string;
  name: string;
  type: WidgetType;
  text: string;
  data: ChartData | null;
}

export interface Category {
  id: string;
  name: string;
  tabLabel: string;
  widgetIds: string[];
  availableWidgetIds: string[];
}

export interface DashboardConfig {
  title: string;
  breadcrumb: string[];
  categories: Category[];
  widgets: Record<string, Widget>;
}

export interface DashboardState extends DashboardConfig {
  searchQuery: string;
  drawer: {
    isOpen: boolean;
    activeCategoryId: string;
  };
}
