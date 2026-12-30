"use client"

import { ColumnDef } from "@tanstack/react-table"
import { CellAction } from "./cell-action";
import { StatusChip } from "@/components/ui/status-chip";
import { matchesValue } from "@/components/ui/data-table";

export type OrderColumn = {
  id: string;
  phone: string;
  address: string;
  isPaid: boolean;
  products: string;
  totalPrice: string;
  total: number;
  createdAt: string;
  createdAtTime: number;
}

export const columns: ColumnDef<OrderColumn>[] = [
  {
    accessorKey: "products",
    header: "Products",
    cell: ({ row }) => (
      <span className="block max-w-[280px] truncate font-medium" title={row.original.products}>
        {row.original.products}
      </span>
    ),
  },
  {
    accessorKey: "phone",
    header: "Phone",
    enableSorting: false,
    meta: { mono: true },
  },
  {
    accessorKey: "address",
    header: "Address",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="text-muted-foreground block max-w-[260px] truncate" title={row.original.address}>
        {row.original.address}
      </span>
    ),
  },
  {
    id: "totalPrice",
    accessorFn: (row) => row.total,
    header: "Total price",
    cell: ({ row }) => row.original.totalPrice,
    sortingFn: "basic",
    meta: { mono: true, align: "right" },
  },
  {
    accessorKey: "isPaid",
    header: "Status",
    filterFn: matchesValue,
    cell: ({ row }) => (
      <StatusChip tone={row.original.isPaid ? "paid" : "pending"}>
        {row.original.isPaid ? "Paid" : "Awaiting payment"}
      </StatusChip>
    ),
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
]
