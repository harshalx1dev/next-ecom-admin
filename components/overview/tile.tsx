import { cn } from "@/lib/utils";

interface TileProps {
  title: string;
  index: number;
  className?: string;
  children: React.ReactNode;
}

export const Tile = ({ title, index, className, children }: TileProps) => {
  return (
    <section
      className={cn(
        "rise bg-card border-line hover:border-muted-foreground rounded-3xl border p-6 transition-[transform,border-color] duration-500 ease-out-expo hover:-translate-y-1",
        className
      )}
      style={{ "--i": index } as React.CSSProperties}
    >
      <h2 className="font-display mb-4 text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>
      {children}
    </section>
  );
};

interface BarRowProps {
  label: string;
  value: string;
  /** 0 to 100 */
  percent: number;
  index: number;
  tone?: "default" | "warn";
}

export const BarRow = ({ label, value, percent, index, tone = "default" }: BarRowProps) => {
  return (
    <div className="mb-3.5 grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 last:mb-0">
      <span className="truncate text-[15px]">{label}</span>
      <span className="num text-[13px]">{value}</span>
      <div className="bg-surface-2 col-span-full h-1.5 overflow-hidden rounded-full">
        <div
          className={cn("bar-fill h-full rounded-full", tone === "warn" ? "bg-pend" : "bg-chart")}
          style={{ width: `${Math.max(percent, 2)}%`, "--i": index } as React.CSSProperties}
        />
      </div>
    </div>
  );
};
