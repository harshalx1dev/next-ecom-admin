"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { ArrowLeft, Loader2, PackagePlus, PencilRuler } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, errorMessage } from "@/lib/utils";

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  images: string[];
  counts: { billboards: number; categories: number; sizes: number; colors: number; products: number };
}

interface StarterPickerProps {
  storeId: string;
  templates: StarterTemplate[];
  dismiss: React.ReactNode;
  onStartEmpty: () => void;
  onAdded: () => void;
}

const choiceClass =
  "border-line hover:border-muted-foreground hover:bg-accent flex cursor-pointer flex-col items-start gap-2 rounded-2xl border p-5 text-left transition-colors";

export const StarterPicker = ({ storeId, templates, dismiss, onStartEmpty, onAdded }: StarterPickerProps) => {
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState(templates[0].id);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const busy = adding || refreshing;

  // Moving between the two steps swaps the controls, so focus goes to the new step's title.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [picking]);

  const goTo = (next: boolean) => {
    moved.current = true;
    setError(null);
    setPicking(next);
  };

  const addSamples = async (event: React.FormEvent) => {
    event.preventDefault();
    setAdding(true);
    setError(null);
    try {
      await axios.post(`/api/${storeId}/starter`, { template: selected });
      toast.success("Sample products added.");
      // The page's data is server rendered; the panel changes once the new catalog arrives.
      startRefresh(() => {
        onAdded();
        router.refresh();
      });
    } catch (cause) {
      console.log("STARTER_ADD", cause);
      const missing = axios.isAxiosError(cause) && cause.response?.status === 404 && !cause.response.data?.message;
      setError(
        missing
          ? "Sample products are not available on this server yet. Your store is unchanged; you can start empty."
          : errorMessage(cause)
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <section aria-labelledby="setup-title" className="rise bg-card border-line mb-8 rounded-3xl border p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="setup-title"
            ref={heading}
            tabIndex={-1}
            className="font-display text-[1.375rem] leading-tight font-semibold"
          >
            {picking ? "Pick a sample catalog" : "How do you want to start?"}
          </h2>
          <p className="text-muted-foreground mt-1 max-w-[60ch] text-sm">
            {picking
              ? "These are placeholders. Every sample product's name starts with \"Sample\", and shoppers can see them until you edit, archive or delete them."
              : "Your store has no catalog yet. Fill it with sample products to see how it looks, or build your own."}
          </p>
        </div>
        {dismiss}
      </div>

      {!picking ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" className={choiceClass} onClick={() => goTo(true)}>
            <PackagePlus className="text-chart size-6" aria-hidden="true" />
            <span className="text-[15px] font-semibold">Start with sample products</span>
            <span className="text-muted-foreground text-sm">
              Pick apparel, electronics or home. You get billboards, categories, sizes, colors and products.
            </span>
          </button>
          <button type="button" className={choiceClass} onClick={onStartEmpty}>
            <PencilRuler className="text-muted-foreground size-6" aria-hidden="true" />
            <span className="text-[15px] font-semibold">Start empty</span>
            <span className="text-muted-foreground text-sm">
              Add your own catalog, one step at a time, with a checklist to follow.
            </span>
          </button>
        </div>
      ) : (
        <form onSubmit={addSamples} className="mt-4 space-y-4">
          <fieldset disabled={busy} className="grid gap-3 md:grid-cols-3">
            <legend className="sr-only">Sample catalog</legend>
            {templates.map((template) => (
              <label
                key={template.id}
                className={cn(
                  choiceClass,
                  "has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2",
                  selected === template.id && "border-chart hover:border-chart bg-accent"
                )}
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span className="text-[15px] font-semibold">{template.name}</span>
                  <input
                    type="radio"
                    name="template"
                    value={template.id}
                    checked={selected === template.id}
                    onChange={() => setSelected(template.id)}
                    className="accent-chart size-5 shrink-0 cursor-pointer"
                  />
                </span>
                <span className="text-muted-foreground text-sm">{template.description}</span>
                <span aria-hidden="true" className="mt-1 flex gap-2">
                  {template.images.slice(0, 3).map((src) => (
                    <span key={src} className="bg-surface-2 relative size-14 overflow-hidden rounded-lg">
                      <Image src={src} alt="" fill sizes="56px" className="object-contain" />
                    </span>
                  ))}
                </span>
                <span className="num text-muted-foreground text-xs">
                  {template.counts.products} products, {template.counts.categories} categories,{" "}
                  {template.counts.colors} colors
                </span>
              </label>
            ))}
          </fieldset>

          {error && (
            <p role="alert" className="bg-destructive/10 text-destructive rounded-xl p-3.5 text-sm">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button type="button" variant="ghost" className="h-11" disabled={busy} onClick={() => goTo(false)}>
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
            <Button type="submit" className="h-11" disabled={busy} aria-busy={busy}>
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              {busy ? "Adding sample products" : "Add sample products"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
};
