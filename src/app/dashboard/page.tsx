import { listExpenses } from "@/app/actions/expenses";
import { listIncome } from "@/app/actions/income";
import { listHoldings } from "@/app/actions/stocks";
import { getCashBalance } from "@/app/actions/settings";
import { SummaryCards } from "@/components/summary-cards";
import { ExpensesPie } from "@/components/expenses-pie";
import { PortfolioBar } from "@/components/portfolio-bar";
import { CashBalanceCard } from "@/components/cash-balance-card";
import { IncomeCard } from "@/components/income-card";
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/categories";
import { currentMonthRange } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [expenses, incomes, holdings, cash] = await Promise.all([
    listExpenses(),
    listIncome(),
    listHoldings(),
    getCashBalance(),
  ]);
  const { start, end } = currentMonthRange();

  const monthExpenses = expenses.filter((e) => e.date >= start && e.date < end);
  const monthlyBurn = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const monthlyIncome = incomes
    .filter((i) => i.date >= start && i.date < end)
    .reduce((s, i) => s + i.amount, 0);
  const portfolioValue = holdings.reduce((s, h) => s + h.shares * h.lastPrice, 0);
  const netWorth = cash + portfolioValue;

  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    category: c as ExpenseCategory,
    total: monthExpenses
      .filter((e) => e.category === c)
      .reduce((s, e) => s + e.amount, 0),
  }));

  const byHolding = holdings
    .filter((h) => h.lastPrice > 0)
    .map((h) => ({ ticker: h.ticker, value: h.shares * h.lastPrice }));

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Snapshot of your monthly cash flow and portfolio.
        </p>
      </div>

      <SummaryCards
        netWorth={netWorth}
        monthlyBurn={monthlyBurn}
        monthlyIncome={monthlyIncome}
        portfolioValue={portfolioValue}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExpensesPie data={byCategory} />
        <PortfolioBar data={byHolding} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CashBalanceCard initial={cash} />
        <IncomeCard rows={incomes} />
      </div>
    </div>
  );
}
