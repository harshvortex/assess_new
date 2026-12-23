import { useAppDispatch, useAppSelector } from "../app/hooks";
import { openDrawer } from "../features/dashboard/dashboardSlice";

export function DashboardHeader() {
  const dispatch = useAppDispatch();
  const title = useAppSelector((state) => state.dashboard.title);

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-[15px] font-bold text-[#0f172a]">{title}</h1>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => dispatch(openDrawer(undefined))}
          className="flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[#d6dee8] bg-white px-2.5 text-[11px] font-medium text-[#475569] transition hover:border-slate-300 hover:bg-slate-50"
        >
          <span>Add Widget</span>
          <span className="text-sm leading-none text-slate-500">+</span>
        </button>

        <button
          type="button"
          title="Refresh"
          aria-label="Refresh"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#d6dee8] bg-white text-slate-500"
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              d="M21 12a9 9 0 1 1-2.64-6.36L21 8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M21 3v5h-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <button
          type="button"
          title="More options"
          aria-label="More options"
          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#d6dee8] bg-white text-slate-500"
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <circle cx="12" cy="5" r="1.7" />
            <circle cx="12" cy="12" r="1.7" />
            <circle cx="12" cy="19" r="1.7" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="Time range"
          className="flex h-8 items-center gap-1.5 rounded-md border border-[#14147d] bg-white px-2.5 text-[11px] font-bold text-[#14147d]"
        >
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .2.08.39.22.53l3.25 3.25a.75.75 0 1 0 1.06-1.06l-3.03-3.03V6Z"
              clipRule="evenodd"
            />
          </svg>
          <span className="h-4 w-px bg-[#14147d]/30" aria-hidden="true" />
          <span>Last 2 days</span>
          <svg
            aria-hidden="true"
            className="h-3 w-3"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
