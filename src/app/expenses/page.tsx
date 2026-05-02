import { listExpenses } from "@/app/actions/expenses";
import { ExpenseFormDialog } from "@/components/expense-form-dialog";
import { ExpenseTable } from "@/components/expense-table";
import { formatCurrency, currentMonthRange } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function ExpensesPage() {
  const expenses = await listExpenses();
  const { start, end } = currentMonthRange();
  const monthTotal = expenses
    .filter((e) => e.date >= start && e.date < end)
    .reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            This month so far:{" "}
            <span className="font-medium text-[var(--foreground)]">
              {formatCurrency(monthTotal)}
            </span>
          </p>
        </div>
        <ExpenseFormDialog />
      </div>
      <ExpenseTable rows={expenses} />
    </div>
  );
}
