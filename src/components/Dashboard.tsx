"use client";

import { Expense, CATEGORY_COLORS, CATEGORY_ICONS, Category } from "@/types/expense";
import { formatCurrency } from "@/lib/format";
import { useExpenseStats } from "@/hooks/useExpenses";
import SpendingChart from "./SpendingChart";

interface Props {
  expenses: Expense[];
  onExport: () => void;
}

export default function Dashboard({ expenses, onExport }: Props) {
  const stats = useExpenseStats(expenses);

  return (
    <div className="space-y-6">
      {expenses.length > 0 && (
        <div className="flex justify-end">
          <button
            onClick={onExport}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:from-blue-700 hover:to-indigo-700 transition-all"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export Data
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Spending"
          value={formatCurrency(stats.total)}
          subtitle={`${stats.expenseCount} expenses`}
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="blue"
        />
        <StatCard
          title="This Month"
          value={formatCurrency(stats.monthlyTotal)}
          subtitle={
            stats.lastMonthTotal > 0
              ? `${stats.monthlyChange >= 0 ? "+" : ""}${stats.monthlyChange.toFixed(0)}% vs last month`
              : "No data last month"
          }
          trend={stats.lastMonthTotal > 0 ? (stats.monthlyChange >= 0 ? "up" : "down") : undefined}
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
          color="emerald"
        />
        <StatCard
          title="Average Expense"
          value={formatCurrency(stats.avgExpense)}
          subtitle="per transaction"
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          color="violet"
        />
        <StatCard
          title="Top Category"
          value={
            stats.topCategory
              ? `${CATEGORY_ICONS[stats.topCategory[0]]} ${stats.topCategory[0]}`
              : "—"
          }
          subtitle={
            stats.topCategory ? formatCurrency(stats.topCategory[1]) : "No expenses yet"
          }
          icon={
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          }
          color="amber"
        />
      </div>

      {expenses.length > 0 && <SpendingChart stats={stats} />}

      {expenses.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">
            Spending by Category
          </h3>
          <div className="space-y-3">
            {Object.entries(stats.categoryTotals)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amount]) => {
                const pct = stats.total > 0 ? (amount / stats.total) * 100 : 0;
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-lg w-8 text-center">
                      {CATEGORY_ICONS[cat as Category]}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="text-sm font-medium text-gray-700">
                          {cat}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {formatCurrency(amount)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: CATEGORY_COLORS[cat as Category],
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
  trend,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  trend?: "up" | "down";
}) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {title}
        </span>
        <span className={`rounded-lg p-2 ${colorClasses[color]}`}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-500">
        {trend && (
          <span
            className={`inline-flex items-center mr-1 ${
              trend === "up" ? "text-red-500" : "text-green-500"
            }`}
          >
            {trend === "up" ? "↑" : "↓"}
          </span>
        )}
        {subtitle}
      </p>
    </div>
  );
}
