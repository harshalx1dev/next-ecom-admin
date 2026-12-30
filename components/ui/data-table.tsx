"use client";

import {
  Column,
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  RowData,
  RowSelectionState,
  SortingState,
  Table as TableInstance,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "./button";
import { Input } from "./input";
import { EmptyState } from "./empty-state";
import { Checkbox } from "./checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { BulkAction, BulkBar, ItemName } from "./bulk-actions";
import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, SearchX, X } from "lucide-react";
import { cn } from "@/lib/utils";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Right-align the column (figures). */
    align?: "right";
    /** Render cell text as tabular mono (prices, counts, dates, IDs). */
    mono?: boolean;
  }
}

/** Filter for select controls: the cell value, as text, equals the chosen option. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const matchesValue: FilterFn<any> = (row, columnId, value) =>
  String(row.getValue(columnId)) === value;

export interface TableFilter {
  columnId: string;
  /** Accessible name of the control. */
  label: string;
  /** Text of the "no filter" option, e.g. "All categories". */
  allLabel: string;
  options: { value: string; label: string }[];
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchKey: string;
  searchPlaceholder?: string;
  filters?: TableFilter[];
  initialSorting?: SortingState;
  /** Giving bulk actions turns on row selection. */
  bulkActions?: BulkAction<TData>[];
  itemName?: ItemName;
  /** Names a row in checkbox labels and failure reports. */
  rowLabel?: (row: TData) => string;
  /** Shown when there is no data at all. */
  emptyIcon?: React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

const ALL = "all";

const SelectAll = <TData,>({ table }: { table: TableInstance<TData> }) => {
  const rows = table.getFilteredRowModel().rows;
  const selected = rows.filter((row) => row.getIsSelected()).length;

  return (
    <label className="grid size-11 cursor-pointer place-items-center">
      <Checkbox
        aria-label="Select all matching rows"
        disabled={rows.length === 0}
        checked={selected === 0 ? false : selected === rows.length ? true : "indeterminate"}
        onCheckedChange={(value) => table.toggleAllRowsSelected(value === true)}
      />
    </label>
  );
};

const SortHeader = <TData,>({
  column,
  align,
  children,
}: {
  column: Column<TData, unknown>;
  align?: "right";
  children: React.ReactNode;
}) => {
  const sorted = column.getIsSorted();
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ArrowUpDown;

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "hover:text-foreground -mx-2 inline-flex h-11 min-w-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 transition-colors",
        align === "right" && "flex-row-reverse",
        sorted && "text-foreground font-semibold"
      )}
    >
      {children}
      <Icon className={cn("size-3.5 shrink-0", sorted ? "text-chart" : "opacity-50")} aria-hidden="true" />
    </button>
  );
};

export function DataTable<TData extends { id: string }, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Search",
  filters = [],
  initialSorting = [],
  bulkActions,
  itemName = { one: "item", many: "items" },
  rowLabel = (row) => row.id,
  emptyIcon,
  emptyTitle = "Nothing here yet",
  emptyDescription = "Items you add will show up here.",
  emptyAction,
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>(initialSorting);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const searchRef = useRef<HTMLInputElement>(null);
  const selectable = !!bulkActions?.length;

  const allColumns = useMemo<ColumnDef<TData, TValue>[]>(
    () =>
      selectable
        ? [
            {
              id: "select",
              header: ({ table }) => <SelectAll table={table} />,
              cell: ({ row }) => (
                <label className="grid size-11 cursor-pointer place-items-center">
                  <Checkbox
                    aria-label={`Select ${rowLabel(row.original)}`}
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(value === true)}
                  />
                </label>
              ),
            },
            ...columns,
          ]
        : columns,
    // rowLabel is a pure formatter; a new function each render must not rebuild the columns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [columns, selectable]
  );

  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    enableRowSelection: selectable,
    state: {
      columnFilters,
      sorting,
      rowSelection
    }
  });

  const searchColumn = table.getColumn(searchKey);
  const searchValue = (searchColumn?.getFilterValue() as string) ?? "";
  const filteredCount = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const from = filteredCount === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, filteredCount);
  const hasData = data.length > 0;
  const isFiltered = columnFilters.length > 0;
  const clearFilters = () => setColumnFilters([]);

  const selectedRows = table.getFilteredSelectedRowModel().rows.map((row) => row.original);
  const hiddenSelected = data.filter((row) => rowSelection[row.id]).length - selectedRows.length;

  return (
    <div className="space-y-4">
      {hasData && (
        <div className="flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center">
          <div className="relative w-full md:max-w-sm md:min-w-56 md:flex-1">
            <Search
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              ref={searchRef}
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(event) => searchColumn?.setFilterValue(event.target.value)}
              className="pr-12 pl-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchValue && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => searchColumn?.setFilterValue("")}
                className="text-muted-foreground hover:text-foreground hover:bg-accent absolute top-1/2 right-0 grid size-11 -translate-y-1/2 place-items-center rounded-xl transition-colors"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          {filters.length > 0 && (
            <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
              {filters.map((filter) => {
                const column = table.getColumn(filter.columnId);
                const value = (column?.getFilterValue() as string) ?? ALL;
                return (
                  <Select
                    key={filter.columnId}
                    value={value}
                    onValueChange={(next) => column?.setFilterValue(next === ALL ? undefined : next)}
                  >
                    <SelectTrigger
                      aria-label={filter.label}
                      className={cn("w-full min-w-0 md:w-auto", value !== ALL && "border-chart font-semibold")}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[{ value: ALL, label: filter.allLabel }, ...filter.options].map((option) => (
                        <SelectItem key={option.value} value={option.value} className="min-h-11">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              })}
            </div>
          )}
          {isFiltered && (
            <Button variant="ghost" className="h-11 self-start md:self-auto" onClick={clearFilters}>
              <X />
              Clear filters
            </Button>
          )}
        </div>
      )}
      <div className="bg-card overflow-hidden rounded-3xl border">
        {!hasData ? (
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        ) : (
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => {
                    const align = header.column.columnDef.meta?.align;
                    const canSort = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();
                    const content = header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext());
                    return (
                      <TableHead
                        key={header.id}
                        aria-sort={
                          !canSort ? undefined : sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none"
                        }
                        className={cn(
                          align === "right" && "text-right",
                          header.column.id === "select" && "w-px pr-0 first:pl-2"
                        )}
                      >
                        {canSort ? (
                          <SortHeader column={header.column} align={align}>
                            {content}
                          </SortHeader>
                        ) : (
                          content
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const meta = cell.column.columnDef.meta;
                      return (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            meta?.align === "right" && "text-right",
                            meta?.mono && "num text-[13px]",
                            cell.column.id === "select" && "w-px py-1 pr-0 first:pl-2"
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={allColumns.length} className="border-b-0 p-0 first:pl-0 last:pr-0">
                    {/* Pinned to the visible width, so a wide table does not push the message off screen. */}
                    <EmptyState
                      icon={<SearchX />}
                      title="No matches"
                      description={
                        searchValue
                          ? `Nothing matches "${searchValue}"${columnFilters.length > 1 ? " with these filters" : ""}. Try a different word or clear the filters.`
                          : "Nothing matches these filters. Change them or clear them to see everything."
                      }
                      action={
                        <Button variant="outline" className="h-11" onClick={clearFilters}>
                          Clear filters
                        </Button>
                      }
                      className="sticky left-0 w-[min(100%,calc(100vw-42px))] py-12 whitespace-normal"
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
      {selectable && (
        <BulkBar
          actions={bulkActions}
          rows={selectedRows}
          hiddenCount={hiddenSelected}
          itemName={itemName}
          rowLabel={rowLabel}
          onClear={() => setRowSelection({})}
          onFinished={(ids) =>
            setRowSelection((current) => {
              const next = { ...current };
              for (const id of ids) delete next[id];
              return next;
            })
          }
          // After the dialog has handed focus back to a button that may be gone.
          onAllDone={() => setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 100)}
        />
      )}
      {hasData && (
        <div className="flex items-center justify-between gap-3">
          <p className="num text-muted-foreground text-[13px]" aria-live="polite">
            {from}-{to} of {filteredCount}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-11"
              aria-label="Previous page"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-11"
              aria-label="Next page"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
