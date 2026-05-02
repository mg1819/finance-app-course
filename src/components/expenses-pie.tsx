"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  type ExpenseCategory,
} from "@/lib/categories";
import { formatCurrency } from "@/lib/money";

export function ExpensesPie({
  data,
}: {
  data: { category: ExpenseCategory; total: number }[];
}) {
  const chartData = data
    .filter((d) => d.total > 0)
    .map((d) => ({
      name: CATEGORY_LABELS[d.category],
      value: Number(d.total.toFixed(2)),
      color: CATEGORY_COLORS[d.category],
    }));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Expenses by Category</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-[var(--muted-foreground)]">
            No expenses this month yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={90}
                paddingAngle={2}
              >
                {chartData.map((d) => (
                  <Cell key={d.name} fill={d.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => formatCurrency(Number(v))}
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
