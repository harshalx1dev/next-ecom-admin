"use client";

import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/brand-mark";
import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";
import { NAV_ITEMS, isNavActive, navHref } from "./nav-items";
import { ThemeButton } from "./theme-button";

const rowClass =
  "flex h-11 w-full cursor-pointer items-center gap-3.5 rounded-xl px-[11px] text-left whitespace-nowrap text-muted-foreground transition-[background-color,color] duration-200 hover:bg-surface-2 hover:text-foreground";

const labelClass =
  "opacity-0 -translate-x-1.5 transition-[opacity,transform] duration-[450ms] ease-out-expo group-hover/rail:opacity-100 group-hover/rail:translate-x-0 group-has-[:focus-visible]/rail:opacity-100 group-has-[:focus-visible]/rail:translate-x-0 group-hover/rail:delay-50 group-has-[:focus-visible]/rail:delay-50";

/** Slim icon rail that expands over the content on hover or keyboard focus. */
export const Rail = ({ storeId }: { storeId: string }) => {
  const pathname = usePathname();
  const main = NAV_ITEMS.filter((item) => item.placement === "main");
  const footer = NAV_ITEMS.filter((item) => item.placement === "footer");

  const renderItem = (item: (typeof NAV_ITEMS)[number]) => {
    const active = isNavActive(pathname, storeId, item);
    const Icon = item.icon;
    return (
      <NavLink
        key={item.key}
        href={navHref(storeId, item)}
        aria-current={active ? "page" : undefined}
        className={cn(
          rowClass,
          active && "bg-lime text-on-lime hover:bg-lime hover:text-on-lime font-semibold"
        )}
      >
        <Icon className="size-5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
        <span className={labelClass}>{item.title}</span>
      </NavLink>
    );
  };

  return (
    <nav
      aria-label="Store"
      className="group/rail bg-card border-line fixed inset-y-0 left-0 z-20 hidden w-[72px] flex-col gap-1.5 overflow-hidden border-r px-3.5 py-4 transition-[width] duration-[450ms] ease-out-expo hover:w-[232px] has-[:focus-visible]:w-[232px] min-[980px]:flex"
    >
      <div className="font-display mb-2.5 flex h-12 items-center gap-3.5 px-1.5 text-lg font-bold tracking-[-0.02em] whitespace-nowrap">
        <BrandMark />
        <span className={labelClass}>{BRAND_NAME}</span>
      </div>
      {main.map(renderItem)}
      <div className="flex-1" />
      <ThemeButton className={rowClass} labelClassName={labelClass} />
      {footer.map(renderItem)}
    </nav>
  );
};
