import type { Category, DashboardConfig, Widget, WidgetType } from "./types";

export const STORAGE_KEY = "cnapp-dashboard-state";
export const STORAGE_VERSION = 1;

export interface PersistedDashboard {
  version: number;
  categories: Category[];
  widgets: Record<string, Widget>;
}

const VALID_WIDGET_TYPES = new Set<WidgetType>(["donut", "bar", "empty", "text"]);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isValidWidget(value: unknown): value is Widget {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const widget = value as Record<string, unknown>;
  return (
    typeof widget.id === "string" &&
    typeof widget.name === "string" &&
    typeof widget.text === "string" &&
    typeof widget.type === "string" &&
    VALID_WIDGET_TYPES.has(widget.type as WidgetType)
  );
}

function isValidCategory(
  value: unknown,
  widgets: Record<string, Widget>
): value is Category {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const category = value as Record<string, unknown>;
  if (
    typeof category.id !== "string" ||
    typeof category.name !== "string" ||
    typeof category.tabLabel !== "string" ||
    !isStringArray(category.widgetIds) ||
    !isStringArray(category.availableWidgetIds)
  ) {
    return false;
  }

  return (
    category.widgetIds.every((id) => id in widgets) &&
    category.availableWidgetIds.every((id) => id in widgets)
  );
}

function cloneFallback(fallback: DashboardConfig): {
  categories: Category[];
  widgets: Record<string, Widget>;
} {
  return {
    categories: JSON.parse(JSON.stringify(fallback.categories)) as Category[],
    widgets: JSON.parse(JSON.stringify(fallback.widgets)) as Record<string, Widget>,
  };
}

export function loadDashboardData(fallback: DashboardConfig): {
  categories: Category[];
  widgets: Record<string, Widget>;
} {
  if (typeof localStorage === "undefined") {
    return cloneFallback(fallback);
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneFallback(fallback);

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return cloneFallback(fallback);
    }

    const record = parsed as Record<string, unknown>;
    if (record.version !== STORAGE_VERSION) {
      return cloneFallback(fallback);
    }

    if (
      typeof record.widgets !== "object" ||
      record.widgets === null ||
      Array.isArray(record.widgets)
    ) {
      return cloneFallback(fallback);
    }

    const widgetsObj = record.widgets as Record<string, unknown>;
    if (!Object.values(widgetsObj).every(isValidWidget)) {
      return cloneFallback(fallback);
    }
    const validWidgets = widgetsObj as Record<string, Widget>;

    if (
      !Array.isArray(record.categories) ||
      !record.categories.every((cat) => isValidCategory(cat, validWidgets))
    ) {
      return cloneFallback(fallback);
    }

    return {
      categories: record.categories,
      widgets: validWidgets,
    };
  } catch {
    return cloneFallback(fallback);
  }
}

export function saveDashboardData(data: {
  categories: Category[];
  widgets: Record<string, Widget>;
}): void {
  if (typeof localStorage === "undefined") return;

  try {
    const payload: PersistedDashboard = {
      version: STORAGE_VERSION,
      categories: data.categories,
      widgets: data.widgets,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // localStorage may be blocked or full.
  }
}
