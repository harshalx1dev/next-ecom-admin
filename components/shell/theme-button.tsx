"use client";

import { Moon, Sun } from "lucide-react";
import { toggleTheme } from "@/providers/theme-provider";
import { cn } from "@/lib/utils";

interface ThemeButtonProps {
  className?: string;
  labelClassName?: string;
  showLabel?: boolean;
}

// Both icons are rendered and swapped with CSS so the server and first client render match.
export const ThemeButton = ({ className, labelClassName, showLabel = true }: ThemeButtonProps) => {
  return (
    <button
      type="button"
      aria-label="Toggle light or dark theme"
      onClick={toggleTheme}
      className={className}
    >
      <span className="relative grid size-5 shrink-0 place-items-center">
        <Sun className="size-5 hidden dark:block" aria-hidden="true" />
        <Moon className="size-5 block dark:hidden" aria-hidden="true" />
      </span>
      {showLabel && <span className={cn(labelClassName)}>Light or dark</span>}
    </button>
  );
};
