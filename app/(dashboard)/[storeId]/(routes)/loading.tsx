import { Skeleton } from "@/components/ui/skeleton";

// Shown while a store screen's data is awaited.
export default function Loading() {
  return (
    <div className="space-y-6 pt-2" role="status" aria-label="Loading">
      <div className="space-y-3">
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-11 w-full max-w-sm" />
      <div className="bg-card border-line overflow-hidden rounded-3xl border">
        <div className="border-line border-b p-4">
          <Skeleton className="h-4 w-1/3" />
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="border-line flex items-center gap-6 border-b p-4 last:border-b-0">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/6" />
            <Skeleton className="ml-auto h-4 w-20" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
