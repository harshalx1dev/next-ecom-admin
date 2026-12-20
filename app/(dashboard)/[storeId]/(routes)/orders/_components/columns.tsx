"use client"

import { ColumnDef } from "@tanstack/react-table"
import { CellAction } from "./cell-action";
import { StatusChip } from "@/components/ui/status-chip";

export type OrderColumn = {
  id: string;
  phone: string;
  address: string;
  isPaid: boolean;
  products: string;
  totalPrice: string;
  total: number;
  createdAt: string;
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
    meta: { mono: true },
  },
  {
    accessorKey: "address",
    header: "Address",
    cell: ({ row }) => (
      <span className="text-muted-foreground block max-w-[260px] truncate" title={row.original.address}>
        {row.original.address}
      </span>
    ),
  },
  {
    accessorKey: "totalPrice",
    header: "Total price",
    meta: { mono: true, align: "right" },
  },
  {
    accessorKey: "isPaid",
    header: "Status",
    cell: ({ row }) => (
      <StatusChip tone={row.original.isPaid ? "paid" : "pending"}>
        {row.original.isPaid ? "Paid" : "Awaiting payment"}
      </StatusChip>
    ),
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
]
