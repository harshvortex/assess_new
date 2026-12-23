import { useAppDispatch, useAppSelector } from "./app/hooks";
import { AddWidgetDrawer } from "./components/AddWidgetDrawer";
import { CategorySection } from "./components/CategorySection";
import { DashboardHeader } from "./components/DashboardHeader";
import { TopBar } from "./components/TopBar";
import { setSearchQuery } from "./features/dashboard/dashboardSlice";

export function App() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.dashboard.categories);
  const widgetsById = useAppSelector((state) => state.dashboard.widgets);
  const searchQuery = useAppSelector((state) => state.dashboard.searchQuery);

  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const visibleSections = categories
    .map((category) => {
      const matchingWidgets = category.widgetIds
        .map((id) => widgetsById[id])
        .filter((widget) => {
          if (!widget) return false;
          if (!isSearching) return true;
          return widget.name.toLowerCase().includes(normalizedQuery);
        });

      return { category, matchingWidgets };
    })
    .filter(({ category, matchingWidgets }) =>
      isSearching
        ? matchingWidgets.length > 0
        : category.availableWidgetIds.length > 0
    );

  return (
    <div className="min-h-screen bg-[#f0f5fa]">
      <TopBar />

      <main className="mx-auto max-w-[1440px] px-6 py-5">
        <DashboardHeader />

        {visibleSections.length > 0 ? (
          visibleSections.map(({ category, matchingWidgets }) => (
            <CategorySection
              key={category.id}
              category={category}
              widgets={matchingWidgets}
              isSearching={isSearching}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#e6edf4] bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <svg
              aria-hidden="true"
              className="h-9 w-9 text-slate-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4 4" strokeLinecap="round" />
            </svg>
            <p className="text-sm font-medium text-slate-700">
              No widgets match &ldquo;{trimmedQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(""))}
              className="mt-1 cursor-pointer rounded-md border border-[#14147d] bg-white px-4 py-1.5 text-xs font-medium text-[#14147d] transition hover:bg-[#14147d]/5"
            >
              Clear search
            </button>
          </div>
        )}
      </main>

      <AddWidgetDrawer />
    </div>
  );
}

export default App;
