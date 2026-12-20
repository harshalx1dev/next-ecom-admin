import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({ icon, title, description, action, className }: EmptyStateProps) => {
  return (
    <div className={cn("flex flex-col items-center px-6 py-16 text-center", className)}>
      <div className="bg-surface-2 text-muted-foreground border-line mb-5 grid size-14 place-items-center rounded-2xl border [&_svg]:size-6">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 max-w-[42ch] text-sm">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};
