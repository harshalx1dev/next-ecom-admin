"use client";

import { Store } from "@/lib/types";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "./ui/command";
import { useStoreModal } from "@/hooks/use-store-modal";
import { useParams } from "next/navigation";
import useRouter from "@/hooks/use-router";
import { CheckIcon, ChevronsUpDown, PlusCircle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type PopoverTriggerProps = React.ComponentPropsWithoutRef<typeof PopoverTrigger>;

interface StoreSwitcherProps extends PopoverTriggerProps {
  items: Store[];
}

const StoreInitial = ({ name }: { name?: string }) => (
  <span
    aria-hidden="true"
    className="bg-lime text-on-lime grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-bold uppercase"
  >
    {name?.trim().charAt(0) || "S"}
  </span>
);

export const StoreSwitcher = ({ className, items }: StoreSwitcherProps) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const { onOpen } = useStoreModal();
  const { storeId } = useParams();
  const navRouter = useRouter();

  const formattedItems = items?.map(item => ({ label: item.name, value: item.id }));
  const currentStore = items?.find(store => store.id === storeId);

  const storeSelectHandler = (store: { label: string, value: string }) => {
    setPopoverOpen(false);
    if (store.value !== storeId) navRouter.push(`/${store.value}`);
  }

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Select a store"
          className={cn(
            "border-line bg-card hover:border-muted-foreground inline-flex h-11 max-w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-full border px-3.5 text-[15px] font-medium transition-[border-color,transform] duration-300 ease-out-expo hover:-translate-y-px min-[980px]:h-10",
            className
          )}
        >
          <StoreInitial name={currentStore?.name} />
          <span className="truncate">{currentStore?.name ?? "Select store"}</span>
          <ChevronsUpDown className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(300px,calc(100vw-2rem))] p-0">
        <Command>
          <CommandInput placeholder="Find store..." />
          <CommandList>
            <CommandEmpty>No stores found.</CommandEmpty>
            <CommandGroup heading="Stores">
              {formattedItems?.map(item => {
                return (
                  <CommandItem key={item.value} className="text-sm" onSelect={() => storeSelectHandler(item)}>
                    <StoreInitial name={item.label} />
                    <span className="truncate">{item.label}</span>
                    <CheckIcon className={cn('ml-auto size-4', item.value === currentStore?.id ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
          <CommandSeparator />
          <CommandList>
            <CommandGroup>
              <CommandItem onSelect={() => {
                setPopoverOpen(false);
                onOpen();
              }}>
                <PlusCircle className="size-4" aria-hidden="true" />
                Create store
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
};
