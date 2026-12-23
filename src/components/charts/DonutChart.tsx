import type { ChartData } from "../../features/dashboard/types";

interface DonutChartProps {
  data: ChartData;
}

const RADIUS = 13.5;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function DonutChart({ data }: DonutChartProps) {
  const total = data.segments.reduce((sum, seg) => sum + seg.value, 0);

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-1 items-center gap-7 px-1">
      <div className="relative h-[120px] w-[120px] shrink-0">
        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
          <circle
            cx="18"
            cy="18"
            r={RADIUS}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="5.2"
          />
          {total > 0 &&
            data.segments.map((segment) => {
              if (segment.value <= 0) return null;
              const dashLength = (segment.value / total) * CIRCUMFERENCE;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dashLength;

              return (
                <circle
                  key={segment.label}
                  cx="18"
                  cy="18"
                  r={RADIUS}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="5.2"
                  strokeDasharray={`${dashLength} ${CIRCUMFERENCE}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-tight">
          <span className="text-[15px] font-bold text-[#0f172a]">{total}</span>
          <span className="text-[10px] text-slate-500">{data.totalLabel}</span>
        </div>
      </div>

      <ul className="space-y-1.5 text-[11px] text-slate-700">
        {data.segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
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
