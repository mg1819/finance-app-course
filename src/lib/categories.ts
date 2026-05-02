export const EXPENSE_CATEGORIES = [
  "FOOD",
  "RENT",
  "SUBSCRIPTION",
  "UTILITIES",
  "TRANSPORT",
  "OTHER",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const EXPENSE_TYPES = ["FIXED", "VARIABLE"] as const;
export type ExpenseType = (typeof EXPENSE_TYPES)[number];

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  FOOD: "Food",
  RENT: "Rent",
  SUBSCRIPTION: "Subscription",
  UTILITIES: "Utilities",
  TRANSPORT: "Transport",
  OTHER: "Other",
};

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  FOOD: "#f97316",
  RENT: "#6366f1",
  SUBSCRIPTION: "#8b5cf6",
  UTILITIES: "#14b8a6",
  TRANSPORT: "#22c55e",
  OTHER: "#94a3b8",
};
