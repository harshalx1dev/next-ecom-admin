"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";

export type ColorColumn = {
  id: string;
  name: string;
  value: string;
  createdAt: string;
  createdAtTime: number;
};

export const columns: ColumnDef<ColorColumn>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "value",
    header: "Value",
    enableSorting: false,
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-x-2.5">
          <span
            aria-hidden="true"
            className="border-line size-5 rounded-full border"
            style={{ backgroundColor: row.original.value }}
          />
          <span className="num text-[13px]">{row.original.value}</span>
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
