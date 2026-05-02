"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { fetchQuote, AlphaVantageError } from "@/lib/alphaVantage";

const HoldingSchema = z.object({
  ticker: z
    .string()
    .min(1)
    .max(10)
    .transform((s) => s.trim().toUpperCase()),
  shares: z.coerce.number().positive(),
});

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const RATE_DELAY_MS = 12_000; // Alpha Vantage free tier: 5 req/min

export async function addOrUpdateHolding(form: FormData) {
  const data = HoldingSchema.parse({
    ticker: form.get("ticker"),
    shares: form.get("shares"),
  });
  await prisma.stockHolding.upsert({
    where: { ticker: data.ticker },
    create: { ticker: data.ticker, shares: data.shares },
    update: { shares: data.shares },
  });
  revalidatePath("/portfolio");
  revalidatePath("/dashboard");
}

export async function deleteHolding(id: string) {
  await prisma.stockHolding.delete({ where: { id } });
  revalidatePath("/portfolio");
  revalidatePath("/dashboard");
}

export async function listHoldings() {
  return prisma.stockHolding.findMany({ orderBy: { ticker: "asc" } });
}

export type SyncResult = {
  updated: { ticker: string; price: number }[];
  cached: { ticker: string }[];
  errors: { ticker: string; message: string }[];
};

export async function syncPrices(force = false): Promise<SyncResult> {
  const holdings = await prisma.stockHolding.findMany({
    orderBy: { updatedAt: "asc" },
  });
  const result: SyncResult = { updated: [], cached: [], errors: [] };
  const now = Date.now();
  const stale = holdings.filter(
    (h) => force || h.lastPrice <= 0 || now - h.updatedAt.getTime() >= ONE_DAY_MS
  );
  const fresh = holdings.filter((h) => !stale.includes(h));
  result.cached = fresh.map((h) => ({ ticker: h.ticker }));

  for (let i = 0; i < stale.length; i++) {
    const h = stale[i];
    try {
      const price = await fetchQuote(h.ticker);
      await prisma.stockHolding.update({
        where: { id: h.id },
        data: { lastPrice: price, updatedAt: new Date() },
      });
      result.updated.push({ ticker: h.ticker, price });
    } catch (err) {
      const message =
        err instanceof AlphaVantageError ? err.message :
        err instanceof Error ? err.message : "Unknown error";
      result.errors.push({ ticker: h.ticker, message });
    }
    if (stale.length > 5 && i < stale.length - 1) {
      await new Promise((r) => setTimeout(r, RATE_DELAY_MS));
    }
  }

  revalidatePath("/portfolio");
  revalidatePath("/dashboard");
  return result;
}
