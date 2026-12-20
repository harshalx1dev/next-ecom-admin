import { cn } from "@/lib/utils";

/** Squared S on a lime tile (design-system/logo-shopwright.svg). */
export const BrandMark = ({ className }: { className?: string }) => {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={cn("size-8 shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" fill="#C8F169" />
      <path
        d="M23 9.5H10.5v6h11v7H9"
        fill="none"
        stroke="#14180A"
        strokeWidth="3.6"
        strokeLinejoin="miter"
      />
    </svg>
  );
};
