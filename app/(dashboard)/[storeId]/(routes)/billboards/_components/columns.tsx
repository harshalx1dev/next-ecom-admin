"use client"

import { ColumnDef } from "@tanstack/react-table"
import { CellAction } from "./cell-action";

export type BillboardColumn = {
  id: string;
  label: string;
  createdAt: string;
  createdAtTime: number;
}

export const columns: ColumnDef<BillboardColumn>[] = [
  {
    accessorKey: "label",
    header: "Label",
    cell: ({ row }) => <span className="font-medium">{row.original.label}</span>,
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
    )
  }
]
