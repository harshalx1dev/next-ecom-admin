"use client";

import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";
import { NAV_ITEMS, isNavActive, navHref } from "./nav-items";
import { ThemeButton } from "./theme-button";

/** Phone navigation: a menu button opens a drawer with the list anchored to the thumb zone. */
export const MobileNav = ({ storeId }: { storeId: string }) => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Close after navigating
    setOpen(false);
  }, [pathname]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="border-line bg-card text-foreground grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors hover:border-muted-foreground min-[980px]:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[6px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-300" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="bg-card border-line fixed inset-y-0 left-0 z-50 flex w-[min(86vw,340px)] flex-col border-r p-4 outline-none duration-[450ms] ease-out-expo data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left"
        >
          <div className="flex items-center justify-between">
            <div className="font-display flex items-center gap-3 text-lg font-bold tracking-[-0.02em]">
              <BrandMark />
              <DialogPrimitive.Title>{BRAND_NAME}</DialogPrimitive.Title>
            </div>
            <DialogPrimitive.Close
              aria-label="Close menu"
              className="text-muted-foreground hover:bg-accent hover:text-foreground grid size-11 cursor-pointer place-items-center rounded-xl transition-colors"
            >
              <X className="size-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>
          <nav aria-label="Store" className="mt-auto flex flex-col gap-1 pt-6">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, storeId, item);
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.key}
                  href={navHref(storeId, item)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "text-muted-foreground hover:bg-surface-2 hover:text-foreground flex h-12 items-center gap-3.5 rounded-xl px-3.5 text-base transition-colors",
                    active && "bg-lime text-on-lime hover:bg-lime hover:text-on-lime font-semibold"
                  )}
                >
                  <Icon className="size-5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                  {item.title}
                </NavLink>
              );
            })}
            <ThemeButton className="text-muted-foreground hover:bg-surface-2 hover:text-foreground flex h-12 cursor-pointer items-center gap-3.5 rounded-xl px-3.5 text-base transition-colors" />
          </nav>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
