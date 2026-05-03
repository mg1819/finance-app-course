"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { parseLocalDate } from "@/lib/money";

const IncomeSchema = z.object({
  source: z.string().min(1).max(80),
  amount: z.coerce.number().positive(),
  date: z.date(),
  recurring: z.coerce.boolean().optional().default(false),
});

export async function createIncome(form: FormData) {
  const rawDate = form.get("date");
  const data = IncomeSchema.parse({
    source: form.get("source"),
    amount: form.get("amount"),
    date: rawDate ? parseLocalDate(rawDate) : new Date(),
    recurring: form.get("recurring") === "on" || form.get("recurring") === "true",
  });
  await prisma.income.create({ data });
  revalidatePath("/dashboard");
  revalidatePath("/expenses");
}

export async function deleteIncome(id: string) {
  await prisma.income.delete({ where: { id } });
  revalidatePath("/dashboard");
  revalidatePath("/expenses");
}

export async function listIncome() {
  return prisma.income.findMany({ orderBy: { date: "desc" } });
}
