"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Expense, Category, CATEGORIES, CATEGORY_ICONS } from "@/types/expense";
import { formatCurrency, formatDate, getToday } from "@/lib/format";
import { ExportFormat, runExport } from "@/lib/exporters";

interface Props {
  expenses: Expense[];
  onClose: () => void;
}

const FORMAT_META: Record<ExportFormat, { label: string; desc: string; icon: string }> = {
  csv: { label: "CSV", desc: "Spreadsheet compatible", icon: "📊" },
  json: { label: "JSON", desc: "Developer friendly", icon: "🔧" },
  pdf: { label: "PDF", desc: "Print-ready report", icon: "📄" },
};

export default function ExportModal({ expenses, onClose }: Props) {
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [selectedCategories, setSelectedCategories] = useState<Set<Category>>(
    new Set(CATEGORIES)
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState(getToday());
  const [filename, setFilename] = useState(
    `expenses_${new Date().toISOString().split("T")[0]}`
  );
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (!selectedCategories.has(e.category)) return false;
      if (dateFrom && e.date < dateFrom) return false;
      if (dateTo && e.date > dateTo) return false;
      return true;
    });
  }, [expenses, selectedCategories, dateFrom, dateTo]);

  const filteredTotal = useMemo(
    () => filtered.reduce((s, e) => s + e.amount, 0),
    [filtered]
  );

  const toggleCategory = useCallback((cat: Category) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelectedCategories((prev) =>
      prev.size === CATEGORIES.length ? new Set() : new Set(CATEGORIES)
    );
  }, []);

  async function handleExport() {
    if (filtered.length === 0) return;
    setExporting(true);
    await new Promise((r) => setTimeout(r, 600));
    runExport(format, filtered, filename);
    setExporting(false);
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 rounded-t-2xl">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Export Expenses</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Configure and download your expense data
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Format Selection */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Format</h3>
            <div className="grid grid-cols-3 gap-3">
              {(Object.entries(FORMAT_META) as [ExportFormat, typeof FORMAT_META["csv"]][]).map(
                ([key, meta]) => (
                  <button
                    key={key}
                    onClick={() => setFormat(key)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 transition-all ${
                      format === key
                        ? "border-blue-500 bg-blue-50 shadow-sm"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-2xl">{meta.icon}</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {meta.label}
                    </span>
                    <span className="text-[11px] text-gray-500">{meta.desc}</span>
                  </button>
                )
              )}
            </div>
          </section>

          {/* Filters */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Date Range
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Categories</h3>
              <button
                onClick={toggleAll}
                className="text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                {selectedCategories.size === CATEGORIES.length
                  ? "Deselect All"
                  : "Select All"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    selectedCategories.has(cat)
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-400 line-through"
                  }`}
                >
                  {CATEGORY_ICONS[cat]} {cat}
                </button>
              ))}
            </div>
          </section>

          {/* Filename */}
          <section>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Filename
            </h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-400">.{format}</span>
            </div>
          </section>

          {/* Summary */}
          <section className="rounded-xl bg-gray-50 border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {filtered.length} expense{filtered.length !== 1 ? "s" : ""} selected
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Total: {formatCurrency(filteredTotal)}
                </p>
              </div>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="text-xs font-medium text-blue-600 hover:text-blue-800"
              >
                {showPreview ? "Hide Preview" : "Show Preview"}
              </button>
            </div>

            {showPreview && (
              <div className="mt-4 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white">
                {filtered.length === 0 ? (
                  <p className="p-4 text-center text-sm text-gray-400">
                    No records match your filters
                  </p>
                ) : (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-3 py-2 text-left font-medium text-gray-500">
                          Date
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-gray-500">
                          Category
                        </th>
                        <th className="px-3 py-2 text-left font-medium text-gray-500">
                          Description
                        </th>
                        <th className="px-3 py-2 text-right font-medium text-gray-500">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.slice(0, 50).map((e) => (
                        <tr
                          key={e.id}
                          className="border-b border-gray-100 last:border-0"
                        >
                          <td className="px-3 py-2 text-gray-600">
                            {formatDate(e.date)}
                          </td>
                          <td className="px-3 py-2 text-gray-600">
                            {CATEGORY_ICONS[e.category]} {e.category}
                          </td>
                          <td className="px-3 py-2 text-gray-900 truncate max-w-[150px]">
                            {e.description}
                          </td>
                          <td className="px-3 py-2 text-right font-medium text-gray-900">
                            {formatCurrency(e.amount)}
                          </td>
                        </tr>
                      ))}
                      {filtered.length > 50 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-3 py-2 text-center text-gray-400"
                          >
                            ...and {filtered.length - 50} more
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-gray-200 bg-white px-6 py-4 rounded-b-2xl">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={filtered.length === 0 || exporting || !filename}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {exporting ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Exporting...
              </>
            ) : done ? (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Exported!
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export {FORMAT_META[format].label}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
