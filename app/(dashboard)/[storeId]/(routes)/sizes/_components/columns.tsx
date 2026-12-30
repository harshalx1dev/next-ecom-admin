"use client"

import { ColumnDef } from "@tanstack/react-table"
import { CellAction } from "./cell-action";

export type SizeColumn = {
  id: string;
  name: string;
  value: string;
  createdAt: string;
  createdAtTime: number;
}

export const columns: ColumnDef<SizeColumn>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "value",
    header: "Value",
    meta: { mono: true },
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
