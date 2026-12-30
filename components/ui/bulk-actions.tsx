"use client";

import axios from "axios";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useRef, useState } from "react";
import toast from "react-hot-toast";
import { AlertModal } from "@/components/modals/alert-modal";
import { ResponseBody } from "@/lib/types";
import { Button } from "./button";

export interface BulkAction<TData> {
  id: string;
  /** Button text, e.g. "Delete". */
  label: string;
  icon: React.ReactNode;
  /** Shown while running, e.g. "Deleting". */
  doing: string;
  /** Used in the result line, e.g. "deleted". */
  done: string;
  /** Destructive actions ask for confirmation first. */
  destructive?: boolean;
  /** Rows the action would change; the rest are left alone. */
  appliesTo?: (row: TData) => boolean;
  /** Changes one row. Throw with a readable message on failure. */
  run: (row: TData) => Promise<void>;
}

export interface ItemName {
  one: string;
  many: string;
}

const countOf = (count: number, name: ItemName) => `${count} ${count === 1 ? name.one : name.many}`;

/** One request for one item; a failure carries the server's own message. */
export const sendItemRequest = async (method: "delete" | "patch", url: string, body?: object) => {
  try {
    const { data } = await axios.request<ResponseBody>({ method, url, data: body });
    if (data?.status !== "success") throw new Error(data?.message || "The server did not confirm the change.");
  } catch (error) {
    if (axios.isAxiosError<ResponseBody>(error)) {
      throw new Error(error.response?.data?.message || error.message);
    }
    throw error;
  }
};

export const deleteAction = <TData extends { id: string }>(collectionUrl: string): BulkAction<TData> => ({
  id: "delete",
  label: "Delete",
  icon: <Trash2 />,
  doing: "Deleting",
  done: "deleted",
  destructive: true,
  run: (row) => sendItemRequest("delete", `${collectionUrl}/${row.id}`),
});

interface Report {
  action: string;
  succeeded: number;
  done: string;
  failures: { id: string; label: string; message: string }[];
}

interface BulkBarProps<TData> {
  actions: BulkAction<TData>[];
  /** Selected rows that match the current search and filters. Only these are changed. */
  rows: TData[];
  /** Selected rows the filters are hiding. */
  hiddenCount: number;
  itemName: ItemName;
  rowLabel: (row: TData) => string;
  onClear: () => void;
  /** Called after a run with the rows it covered; only the ones that failed should stay selected. */
  onFinished: (done: string[]) => void;
  /** Called after a run where nothing failed, to put focus somewhere sensible. */
  onAllDone: () => void;
}

// Sits under the table and sticks to the bottom of the screen, so selecting a row never moves the rows.
export function BulkBar<TData extends { id: string }>({
  actions,
  rows,
  hiddenCount,
  itemName,
  rowLabel,
  onClear,
  onFinished,
  onAllDone,
}: BulkBarProps<TData>) {
  const router = useRouter();
  const running = useRef(false);
  const [confirming, setConfirming] = useState<{ action: BulkAction<TData>; rows: TData[] } | null>(null);
  const [progress, setProgress] = useState<{ actionId: string; current: number; total: number } | null>(null);
  const [report, setReport] = useState<Report | null>(null);

  const run = async (action: BulkAction<TData>, targets: TData[]) => {
    if (running.current) return;
    running.current = true;
    setReport(null);
    const succeeded: string[] = [];
    const failures: Report["failures"] = [];

    // One at a time: the API only has per-item endpoints.
    for (const [index, row] of targets.entries()) {
      setProgress({ actionId: action.id, current: index + 1, total: targets.length });
      try {
        await action.run(row);
        succeeded.push(row.id);
      } catch (error) {
        console.log("BULK_ACTION", action.id, row.id, error);
        failures.push({
          id: row.id,
          label: rowLabel(row),
          message: error instanceof Error ? error.message : "Something went wrong!",
        });
      }
    }

    running.current = false;
    setProgress(null);
    setConfirming(null);
    // Rows that needed no change are deselected too, so what stays selected is what still needs attention.
    onFinished(rows.map((row) => row.id).filter((id) => !failures.some((failure) => failure.id === id)));
    startTransition(() => router.refresh());

    if (failures.length) {
      setReport({ action: action.label, done: action.done, succeeded: succeeded.length, failures });
      toast.error(`${succeeded.length} ${action.done}, ${failures.length} failed.`);
    } else {
      toast.success(`${countOf(succeeded.length, itemName)} ${action.done}.`);
      onAllDone();
    }
  };

  const busy = progress !== null;
  const selected = rows.length;

  return (
    <>
      <AlertModal
        open={confirming !== null}
        loading={busy}
        onClose={() => !running.current && setConfirming(null)}
        onConfirm={() => confirming && run(confirming.action, confirming.rows)}
        title={confirming ? `Delete ${countOf(confirming.rows.length, itemName)}?` : ""}
        confirmLabel={
          progress
            ? `${confirming?.action.doing} ${progress.current} of ${progress.total}`
            : confirming?.action.label
        }
      />

      {(selected > 0 || report) && (
        <div className="sticky bottom-3 z-20 space-y-2">
          {report && (
            <div role="alert" className="bg-popover rounded-2xl border p-4 text-sm shadow-[0_18px_50px_-18px_rgba(0,0,0,.45)]">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-destructive mt-3 size-4 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1 py-2.5">
                  <p className="font-semibold">
                    {report.succeeded} {report.done}, {report.failures.length} failed
                  </p>
                  <ul className="mt-1 max-h-36 space-y-1 overflow-y-auto">
                    {report.failures.map((failure) => (
                      <li key={failure.id} className="break-words">
                        <span className="font-medium">{failure.label}:</span>{" "}
                        <span className="text-muted-foreground">{failure.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button variant="ghost" size="icon" className="size-11" aria-label="Dismiss result" onClick={() => setReport(null)}>
                  <X />
                </Button>
              </div>
            </div>
          )}

          {selected > 0 && (
            <div
              role="region"
              aria-label="Bulk actions"
              className="bg-popover flex flex-wrap items-center gap-2 rounded-2xl border p-2 shadow-[0_18px_50px_-18px_rgba(0,0,0,.45)]"
            >
              <p className="mr-auto px-2 text-sm font-semibold" role="status">
                <span className="num">{selected}</span> selected
                {hiddenCount > 0 && (
                  <span className="text-muted-foreground block text-xs font-normal">
                    {hiddenCount} more hidden by filters, not affected
                  </span>
                )}
              </p>
              {actions.map((action) => {
                const targets = action.appliesTo ? rows.filter(action.appliesTo) : rows;
                const active = progress?.actionId === action.id;
                return (
                  <Button
                    key={action.id}
                    variant={action.destructive ? "destructive" : "outline"}
                    className="h-11"
                    disabled={busy || targets.length === 0}
                    onClick={() =>
                      action.destructive ? setConfirming({ action, rows: targets }) : run(action, targets)
                    }
                  >
                    {active ? <Loader2 className="animate-spin" aria-hidden="true" /> : action.icon}
                    {active ? `${action.doing} ${progress.current} of ${progress.total}` : action.label}
                  </Button>
                );
              })}
              <Button variant="ghost" className="h-11" disabled={busy} onClick={onClear}>
                Clear selection
              </Button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
