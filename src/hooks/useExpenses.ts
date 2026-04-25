"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import { Expense, ExpenseFormData, FilterState, Category } from "@/types/expense";
import { loadExpenses, saveExpenses } from "@/lib/storage";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveExpenses(expenses);
  }, [expenses, loaded]);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const expense: Expense = {
      id: uuidv4(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date,
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [expense, ...prev]);
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              amount: parseFloat(data.amount),
              category: data.category,
              description: data.description.trim(),
              date: data.date,
            }
          : e
      )
    );
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { expenses, loaded, addExpense, updateExpense, deleteExpense };
}

export function useFilteredExpenses(expenses: Expense[], filters: FilterState) {
  return useMemo(() => {
    let filtered = [...expenses];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }

    if (filters.category !== "All") {
      filtered = filtered.filter((e) => e.category === filters.category);
    }

    if (filters.dateFrom) {
      filtered = filtered.filter((e) => e.date >= filters.dateFrom);
    }
    if (filters.dateTo) {
      filtered = filtered.filter((e) => e.date <= filters.dateTo);
    }

    filtered.sort((a, b) => {
      let cmp = 0;
      if (filters.sortBy === "date") cmp = a.date.localeCompare(b.date);
      else if (filters.sortBy === "amount") cmp = a.amount - b.amount;
      else cmp = a.category.localeCompare(b.category);
      return filters.sortOrder === "desc" ? -cmp : cmp;
    });

    return filtered;
  }, [expenses, filters]);
}

export function useExpenseStats(expenses: Expense[]) {
  return useMemo(() => {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const lastMonth = now.getMonth() === 0
      ? `${now.getFullYear() - 1}-12`
      : `${now.getFullYear()}-${String(now.getMonth()).padStart(2, "0")}`;

    const total = expenses.reduce((s, e) => s + e.amount, 0);

    const monthlyExpenses = expenses.filter((e) => e.date.startsWith(currentMonth));
    const monthlyTotal = monthlyExpenses.reduce((s, e) => s + e.amount, 0);

    const lastMonthTotal = expenses
      .filter((e) => e.date.startsWith(lastMonth))
      .reduce((s, e) => s + e.amount, 0);

    const categoryTotals: Record<string, number> = {};
    expenses.forEach((e) => {
      categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
    });

    const monthlyCategoryTotals: Record<string, number> = {};
    monthlyExpenses.forEach((e) => {
      monthlyCategoryTotals[e.category] =
        (monthlyCategoryTotals[e.category] || 0) + e.amount;
    });

    const topCategory = Object.entries(categoryTotals).sort(
      (a, b) => b[1] - a[1]
    )[0] as [Category, number] | undefined;

    const dailyTotals: Record<string, number> = {};
    monthlyExpenses.forEach((e) => {
      dailyTotals[e.date] = (dailyTotals[e.date] || 0) + e.amount;
    });

    const last6Months: { month: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", { month: "short" });
      const monthTotal = expenses
        .filter((e) => e.date.startsWith(key))
        .reduce((s, e) => s + e.amount, 0);
      last6Months.push({ month: label, total: monthTotal });
    }

    return {
      total,
      monthlyTotal,
      lastMonthTotal,
      monthlyChange:
        lastMonthTotal > 0
          ? ((monthlyTotal - lastMonthTotal) / lastMonthTotal) * 100
          : 0,
      categoryTotals,
      monthlyCategoryTotals,
      topCategory,
      dailyTotals,
      last6Months,
      expenseCount: expenses.length,
      avgExpense: expenses.length > 0 ? total / expenses.length : 0,
    };
  }, [expenses]);
}
