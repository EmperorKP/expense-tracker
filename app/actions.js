"use server";

import { currentUser } from "@clerk/nextjs/server";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/utils/dbconfig";
import { Budgets, Expenses } from "@/utils/Schema";

async function requireEmail() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!email) throw new Error("Not signed in");
  return email;
}

async function requireOwnedBudget(budgetId, email) {
  const rows = await db
    .select({ id: Budgets.id })
    .from(Budgets)
    .where(and(eq(Budgets.id, Number(budgetId)), eq(Budgets.createdBy, email)));
  if (rows.length === 0) throw new Error("Budget not found");
}

const budgetWithTotals = {
  ...getTableColumns(Budgets),
  totalSpend: sql`sum(${Expenses.amount})`.mapWith(Number),
  totalItem: sql`count(${Expenses.id})`.mapWith(Number),
};

export async function getBudgetList() {
  const email = await requireEmail();
  return db
    .select(budgetWithTotals)
    .from(Budgets)
    .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(eq(Budgets.createdBy, email))
    .groupBy(Budgets.id)
    .orderBy(desc(Budgets.id));
}

export async function createBudget({ name, amount, icon }) {
  const email = await requireEmail();
  return db
    .insert(Budgets)
    .values({ name, amount: String(amount), createdBy: email, icon })
    .returning({ insertedId: Budgets.id });
}

export async function getBudgetInfo(budgetId) {
  const email = await requireEmail();
  const result = await db
    .select(budgetWithTotals)
    .from(Budgets)
    .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(
      and(eq(Budgets.createdBy, email), eq(Budgets.id, Number(budgetId)))
    )
    .groupBy(Budgets.id);
  return result[0] ?? null;
}

export async function getExpensesForBudget(budgetId) {
  const email = await requireEmail();
  await requireOwnedBudget(budgetId, email);
  return db
    .select()
    .from(Expenses)
    .where(eq(Expenses.budgetId, Number(budgetId)))
    .orderBy(desc(Expenses.id));
}

export async function addExpense({ name, amount, budgetId, createdAt }) {
  const email = await requireEmail();
  await requireOwnedBudget(budgetId, email);
  return db
    .insert(Expenses)
    .values({
      name,
      amount: String(amount),
      budgetId: Number(budgetId),
      createdAt,
    })
    .returning({ insertedId: Expenses.id });
}

export async function updateBudget({ id, name, amount, icon }) {
  const email = await requireEmail();
  return db
    .update(Budgets)
    .set({ name, amount: String(amount), icon })
    .where(and(eq(Budgets.id, Number(id)), eq(Budgets.createdBy, email)))
    .returning();
}

export async function deleteExpense(expenseId) {
  const email = await requireEmail();
  const owned = await db
    .select({ id: Expenses.id })
    .from(Expenses)
    .innerJoin(Budgets, eq(Budgets.id, Expenses.budgetId))
    .where(and(eq(Expenses.id, Number(expenseId)), eq(Budgets.createdBy, email)));
  if (owned.length === 0) throw new Error("Expense not found");
  return db.delete(Expenses).where(eq(Expenses.id, Number(expenseId))).returning();
}

export async function deleteBudget(budgetId) {
  const email = await requireEmail();
  await requireOwnedBudget(budgetId, email);
  await db.delete(Expenses).where(eq(Expenses.budgetId, Number(budgetId)));
  return db.delete(Budgets).where(eq(Budgets.id, Number(budgetId))).returning();
}

export async function getAllExpenses() {
  const email = await requireEmail();
  return db
    .select({
      id: Expenses.id,
      name: Expenses.name,
      amount: Expenses.amount,
      createdAt: Expenses.createdAt,
    })
    .from(Budgets)
    .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
    .where(eq(Budgets.createdBy, email))
    .orderBy(desc(Expenses.id));
}

export async function hasBudgets() {
  const email = await requireEmail();
  const result = await db
    .select({ id: Budgets.id })
    .from(Budgets)
    .where(eq(Budgets.createdBy, email));
  return result.length > 0;
}
