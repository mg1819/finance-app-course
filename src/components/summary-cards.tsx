import { TrendingDown, TrendingUp, LineChart, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/money";

type Props = {
  netWorth: number;
  monthlyBurn: number;
  monthlyIncome: number;
  portfolioValue: number;
};

export function SummaryCards({
  netWorth,
  monthlyBurn,
  monthlyIncome,
  portfolioValue,
}: Props) {
  const items = [
    {
      label: "Net Worth",
      value: netWorth,
      icon: Wallet,
      hint: "Cash + Portfolio",
    },
    {
      label: "Portfolio Value",
      value: portfolioValue,
      icon: LineChart,
      hint: "Live (cached) prices",
    },
    {
      label: "Monthly Income",
      value: monthlyIncome,
      icon: TrendingUp,
      hint: "This month",
    },
    {
      label: "Monthly Burn",
      value: monthlyBurn,
      icon: TrendingDown,
      hint: "This month's expenses",
    },
  ];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ label, value, icon: Icon, hint }) => (
        <Card key={label}>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-[var(--muted-foreground)]">
              {label}
            </CardTitle>
            <Icon className="h-4 w-4 text-[var(--muted-foreground)]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold tracking-tight">
              {formatCurrency(value)}
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">{hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
