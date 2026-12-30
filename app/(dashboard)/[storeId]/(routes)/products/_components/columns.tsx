"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { StatusChip } from "@/components/ui/status-chip";
import { matchesValue } from "@/components/ui/data-table";

export type ProductColumn = {
  id: string;
  name: string;
  price: string;
  size: string;
  category: string;
  color: string;
  isFeatured: boolean;
  isArchived: boolean;
  /** null = no variants (stock not tracked) */
  totalStock: number | null;
  lowStock: boolean;
  createdAt: string;
  priceValue: number;
  createdAtTime: number;
};

export const stockOptions = [
  { value: "in", label: "In stock" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
  { value: "untracked", label: "Not tracked" },
];

/** "In stock" includes low stock: a low item can still be bought. */
const matchesStock = ({ totalStock, lowStock }: ProductColumn, state: string) => {
  if (state === "untracked") return totalStock === null;
  if (totalStock === null) return false;
  if (state === "out") return totalStock === 0;
  if (state === "low") return totalStock > 0 && lowStock;
  return totalStock > 0;
};

export const columns: ColumnDef<ProductColumn>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "isArchived",
    header: "Status",
    filterFn: matchesValue,
    cell: ({ row }) =>
      row.original.isArchived ? (
        <StatusChip tone="neutral">Archived</StatusChip>
      ) : (
        <StatusChip tone="paid">Active</StatusChip>
      ),
  },
  {
    accessorKey: "isFeatured",
    header: "Featured",
    filterFn: matchesValue,
    cell: ({ row }) =>
      row.original.isFeatured ? (
        <StatusChip tone="accent">Featured</StatusChip>
      ) : (
        <span className="text-muted-foreground" aria-label="Not featured">-</span>
      ),
  },
  {
    id: "price",
    accessorFn: (row) => row.priceValue,
    header: "Price",
    cell: ({ row }) => row.original.price,
    sortingFn: "basic",
    meta: { mono: true, align: "right" },
  },
  {
    accessorKey: "category",
    header: "Category",
    filterFn: matchesValue,
  },
  {
    accessorKey: "size",
    header: "Size",
    meta: { mono: true },
  },
  {
    accessorKey: "color",
    header: "Color",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center gap-x-2.5">
        <span
          aria-hidden="true"
          className="border-line size-5 rounded-full border"
          style={{ backgroundColor: row.original.color }}
        />
        <span className="num text-[13px]">{row.original.color}</span>
      </div>
    ),
  },
  {
    id: "totalStock",
    // Untracked products have no number to compare, so they stay last in both directions.
    accessorFn: (row) => row.totalStock ?? undefined,
    header: "Stock",
    sortingFn: "basic",
    sortUndefined: "last",
    sortDescFirst: false,
    filterFn: (row, _columnId, value: string) => matchesStock(row.original, value),
    cell: ({ row }) => {
      const { totalStock, lowStock } = row.original;
      if (totalStock === null) {
        return (
          <span className="text-muted-foreground" aria-label="Stock not tracked">
            —
          </span>
        );
      }
      return (
        <div className="flex items-center gap-x-2.5">
          <span className="num text-[13px]">{totalStock}</span>
          {totalStock === 0 ? (
            <StatusChip tone="pending">Out of stock</StatusChip>
          ) : lowStock ? (
            <StatusChip tone="pending">Low</StatusChip>
          ) : null}
        </div>
      );
    },
  },
  {
    id: "createdAt",
    accessorFn: (row) => row.createdAtTime,
    header: "Date",
    cell: ({ row }) => row.original.createdAt,
    sortingFn: "basic",
    meta: { mono: true },
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="flex justify-end">
        <CellAction data={row.original} />
      </div>
    ),
  },
];
