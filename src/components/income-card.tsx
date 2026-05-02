"use client";

import * as React from "react";
import { toast } from "sonner";
import { Trash2, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createIncome, deleteIncome } from "@/app/actions/income";
import { formatCurrency, formatDate } from "@/lib/money";

type Row = {
  id: string;
  source: string;
  amount: number;
  date: Date | string;
  recurring: boolean;
};

export function IncomeCard({ rows }: { rows: Row[] }) {
  const [pending, startTransition] = React.useTransition();
  const formRef = React.useRef<HTMLFormElement>(null);

  const monthTotal = rows.reduce((s, r) => {
    const d = new Date(r.date);
    const now = new Date();
    if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear())
      return s + r.amount;
    return s;
  }, 0);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await createIncome(fd);
        formRef.current?.reset();
        toast.success("Income added");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  function onDelete(id: string) {
    if (!confirm("Delete this income entry?")) return;
    startTransition(async () => {
      try {
        await deleteIncome(id);
        toast.success("Income removed");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <TrendingUp className="h-4 w-4" /> Income
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold mb-1">{formatCurrency(monthTotal)}</div>
        <p className="text-xs text-[var(--muted-foreground)] mb-3">This month</p>
        <form ref={formRef} onSubmit={onSubmit} className="grid grid-cols-2 gap-2 mb-3">
          <div className="col-span-2 space-y-1">
            <Label className="text-xs">Source</Label>
            <Input name="source" placeholder="Salary" required />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Amount</Label>
            <Input name="amount" type="number" step="0.01" min="0.01" required />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Date</Label>
            <Input
              name="date"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              required
            />
          </div>
          <Button type="submit" disabled={pending} className="col-span-2">
            {pending ? "Saving" : "Add Income"}
          </Button>
        </form>
        {rows.length > 0 && (
          <ul className="space-y-1.5 max-h-48 overflow-auto">
            {rows.slice(0, 8).map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between text-sm border rounded px-2 py-1.5"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{r.source}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {formatDate(r.date)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono">{formatCurrency(r.amount)}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete"
                    onClick={() => onDelete(r.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--destructive)]" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
