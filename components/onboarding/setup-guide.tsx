"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowRight, CheckCircle2, Circle, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponseBody } from "@/lib/types";
import { StarterPicker, StarterTemplate } from "./starter-picker";

export type SetupStep = "billboard" | "category" | "size" | "color" | "product";

// In the order they depend on each other: a category needs a billboard, a size needs a category.
const steps: { id: SetupStep; todo: string; done: string; path: string }[] = [
  { id: "billboard", todo: "Add a billboard", done: "Billboard added", path: "billboards" },
  { id: "category", todo: "Add a category", done: "Category added", path: "categories" },
  { id: "size", todo: "Add a size", done: "Size added", path: "sizes" },
  { id: "color", todo: "Add a color", done: "Color added", path: "colors" },
  { id: "product", todo: "Add a product", done: "Product added", path: "products" },
];

const STOREFRONT_URL = (process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://drape.harshalx1.dev").replace(/\/+$/, "");

/** Kept in this browser only. */
interface Saved {
  /** How the owner chose to start. */
  path?: "empty" | "sample";
  /** The checklist has been shown with something left to do, so it stays to report when all is done. */
  seen?: boolean;
  dismissed?: boolean;
}

const storageKey = (storeId: string) => `shopwright:setup:${storeId}`;

const readSaved = (storeId: string): Saved => {
  try {
    return JSON.parse(localStorage.getItem(storageKey(storeId)) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

interface SetupGuideProps {
  storeId: string;
  storeSlug?: string | null;
  done: Record<SetupStep, boolean>;
}

export const SetupGuide = ({ storeId, storeSlug, done }: SetupGuideProps) => {
  // Null until localStorage has been read, so nothing flashes on load.
  const [saved, setSaved] = useState<Saved | null>(null);
  // Undefined until asked, null when samples cannot be offered (older server, or the store has a catalog).
  const [templates, setTemplates] = useState<StarterTemplate[] | null | undefined>(undefined);

  const doneCount = steps.filter((step) => done[step.id]).length;
  const complete = doneCount === steps.length;
  const emptyCatalog = doneCount === 0;
  const offerStarter = !!saved && !saved.dismissed && emptyCatalog && saved.path !== "empty";

  const update = (patch: Saved) => {
    const next = { ...readSaved(storeId), ...patch };
    try {
      localStorage.setItem(storageKey(storeId), JSON.stringify(next));
    } catch {
      // Storage can be blocked; the choice then lasts until the page is left.
    }
    setSaved((current) => ({ ...current, ...patch }));
  };

  useEffect(() => {
    setSaved(readSaved(storeId));
    setTemplates(undefined);
  }, [storeId]);

  useEffect(() => {
    if (saved && !complete && !saved.seen) update({ seen: true });
    // update only depends on storeId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved, complete]);

  useEffect(() => {
    if (!offerStarter || templates !== undefined) return;
    let active = true;
    axios
      .get<ResponseBody<{ empty: boolean; templates: StarterTemplate[] }>>(`/api/${storeId}/starter`)
      .then(({ data }) => {
        if (active) setTemplates(data.data?.empty && data.data.templates?.length ? data.data.templates : null);
      })
      .catch((error) => {
        console.log("STARTER_TEMPLATES", error);
        if (active) setTemplates(null);
      });
    return () => {
      active = false;
    };
  }, [offerStarter, templates, storeId]);

  if (!saved || saved.dismissed) return null;
  // A store that was already set up before this existed has nothing to be told.
  if (complete && !saved.seen && !saved.path) return null;
  if (offerStarter && templates === undefined) return null;

  const dismiss = (
    <Button
      variant="ghost"
      size="icon"
      className="-mt-2 -mr-2 size-11 shrink-0"
      aria-label="Hide store setup"
      onClick={() => update({ dismissed: true })}
    >
      <X />
    </Button>
  );

  if (offerStarter && templates) {
    return (
      <StarterPicker
        storeId={storeId}
        templates={templates}
        dismiss={dismiss}
        onStartEmpty={() => update({ path: "empty" })}
        onAdded={() => update({ path: "sample" })}
      />
    );
  }

  return (
    <section aria-labelledby="setup-title" className="rise bg-card border-line mb-8 rounded-3xl border p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="setup-title" className="font-display text-[1.375rem] leading-tight font-semibold">
            {complete ? "Your store is set up" : "Set up your store"}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            <span className="num">{doneCount}</span> of <span className="num">{steps.length}</span> done
          </p>
        </div>
        {dismiss}
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {steps.map((step) => {
          const isDone = done[step.id];
          return (
            <li key={step.id}>
              <Link
                href={`/${storeId}/${step.path}${isDone ? "" : "/new"}`}
                className="border-line hover:border-muted-foreground hover:bg-accent group flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors"
              >
                {isDone ? (
                  <CheckCircle2 className="text-chart size-[18px] shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="text-muted-foreground size-[18px] shrink-0" aria-hidden="true" />
                )}
                <span className={isDone ? "text-muted-foreground" : undefined}>{isDone ? step.done : step.todo}</span>
                <ArrowRight
                  className="text-muted-foreground ml-auto size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>

      {saved.path === "sample" && (
        <p className="bg-surface-2 mt-4 rounded-xl p-3.5 text-sm">
          The sample products are placeholders, and shoppers can see them. Edit, archive or delete them on the{" "}
          <Link href={`/${storeId}/products`} className="text-chart font-semibold underline underline-offset-4">
            Products page
          </Link>{" "}
          before you share your store.
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {storeSlug && (
          <Button asChild variant="outline" className="h-11">
            <a href={`${STOREFRONT_URL}/${storeSlug}`} target="_blank" rel="noopener noreferrer">
              View your storefront
              <ExternalLink aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
        )}
        {emptyCatalog && saved.path === "empty" && templates !== null && (
          <Button variant="ghost" className="h-11" onClick={() => update({ path: undefined })}>
            Use sample products instead
          </Button>
        )}
      </div>
    </section>
  );
};
