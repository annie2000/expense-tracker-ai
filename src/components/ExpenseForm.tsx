"use client";

import { useState, useEffect } from "react";
import { ExpenseFormData, Category, CATEGORIES, CATEGORY_ICONS } from "@/types/expense";
import { getToday } from "@/lib/format";

interface Props {
  onSubmit: (data: ExpenseFormData) => void;
  initialData?: ExpenseFormData;
  onCancel?: () => void;
}

const emptyForm: ExpenseFormData = {
  amount: "",
  category: "Food",
  description: "",
  date: getToday(),
};

export default function ExpenseForm({ onSubmit, initialData, onCancel }: Props) {
  const [form, setForm] = useState<ExpenseFormData>(initialData || emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ExpenseFormData, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialData) setForm(initialData);
  }, [initialData]);

  function validate(data: ExpenseFormData) {
    const errs: typeof errors = {};
    const amount = parseFloat(data.amount);
    if (!data.amount || isNaN(amount) || amount <= 0)
      errs.amount = "Enter a valid amount greater than 0";
    if (amount > 999999.99) errs.amount = "Amount too large";
    if (!data.description.trim()) errs.description = "Description is required";
    if (data.description.trim().length > 200)
      errs.description = "Max 200 characters";
    if (!data.date) errs.date = "Date is required";
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    setSubmitted(true);
    if (Object.keys(errs).length > 0) return;
    onSubmit(form);
    if (!initialData) {
      setForm({ ...emptyForm, date: getToday() });
      setSubmitted(false);
    }
  }

  function handleChange(field: keyof ExpenseFormData, value: string) {
    const next = { ...form, [field]: value };
    setForm(next);
    if (submitted) setErrors(validate(next));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount ($)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => handleChange("amount", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.amount ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {errors.amount && (
            <p className="mt-1 text-xs text-red-500">{errors.amount}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => handleChange("date", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.date ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {errors.date && (
            <p className="mt-1 text-xs text-red-500">{errors.date}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleChange("category", cat)}
              className={`flex flex-col items-center gap-1 rounded-lg border-2 px-2 py-2.5 text-xs font-medium transition-all ${
                form.category === cat
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 hover:border-gray-300 text-gray-600"
              }`}
            >
              <span className="text-lg">{CATEGORY_ICONS[cat as Category]}</span>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <input
          type="text"
          placeholder="What was this expense for?"
          value={form.description}
          onChange={(e) => handleChange("description", e.target.value)}
          className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.description ? "border-red-400 bg-red-50" : "border-gray-300"
          }`}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-500">{errors.description}</p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
        >
          {initialData ? "Update Expense" : "Add Expense"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
