"use client";

import { Search } from "lucide-react";
import { StoreSwitcher } from "@/components/store-switcher";
import { useCommandPalette } from "@/hooks/use-command-palette";
import { Store } from "@/lib/types";
import { MobileNav } from "./mobile-nav";

export const TopBar = ({ stores, storeId }: { stores: Store[]; storeId: string }) => {
  const openPalette = useCommandPalette((state) => state.open);

  return (
    <header className="bg-background max-[979px]:sticky max-[979px]:top-0 z-30 flex h-[76px] items-center gap-3 max-[979px]:-mx-5 max-[979px]:px-5">
      <MobileNav storeId={storeId} />
      <StoreSwitcher items={stores} className="max-w-[56vw] min-[980px]:max-w-xs" />
      <span className="flex-1" />
      <button
        type="button"
        onClick={() => openPalette()}
        aria-label="Search or jump to"
        aria-keyshortcuts="Control+K Meta+K"
        className="border-line bg-card hover:border-muted-foreground inline-flex h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-full border px-3.5 font-medium transition-[border-color,transform] duration-300 ease-out-expo hover:-translate-y-px max-[979px]:w-11 max-[979px]:justify-center max-[979px]:px-0 min-[980px]:h-10 min-[980px]:px-4"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden min-[980px]:inline">Search or jump to</span>
        <kbd className="num text-muted-foreground border-line hidden rounded-[5px] border px-1.5 text-xs font-medium min-[980px]:inline">
          Ctrl K
        </kbd>
      </button>
    </header>
  );
};
