"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn, priceFormatter } from "@/lib/utils";

interface DataItem {
  name: string;
  total: number;
}

type Range = 3 | 6 | 12;

const RANGES: { value: Range; label: string }[] = [
  { value: 3, label: "3 months" },
  { value: 6, label: "6 months" },
  { value: 12, label: "12 months" },
];

const PAD = { l: 24, r: 24, t: 34, b: 34 };

type Point = [number, number, number];

const buildPoints = (width: number, height: number, values: number[]): Point[] => {
  const max = Math.max(...values, 1) * 1.15;
  const last = Math.max(values.length - 1, 1);
  return values.map((value, i) => [
    PAD.l + ((width - PAD.l - PAD.r) * i) / last,
    height - PAD.b - ((height - PAD.t - PAD.b) * value) / max,
    value,
  ]);
};

// Smooth path through the points (Catmull-Rom style control points)
const buildCurve = (points: Point[]) => {
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i - 1] || points[i];
    const b = points[i];
    const c = points[i + 1];
    const e = points[i + 2] || c;
    const t = 0.18;
    d += `C${b[0] + (c[0] - a[0]) * t},${b[1] + (c[1] - a[1]) * t} ${c[0] - (e[0] - b[0]) * t},${c[1] - (e[1] - b[1]) * t} ${c[0]},${c[1]}`;
  }
  return d;
};

/** The last `range` months, ending at the current month when it fits inside the year. */
const sliceWindow = (data: DataItem[], range: Range) => {
  if (range >= data.length) return data;
  const currentMonth = new Date().getMonth();
  const start = Math.min(Math.max(currentMonth + 1 - range, 0), data.length - range);
  return data.slice(start, start + range);
};

interface RevenueChartProps {
  data: DataItem[];
  year: number;
}

export const RevenueChart = ({ data, year }: RevenueChartProps) => {
  const [range, setRange] = useState<Range>(12);
  const [hovered, setHovered] = useState<number | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const [indicatorReady, setIndicatorReady] = useState(false);

  const chartRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const windowed = useMemo(() => sliceWindow(data, range), [data, range]);
  const rangeTotal = windowed.reduce((sum, item) => sum + item.total, 0);
  const hasRevenue = data.some((item) => item.total > 0);

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sliding indicator under the active range button
  useLayoutEffect(() => {
    const measure = () => {
      const button = buttonRefs.current[range];
      if (button) setIndicator({ left: button.offsetLeft, width: button.offsetWidth });
    };
    measure();
    const frame = requestAnimationFrame(() => setIndicatorReady(true));
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
    };
  }, [range]);

  const { width, height } = size;
  const points = useMemo(
    () => (width > 0 ? buildPoints(width, height, windowed.map((item) => item.total)) : []),
    [width, height, windowed]
  );

  const curve = points.length > 1 ? buildCurve(points) : "";
  const area = curve
    ? `${curve}L${points[points.length - 1][0]},${height - PAD.b}L${points[0][0]},${height - PAD.b}Z`
    : "";
  const labelStep = points.length > 1 && (width - PAD.l - PAD.r) / (points.length - 1) < 34 ? 2 : 1;

  const hoveredPoint = hovered !== null ? points[hovered] : undefined;

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!points.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    let best = 0;
    points.forEach((point, i) => {
      if (Math.abs(point[0] - x) < Math.abs(points[best][0] - x)) best = i;
    });
    setHovered(best);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!points.length) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setHovered((current) => Math.min((current ?? -1) + 1, points.length - 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setHovered((current) => Math.max((current ?? points.length) - 1, 0));
    } else if (event.key === "Escape") {
      setHovered(null);
    }
  };

  return (
    <div>
      <div className="mt-7 mb-3.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div
          
          role="group"
          aria-label="Chart range"
          className="border-line bg-card relative inline-flex rounded-full border p-1"
        >
          <span
            aria-hidden="true"
            className={cn(
              "bg-lime absolute top-1 bottom-1 left-1 rounded-full",
              indicatorReady && "transition-[transform,width] duration-500 ease-out-expo"
            )}
            style={{
              width: indicator?.width ?? 0,
              transform: `translateX(${(indicator?.left ?? 4) - 4}px)`,
            }}
          />
          {RANGES.map((item) => (
            <button
              key={item.value}
              type="button"
              ref={(el) => {
                buttonRefs.current[item.value] = el;
              }}
              aria-pressed={range === item.value}
              onClick={() => setRange(item.value)}
              className={cn(
                "relative z-10 h-9 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors duration-200 max-[979px]:h-11 max-[979px]:px-3.5",
                range === item.value ? "text-on-lime" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">
          {year}, paid orders
          <span className="num text-foreground ml-3 text-[13px]">{priceFormatter.format(rangeTotal)}</span>
        </p>
      </div>

      <div
        ref={chartRef}
        role="group"
        tabIndex={0}
        aria-label={`Revenue by month, ${year}. Use the left and right arrow keys to read each month.`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHovered(null)}
        onBlur={() => setHovered(null)}
        onKeyDown={onKeyDown}
        className="bg-card border-line relative h-[300px] touch-pan-y overflow-hidden rounded-3xl border outline-offset-2 max-[979px]:h-[260px]"
      >
        {width > 0 && points.length > 1 && (
          <svg
            key={range}
            viewBox={`0 0 ${width} ${height}`}
            className="absolute inset-0 size-full"
            aria-hidden="true"
          >
            <g>
              {[0, 1, 2, 3].map((i) => {
                const y = PAD.t + ((height - PAD.t - PAD.b) * i) / 3;
                return (
                  <line
                    key={i}
                    x1={0}
                    x2={width}
                    y1={y}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="2 6"
                  />
                );
              })}
            </g>
            <path
              d={area}
              fill="var(--chart)"
              fillOpacity={0.1}
              style={{ animation: "fade-in 0.9s 0.45s both" }}
            />
            <path
              d={curve}
              fill="none"
              stroke="var(--chart)"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              style={{ animation: "draw-line 1.4s var(--ease-out-expo) both" }}
            />
            {points.map((point, i) =>
              i % labelStep === 0 ? (
                <text
                  key={i}
                  x={point[0]}
                  y={height - 10}
                  textAnchor="middle"
                  fill="var(--muted-foreground)"
                  fontSize={12}
                  fontFamily="var(--font-geist-mono), ui-monospace, monospace"
                >
                  {windowed[i].name}
                </text>
              ) : null
            )}
          </svg>
        )}

        {hoveredPoint && hovered !== null && (
          <>
            <div
              aria-hidden="true"
              className="bg-muted-foreground pointer-events-none absolute top-[18px] bottom-[34px] w-px"
              style={{ left: hoveredPoint[0] }}
            />
            <div
              aria-hidden="true"
              className="bg-lime pointer-events-none absolute size-3 rounded-full"
              style={{
                left: hoveredPoint[0] - 6,
                top: hoveredPoint[1] - 6,
                boxShadow: "0 0 0 4px var(--card)",
              }}
            />
            <div
              role="status"
              className="num bg-foreground text-background pointer-events-none absolute top-3.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium whitespace-nowrap"
              style={{
                left: Math.min(Math.max(hoveredPoint[0] - 56, 8), Math.max(width - 150, 8)),
              }}
            >
              {windowed[hovered].name} {priceFormatter.format(hoveredPoint[2])}
            </div>
          </>
        )}

        {!hasRevenue && width > 0 && (
          <p className="text-muted-foreground pointer-events-none absolute inset-x-0 top-[44%] text-center text-sm">
            No paid orders in {year} yet.
          </p>
        )}

        <table className="sr-only">
          <caption>Revenue by month, {year}</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {windowed.map((item) => (
              <tr key={item.name}>
                <th scope="row">{item.name}</th>
                <td>{priceFormatter.format(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
