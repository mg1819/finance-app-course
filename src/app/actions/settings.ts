"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const CASH_KEY = "cashBalance";

export async function getCashBalance(): Promise<number> {
  const row = await prisma.setting.findUnique({ where: { key: CASH_KEY } });
  if (!row) return 0;
  const n = Number(row.value);
  return Number.isFinite(n) ? n : 0;
}

export async function setCashBalance(form: FormData) {
  const value = Number(form.get("amount"));
  if (!Number.isFinite(value) || value < 0) {
    throw new Error("Cash balance must be a non-negative number");
  }
  await prisma.setting.upsert({
    where: { key: CASH_KEY },
    create: { key: CASH_KEY, value: String(value) },
    update: { value: String(value) },
  });
  revalidatePath("/dashboard");
}
