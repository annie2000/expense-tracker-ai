import { Expense } from "@/types/expense";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function buildCSV(expenses: Expense[]): string {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function downloadCSV(expenses: Expense[], filename: string) {
  triggerDownload(
    new Blob([buildCSV(expenses)], { type: "text/csv;charset=utf-8;" }),
    `${filename}.csv`
  );
}

export function downloadJSON(expenses: Expense[], filename: string) {
  const data = expenses.map((e) => ({
    date: e.date,
    category: e.category,
    description: e.description,
    amount: e.amount,
  }));
  triggerDownload(
    new Blob(
      [JSON.stringify({ expenses: data, exportedAt: new Date().toISOString(), count: data.length }, null, 2)],
      { type: "application/json" }
    ),
    `${filename}.json`
  );
}

export function generateShareToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 12; i++) result += chars[Math.floor(Math.random() * chars.length)];
  return result;
}
