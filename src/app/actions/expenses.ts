"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { EXPENSE_CATEGORIES, EXPENSE_TYPES } from "@/lib/categories";
import { parseLocalDate } from "@/lib/money";

const ExpenseSchema = z.object({
  name: z.string().min(1, "Name is required").max(80),
  amount: z.coerce.number().positive("Amount must be > 0"),
  category: z.enum(EXPENSE_CATEGORIES),
  type: z.enum(EXPENSE_TYPES),
  date: z.date(),
});

export type ExpenseInput = z.infer<typeof ExpenseSchema>;

function parseFromForm(form: FormData) {
  const rawDate = form.get("date");
  return ExpenseSchema.parse({
    name: form.get("name"),
    amount: form.get("amount"),
    category: form.get("category"),
    type: form.get("type"),
    date: rawDate ? parseLocalDate(rawDate) : new Date(),
  });
}

export async function createExpense(form: FormData) {
  const data = parseFromForm(form);
  await prisma.expense.create({ data });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export async function updateExpense(id: string, form: FormData) {
  const data = parseFromForm(form);
  await prisma.expense.update({ where: { id }, data });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export async function deleteExpense(id: string) {
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}

export async function listExpenses() {
  return prisma.expense.findMany({ orderBy: { date: "desc" } });
}
