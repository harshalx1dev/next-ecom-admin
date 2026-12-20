"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  CornerDownLeft,
  Moon,
  Plus,
  PlusCircle,
  Search,
  Store as StoreIcon,
  type LucideIcon,
} from "lucide-react";
import { useParams, usePathname } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { useCommandPalette } from "@/hooks/use-command-palette";
import { useStoreModal } from "@/hooks/use-store-modal";
import { toggleTheme } from "@/providers/theme-provider";
import { Store } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, navHref } from "./nav-items";

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  keywords?: string;
  run: () => void;
}

/** Ctrl/Cmd+K palette: jump anywhere, add a product, switch store, toggle theme. */
export const CommandPalette = ({ stores }: { stores: Store[] }) => {
  const { isOpen, mode, open, close, setMode } = useCommandPalette();
  const { onOpen: openStoreModal } = useStoreModal();
  const { storeId } = useParams<{ storeId?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // Global shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (useCommandPalette.getState().isOpen) close();
        else open();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  const go = (href: string) => {
    close();
    if (href !== pathname) router.push(href);
  };

  const commands = useMemo<Command[]>(() => {
    if (!storeId) return [];

    if (mode === "stores") {
      const list: Command[] = stores.map((store) => ({
        id: `store-${store.id}`,
        label: store.name,
        hint: store.id === storeId ? "Current" : undefined,
        icon: StoreIcon,
        run: () => go(`/${store.id}`),
      }));
      list.push({
        id: "create-store",
        label: "Create store",
        icon: PlusCircle,
        run: () => {
          close();
          openStoreModal();
        },
      });
      return list;
    }

    const navCommands: Command[] = NAV_ITEMS.map((item) => ({
      id: `go-${item.key}`,
      label: item.key === "overview" ? "Go to Overview" : `Go to ${item.title}`,
      icon: item.icon,
      keywords: item.title,
      run: () => go(navHref(storeId, item)),
    }));

    return [
      ...navCommands,
      {
        id: "add-product",
        label: "Add product",
        icon: Plus,
        keywords: "new create",
        run: () => go(`/${storeId}/products/new`),
      },
      {
        id: "switch-store",
        label: "Switch store",
        icon: StoreIcon,
        keywords: "change",
        run: () => {
          setMode("stores");
          setQuery("");
          setSelected(0);
        },
      },
      {
        id: "toggle-theme",
        label: "Toggle theme",
        hint: "Light or dark",
        icon: Moon,
        keywords: "dark light mode appearance",
        run: () => {
          close();
          toggleTheme();
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, mode, stores, pathname]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return commands;
    return commands.filter((command) =>
      `${command.label} ${command.keywords ?? ""}`.toLowerCase().includes(term)
    );
  }, [commands, query]);

  const active = Math.min(selected, Math.max(filtered.length - 1, 0));

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected(filtered.length ? (active + 1) % filtered.length : 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected(filtered.length ? (active - 1 + filtered.length) % filtered.length : 0);
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[active]?.run();
    } else if (event.key === "Backspace" && !query && mode === "stores") {
      setMode("root");
      setSelected(0);
    }
  };

  const onOpenChange = (next: boolean) => {
    if (next) return;
    close();
  };

  if (!storeId) return null;

  return (
    <DialogPrimitive.Root
      open={isOpen}
      onOpenChange={(next) => {
        if (next) {
          setQuery("");
          setSelected(0);
        }
        onOpenChange(next);
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[6px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 duration-300" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            setQuery("");
            setSelected(0);
          }}
          className="bg-card border-line fixed top-[14vh] left-1/2 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-[20px] border shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] outline-none duration-500 ease-out-expo data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-bottom-3 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
          <div className="border-line flex items-center gap-3 border-b px-5">
            {mode === "stores" ? (
              <ArrowLeft className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Search className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
            )}
            <input
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelected(0);
              }}
              onKeyDown={onInputKeyDown}
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-list"
              aria-activedescendant={filtered[active] ? `palette-${filtered[active].id}` : undefined}
              aria-label={mode === "stores" ? "Find a store" : "Search or jump to"}
              placeholder={mode === "stores" ? "Find a store..." : "Search or jump to..."}
              className="placeholder:text-muted-foreground h-14 w-full bg-transparent text-base font-medium outline-none"
            />
            <kbd className="num text-muted-foreground border-line hidden rounded-md border px-1.5 text-xs sm:block">
              Esc
            </kbd>
          </div>
          <ul
            ref={listRef}
            id="palette-list"
            role="listbox"
            aria-label={mode === "stores" ? "Stores" : "Commands"}
            className="max-h-[min(50vh,360px)] overflow-y-auto p-2"
          >
            {filtered.length === 0 && (
              <li role="presentation" className="text-muted-foreground px-4 py-8 text-center text-sm">
                Nothing matches &ldquo;{query}&rdquo;.
              </li>
            )}
            {filtered.map((command, index) => {
              const Icon = command.icon;
              const isActive = index === active;
              return (
                <li
                  key={command.id}
                  id={`palette-${command.id}`}
                  role="option"
                  aria-selected={isActive}
                  data-index={index}
                  onPointerMove={() => setSelected(index)}
                  onClick={command.run}
                  className={cn(
                    "text-muted-foreground flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors duration-150",
                    isActive && "bg-surface-2 text-foreground"
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate">{command.label}</span>
                  {command.hint && <span className="num text-xs">{command.hint}</span>}
                  {isActive && <CornerDownLeft className="size-3.5 shrink-0" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
