import { cn } from "@/lib/utils";

type Tone = "paid" | "pending" | "neutral" | "accent";

const tones: Record<Tone, string> = {
  paid: "bg-paid-t text-paid",
  pending: "bg-pend-t text-pend",
  neutral: "bg-surface-2 text-muted-foreground border border-line",
  accent: "bg-lime text-on-lime",
};

interface StatusChipProps {
  tone: Tone;
  children: React.ReactNode;
  className?: string;
}

// Always a tinted fill, a darker text colour and a dot: status never relies on colour alone.
export const StatusChip = ({ tone, children, className }: StatusChipProps) => {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-bold whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
};
