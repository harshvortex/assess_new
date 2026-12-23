import { useAppDispatch } from "../app/hooks";
import { removeWidget } from "../features/dashboard/dashboardSlice";
import type { Widget } from "../features/dashboard/types";
import { DonutChart } from "./charts/DonutChart";
import { StackedBarChart } from "./charts/StackedBarChart";

interface WidgetCardProps {
  categoryId: string;
  widget: Widget;
}

export function WidgetCard({ categoryId, widget }: WidgetCardProps) {
  const dispatch = useAppDispatch();

  const renderBody = () => {
    if (widget.type === "donut" && widget.data) {
      return <DonutChart data={widget.data} />;
    }

    if (widget.type === "bar" && widget.data) {
      return <StackedBarChart data={widget.data} />;
    }

    if (widget.type === "empty") {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 text-slate-400">
          <svg
            aria-hidden="true"
            className="h-11 w-11 text-slate-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <path d="M4 20h16" strokeLinecap="round" />
            <rect x="6" y="13" width="2.4" height="7" rx="0.4" />
            <rect x="10.8" y="9" width="2.4" height="11" rx="0.4" />
            <rect x="15.6" y="5" width="2.4" height="15" rx="0.4" />
            <path
              d="M5 11.5 9.5 7.5l4 2 5.5-4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-[11px] font-medium text-slate-600">
            {widget.text}
          </p>
        </div>
      );
    }

    return (
      <div className="flex flex-1 items-center">
        <p className="text-[12px] leading-relaxed text-slate-600">
          {widget.text}
        </p>
      </div>
    );
  };

  return (
    <article className="flex min-h-[196px] flex-col rounded-2xl border border-[#e6edf4] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="text-[13px] font-bold text-[#0f172a]">{widget.name}</h3>
        <button
          type="button"
          onClick={() =>
            dispatch(removeWidget({ categoryId, widgetId: widget.id }))
          }
          aria-label={`Remove ${widget.name}`}
          title="Remove widget"
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-base leading-none text-slate-400 transition hover:bg-slate-100 hover:text-red-600"
        >
          ×
        </button>
      </div>

      {renderBody()}
    </article>
  );
}
