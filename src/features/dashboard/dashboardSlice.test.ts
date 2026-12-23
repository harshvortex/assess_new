import { beforeEach, describe, expect, it, vi } from "vitest";
import seedData from "../../data/dashboard.json";
import dashboardReducer, {
  addCustomWidget,
  createInitialState,
  openDrawer,
  removeWidget,
  setCategoryWidgets,
  setSearchQuery,
} from "./dashboardSlice";
import {
  loadDashboardData,
  saveDashboardData,
  STORAGE_KEY,
  STORAGE_VERSION,
} from "./storage";
import type { DashboardConfig } from "./types";

const seedConfig = seedData as DashboardConfig;

function createMockStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe("dashboardSlice", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMockStorage());
  });

  it("initializes from dashboard.json when localStorage is empty", () => {
    const state = createInitialState();

    expect(state.title).toBe(seedConfig.title);
    expect(state.categories).toEqual(seedConfig.categories);
    expect(state.widgets).toEqual(seedConfig.widgets);
  });

  it("addCustomWidget creates a text widget and adds it to both lists", () => {
    const initial = createInitialState();
    const next = dashboardReducer(
      initial,
      addCustomWidget({
        id: "custom-1",
        categoryId: "ticket",
        name: "Open Tickets",
        text: "12 unresolved security tickets.",
      })
    );

    expect(next.widgets["custom-1"]).toEqual({
      id: "custom-1",
      name: "Open Tickets",
      type: "text",
      text: "12 unresolved security tickets.",
      data: null,
    });

    const ticketCategory = next.categories.find((c) => c.id === "ticket");
    expect(ticketCategory?.widgetIds).toEqual(["custom-1"]);
    expect(ticketCategory?.availableWidgetIds).toEqual(["custom-1"]);
  });

  it("addCustomWidget ignores unknown category or blank name/text", () => {
    const initial = createInitialState();

    const unknownCategory = dashboardReducer(
      initial,
      addCustomWidget({
        id: "x",
        categoryId: "does-not-exist",
        name: "Name",
        text: "Text",
      })
    );
    expect(unknownCategory.widgets["x"]).toBeUndefined();

    const blankFields = dashboardReducer(
      initial,
      addCustomWidget({
        id: "y",
        categoryId: "cspm",
        name: "   ",
        text: "Text",
      })
    );
    expect(blankFields.widgets["y"]).toBeUndefined();
  });

  it("removeWidget removes from widgetIds only so it can be re-checked later", () => {
    const initial = createInitialState();
    const next = dashboardReducer(
      initial,
      removeWidget({ categoryId: "cspm", widgetId: "cloud-accounts" })
    );

    const cspm = next.categories.find((c) => c.id === "cspm");
    expect(cspm?.widgetIds).not.toContain("cloud-accounts");
    expect(cspm?.availableWidgetIds).toContain("cloud-accounts");
    expect(next.widgets["cloud-accounts"]).toBeDefined();
  });

  it("setCategoryWidgets applies drawer selection in one step and closes drawer", () => {
    let state = createInitialState();
    state = dashboardReducer(state, openDrawer("cspm"));

    const next = dashboardReducer(
      state,
      setCategoryWidgets({
        cspm: ["cloud-account-risk", "cloud-account-risk", "non-existent"],
        cwpp: [],
      })
    );

    const cspm = next.categories.find((c) => c.id === "cspm");
    const cwpp = next.categories.find((c) => c.id === "cwpp");
    const registry = next.categories.find((c) => c.id === "registry-scan");

    expect(cspm?.widgetIds).toEqual(["cloud-account-risk"]);
    expect(cwpp?.widgetIds).toEqual([]);
    expect(registry?.widgetIds).toEqual([
      "image-risk-assessment",
      "image-security-issues",
    ]);
    expect(next.drawer.isOpen).toBe(false);
  });

  it("setSearchQuery updates searchQuery without changing categories", () => {
    const initial = createInitialState();
    const next = dashboardReducer(initial, setSearchQuery("cloud"));

    expect(next.searchQuery).toBe("cloud");
    expect(next.categories).toBe(initial.categories);
  });
});

describe("dashboard storage persistence", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMockStorage());
  });

  it("saves and restores valid versioned data", () => {
    const state = createInitialState();
    const updated = dashboardReducer(
      state,
      addCustomWidget({
        id: "saved-1",
        categoryId: "cspm",
        name: "Saved Widget",
        text: "Persisted across reloads.",
      })
    );

    saveDashboardData({
      categories: updated.categories,
      widgets: updated.widgets,
    });

    const loaded = loadDashboardData(seedConfig);
    expect(loaded.widgets["saved-1"]?.name).toBe("Saved Widget");
    expect(
      loaded.categories.find((c) => c.id === "cspm")?.widgetIds
    ).toContain("saved-1");
  });

  it("falls back to JSON when stored version does not match", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: STORAGE_VERSION + 1,
        categories: [],
        widgets: {},
      })
    );

    const loaded = loadDashboardData(seedConfig);
    expect(loaded.categories).toEqual(seedConfig.categories);
    expect(loaded.widgets).toEqual(seedConfig.widgets);
  });

  it("falls back to JSON when stored JSON is malformed", () => {
    localStorage.setItem(STORAGE_KEY, "{not valid json");

    const loaded = loadDashboardData(seedConfig);
    expect(loaded.categories).toEqual(seedConfig.categories);
    expect(loaded.widgets).toEqual(seedConfig.widgets);
  });

  it("falls back to JSON when stored data has dangling widget references", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: STORAGE_VERSION,
        categories: [
          {
            id: "cspm",
            name: "CSPM",
            tabLabel: "CSPM",
            widgetIds: ["missing-id"],
            availableWidgetIds: ["missing-id"],
          },
        ],
        widgets: {},
      })
    );

    const loaded = loadDashboardData(seedConfig);
    expect(loaded.categories).toEqual(seedConfig.categories);
    expect(loaded.widgets).toEqual(seedConfig.widgets);
  });

  it("keeps searchQuery out of persisted localStorage data", () => {
    const state = dashboardReducer(createInitialState(), setSearchQuery("risk"));
    saveDashboardData({
      categories: state.categories,
      widgets: state.widgets,
    });

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!)).not.toHaveProperty("searchQuery");
  });
});
