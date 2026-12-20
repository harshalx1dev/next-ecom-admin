"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { StatusChip } from "@/components/ui/status-chip";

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
    cell: ({ row }) =>
      row.original.isFeatured ? (
        <StatusChip tone="accent">Featured</StatusChip>
      ) : (
        <span className="text-muted-foreground" aria-label="Not featured">-</span>
      ),
  },
  {
    accessorKey: "price",
    header: "Price",
    meta: { mono: true, align: "right" },
  },
  {
    accessorKey: "category",
    header: "Category",
  },
  {
    accessorKey: "size",
    header: "Size",
    meta: { mono: true },
  },
  {
    accessorKey: "color",
    header: "Color",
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
    accessorKey: "totalStock",
    header: "Stock",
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
    accessorKey: "createdAt",
    header: "Date",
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
