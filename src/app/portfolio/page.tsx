import { listHoldings } from "@/app/actions/stocks";
import { StockFormDialog } from "@/components/stock-form-dialog";
import { StockTable } from "@/components/stock-table";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const holdings = await listHoldings();
  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portfolio</h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Stock holdings with daily-cached prices from Alpha Vantage.
          </p>
        </div>
        <StockFormDialog />
      </div>
      <StockTable rows={holdings} />
    </div>
  );
}
