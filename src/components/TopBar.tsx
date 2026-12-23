import { useAppDispatch, useAppSelector } from "../app/hooks";
import { setSearchQuery } from "../features/dashboard/dashboardSlice";

export function TopBar() {
  const dispatch = useAppDispatch();
  const breadcrumb = useAppSelector((state) => state.dashboard.breadcrumb);
  const searchQuery = useAppSelector((state) => state.dashboard.searchQuery);

  return (
    <header className="border-b border-[#e5edf5] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-6 py-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px]">
          {breadcrumb.map((item, index) => {
            const isLast = index === breadcrumb.length - 1;
            return (
              <span key={item} className="flex items-center gap-1.5">
                {index > 0 && <span className="text-slate-400">&gt;</span>}
                <span
                  className={
                    isLast ? "font-bold text-[#1c3266]" : "font-medium text-slate-400"
                  }
                >
                  {item}
                </span>
              </span>
            );
          })}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-5">
          <div className="relative w-full max-w-[360px]">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="M13.5 13.5 17 17" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search anything..."
              aria-label="Search widgets"
              className="w-full rounded-md border border-[#d6e2ed] bg-[#f0f5fa] py-1 pr-7 pl-8 text-[11px] text-slate-700 placeholder:text-slate-400 focus:border-[#14147d] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(""))}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer text-xs text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            )}
          </div>

          <div className="hidden items-center gap-4 text-slate-400 sm:flex">
            <svg
              aria-hidden="true"
              className="h-3.5 w-3.5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                clipRule="evenodd"
              />
            </svg>
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path
                d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M9.5 17a2.5 2.5 0 0 0 5 0" strokeLinecap="round" />
            </svg>
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-500"
              aria-hidden="true"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20a8 8 0 0 1 16 0" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
