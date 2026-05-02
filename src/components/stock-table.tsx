"use client";

import * as React from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { deleteHolding, syncPrices } from "@/app/actions/stocks";
import { formatCurrency } from "@/lib/money";

type Row = {
  id: string;
  ticker: string;
  shares: number;
  lastPrice: number;
  updatedAt: Date | string;
};

export function StockTable({ rows }: { rows: Row[] }) {
  const [pending, startTransition] = React.useTransition();
  const [target, setTarget] = React.useState<string | null>(null);

  function onSync(force: boolean) {
    setTarget("__sync__");
    startTransition(async () => {
      try {
        const r = await syncPrices(force);
        const parts: string[] = [];
        if (r.updated.length) parts.push(`${r.updated.length} updated`);
        if (r.cached.length) parts.push(`${r.cached.length} cached`);
        if (r.errors.length) parts.push(`${r.errors.length} failed`);
        if (r.errors.length) {
          toast.error(parts.join(" · "), {
            description: r.errors.map((e) => `${e.ticker}: ${e.message}`).join("\n"),
          });
        } else {
          toast.success(parts.join(" · ") || "Nothing to sync");
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Sync failed");
      } finally {
        setTarget(null);
      }
    });
  }

  function onDelete(id: string) {
    if (!confirm("Remove this holding?")) return;
    setTarget(id);
    startTransition(async () => {
      try {
        await deleteHolding(id);
        toast.success("Holding removed");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      } finally {
        setTarget(null);
      }
    });
  }

  const total = rows.reduce((s, r) => s + r.shares * r.lastPrice, 0);
  const syncing = pending && target === "__sync__";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="text-sm text-[var(--muted-foreground)]">
          Portfolio value:{" "}
          <span className="font-mono text-[var(--foreground)] font-medium">
            {formatCurrency(total)}
          </span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={syncing} onClick={() => onSync(false)}>
            <RefreshCw className={"h-4 w-4 " + (syncing ? "animate-spin" : "")} />
            {syncing ? "Syncing…" : "Sync Prices"}
          </Button>
          <Button variant="ghost" disabled={syncing} onClick={() => onSync(true)}>
            Force
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center text-sm text-[var(--muted-foreground)]">
          No holdings yet. Add a ticker to get started.
        </div>
      ) : (
        <div className="rounded-lg border bg-[var(--card)]">
          <Table>
            <THead>
              <TR>
                <TH>Ticker</TH>
                <TH className="text-right">Shares</TH>
                <TH className="text-right">Last Price</TH>
                <TH className="text-right">Value</TH>
                <TH className="text-right">Updated</TH>
                <TH className="w-12" />
              </TR>
            </THead>
            <TBody>
              {rows.map((r) => {
                const value = r.shares * r.lastPrice;
                const updated = new Date(r.updatedAt);
                return (
                  <TR key={r.id}>
                    <TD className="font-semibold">{r.ticker}</TD>
                    <TD className="text-right font-mono">{r.shares}</TD>
                    <TD className="text-right font-mono">
                      {r.lastPrice > 0 ? formatCurrency(r.lastPrice) : "—"}
                    </TD>
                    <TD className="text-right font-mono">
                      {r.lastPrice > 0 ? formatCurrency(value) : "—"}
                    </TD>
                    <TD className="text-right text-xs text-[var(--muted-foreground)]">
                      {r.lastPrice > 0 ? updated.toLocaleString() : "Never"}
                    </TD>
                    <TD className="text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Delete"
                        disabled={pending && target === r.id}
                        onClick={() => onDelete(r.id)}
                      >
                        <Trash2 className="h-4 w-4 text-[var(--destructive)]" />
                      </Button>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        </div>
      )}
    </div>
  );
}
