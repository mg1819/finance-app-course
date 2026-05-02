"use client";

import * as React from "react";
import { toast } from "sonner";
import { Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { setCashBalance } from "@/app/actions/settings";
import { formatCurrency } from "@/lib/money";

export function CashBalanceCard({ initial }: { initial: number }) {
  const [value, setValue] = React.useState(initial);
  const [pending, startTransition] = React.useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        await setCashBalance(fd);
        setValue(Number(fd.get("amount")));
        toast.success("Cash balance updated");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Wallet className="h-4 w-4" /> Cash Balance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold mb-3">{formatCurrency(value)}</div>
        <form onSubmit={onSubmit} className="flex items-end gap-2">
          <div className="flex-1 space-y-1">
            <Label htmlFor="cash-amount" className="text-xs text-[var(--muted-foreground)]">
              Update
            </Label>
            <Input
              id="cash-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              defaultValue={value}
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving" : "Save"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
