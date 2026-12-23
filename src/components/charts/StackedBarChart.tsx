import type { ChartData } from "../../features/dashboard/types";

interface StackedBarChartProps {
  data: ChartData;
}

export function StackedBarChart({ data }: StackedBarChartProps) {
  const total = data.segments.reduce((sum, seg) => sum + seg.value, 0);

  return (
    <div className="flex flex-1 flex-col justify-start gap-3 pt-1">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[14px] font-bold text-[#0f172a]">{total}</span>
        <span className="text-[11px] text-slate-600">{data.totalLabel}</span>
      </div>

      <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200">
        {total > 0 &&
          data.segments.map((segment) => {
            if (segment.value <= 0) return null;
            const widthPercent = (segment.value / total) * 100;

            return (
              <div
                key={segment.label}
                style={{
                  width: `${widthPercent}%`,
                  backgroundColor: segment.color,
                }}
                title={`${segment.label}: ${segment.value}`}
              />
            );
          })}
      </div>

      <ul className="mt-1 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[11px] text-slate-700">
        {data.segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: segment.color }}
            />
            <span>
              {segment.label} ({segment.value})
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
