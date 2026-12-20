import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Two-column page: main content plus a side panel that only appears on wide screens.
export const PageWithAside = ({
  children,
  aside,
}: {
  children: React.ReactNode;
  aside: React.ReactNode;
}) => (
  <div className="grid gap-6 min-[1400px]:grid-cols-[minmax(0,1fr)_320px]">
    <div className="min-w-0 space-y-6">{children}</div>
    <aside
      aria-label="Summary"
      className="hidden min-[1400px]:sticky min-[1400px]:top-6 min-[1400px]:block min-[1400px]:self-start"
    >
      <div className="space-y-4">{aside}</div>
    </aside>
  </div>
);

export const SideCard = ({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section className={cn("border-line bg-surface rounded-3xl border p-5", className)}>
    <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>
    <div className="mt-4">{children}</div>
  </section>
);

export const StatRow = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: "paid" | "pending";
}) => (
  <div className="flex items-baseline justify-between gap-3 py-1.5 text-[14px]">
    <dt className="text-muted-foreground flex items-center gap-2">
      {tone && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", tone === "paid" ? "bg-paid" : "bg-pend")}
        />
      )}
      {label}
    </dt>
    <dd className="font-mono font-medium tabular-nums">{value}</dd>
  </div>
);

export const BarRow = ({
  label,
  count,
  max,
}: {
  label: string;
  count: number;
  max: number;
}) => (
  <li className="py-1.5">
    <div className="flex items-baseline justify-between gap-3 text-[14px]">
      <span className="truncate">{label}</span>
      <span className="text-muted-foreground font-mono tabular-nums">{count}</span>
    </div>
    <div className="bg-surface-2 mt-1.5 h-1.5 overflow-hidden rounded-full">
      <div
        className="bg-lime h-full rounded-full"
        style={{ width: `${max ? Math.max(6, (count / max) * 100) : 0}%` }}
      />
    </div>
  </li>
);

export const ShortcutLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className="hover:bg-surface-2 focus-visible:ring-ring flex min-h-11 items-center justify-between rounded-xl px-3 text-[14px] font-medium transition-colors outline-none focus-visible:ring-2"
  >
    {label}
    <ArrowUpRight className="text-muted-foreground size-4" aria-hidden="true" />
  </Link>
);
