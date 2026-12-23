import { useAppDispatch } from "../app/hooks";
import { openDrawer } from "../features/dashboard/dashboardSlice";
import type { Category, Widget } from "../features/dashboard/types";
import { WidgetCard } from "./WidgetCard";

interface CategorySectionProps {
  category: Category;
  widgets: Widget[];
  isSearching: boolean;
}

export function CategorySection({
  category,
  widgets,
  isSearching,
}: CategorySectionProps) {
  const dispatch = useAppDispatch();

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-[13px] font-bold text-[#0f172a]">
        {category.name}
      </h2>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {widgets.map((widget) => (
          <WidgetCard
            key={widget.id}
            categoryId={category.id}
            widget={widget}
          />
        ))}

        {!isSearching && (
          <div className="flex min-h-[196px] items-center justify-center rounded-2xl border border-[#e6edf4] bg-[#fafafa] shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <button
              type="button"
              onClick={() => dispatch(openDrawer(category.id))}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-[#d6dee8] bg-white px-3.5 py-1.5 text-[11px] font-medium text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
            >
              <span className="text-sm leading-none">+</span>
              <span>Add Widget</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
