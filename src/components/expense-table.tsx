"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ExpenseFormDialog } from "@/components/expense-form-dialog";
import { deleteExpense } from "@/app/actions/expenses";
import { CATEGORY_LABELS, type ExpenseCategory } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/money";

type Row = {
  id: string;
  name: string;
  amount: number;
  category: string;
  type: string;
  date: Date | string;
};

export function ExpenseTable({ rows }: { rows: Row[] }) {
  const [pending, startTransition] = React.useTransition();
  const [target, setTarget] = React.useState<string | null>(null);

  function onDelete(id: string) {
    if (!confirm("Delete this expense?")) return;
    setTarget(id);
    startTransition(async () => {
      try {
        await deleteExpense(id);
        toast.success("Expense deleted");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      } finally {
        setTarget(null);
      }
    });
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center text-sm text-[var(--muted-foreground)]">
        No expenses yet. Click <span className="font-medium">Add Expense</span> to get started.
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-[var(--card)]">
      <Table>
        <THead>
          <TR>
            <TH>Name</TH>
            <TH>Category</TH>
            <TH>Type</TH>
            <TH>Date</TH>
            <TH className="text-right">Amount</TH>
            <TH className="w-24 text-right">Actions</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((r) => (
            <TR key={r.id}>
              <TD className="font-medium">{r.name}</TD>
              <TD>{CATEGORY_LABELS[r.category as ExpenseCategory] ?? r.category}</TD>
              <TD>
                <span className="text-xs px-2 py-0.5 rounded bg-[var(--muted)]">
                  {r.type}
                </span>
              </TD>
              <TD className="text-[var(--muted-foreground)]">{formatDate(r.date)}</TD>
              <TD className="text-right font-mono">{formatCurrency(r.amount)}</TD>
              <TD className="text-right">
                <div className="flex justify-end gap-1">
                  <ExpenseFormDialog initial={r} />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Delete"
                    disabled={pending && target === r.id}
                    onClick={() => onDelete(r.id)}
                  >
                    <Trash2 className="h-4 w-4 text-[var(--destructive)]" />
                  </Button>
                </div>
              </TD>
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  );
}
