"use client";

import { Store } from "@/lib/types";
import { CommandPalette } from "./command-palette";
import { Rail } from "./rail";
import { TopBar } from "./top-bar";

interface AppShellProps {
  stores: Store[];
  storeId: string;
  children: React.ReactNode;
}

/** Icon rail + top bar + palette around every store screen. */
export const AppShell = ({ stores, storeId, children }: AppShellProps) => {
  return (
    <>
      <a
        href="#main"
        className="bg-lime text-on-lime sr-only z-[70] rounded-xl px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Rail storeId={storeId} />
      <div className="min-[980px]:ml-[72px]">
        <div className="mx-auto max-w-[1320px] px-[clamp(20px,4vw,56px)] pb-20 min-[980px]:mx-0">
          <TopBar stores={stores} storeId={storeId} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
        </div>
      </div>
      <CommandPalette stores={stores} />
    </>
  );
};
