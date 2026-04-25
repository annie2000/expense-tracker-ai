import { Expense } from "@/types/expense";

export type ExportFormat = "csv" | "json" | "pdf";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportCSV(expenses: Expense[], filename: string) {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  triggerDownload(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    `${filename}.csv`
  );
}

export function exportJSON(expenses: Expense[], filename: string) {
  const data = expenses.map((e) => ({
    date: e.date,
    category: e.category,
    description: e.description,
    amount: e.amount,
  }));
  const json = JSON.stringify({ expenses: data, exportedAt: new Date().toISOString(), count: data.length }, null, 2);
  triggerDownload(
    new Blob([json], { type: "application/json;charset=utf-8;" }),
    `${filename}.json`
  );
}

export function exportPDF(expenses: Expense[], filename: string) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const catTotals: Record<string, number> = {};
  expenses.forEach((e) => {
    catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
  });

  const tableRows = expenses
    .map(
      (e) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px">${e.date}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px">${e.category}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px">${e.description}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;text-align:right">$${e.amount.toFixed(2)}</td>
        </tr>`
    )
    .join("");

  const summaryRows = Object.entries(catTotals)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([cat, amt]) =>
        `<tr><td style="padding:4px 12px;font-size:13px">${cat}</td><td style="padding:4px 12px;font-size:13px;text-align:right">$${amt.toFixed(2)}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html><head><title>${filename}</title>
    <style>
      body{font-family:system-ui,sans-serif;margin:40px;color:#1f2937}
      h1{font-size:22px;margin-bottom:4px}
      .meta{color:#6b7280;font-size:13px;margin-bottom:24px}
      table{width:100%;border-collapse:collapse}
      th{text-align:left;padding:8px 12px;border-bottom:2px solid #d1d5db;font-size:12px;text-transform:uppercase;color:#6b7280;letter-spacing:0.5px}
      th:last-child{text-align:right}
      .summary{margin-top:32px;page-break-inside:avoid}
      .total{font-size:18px;font-weight:700;margin-top:16px}
      @media print{body{margin:20px}button{display:none}}
    </style></head><body>
    <h1>Expense Report</h1>
    <p class="meta">Generated on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })} &bull; ${expenses.length} transaction${expenses.length !== 1 ? "s" : ""}</p>
    <table>
      <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table>
    <div class="summary">
      <h2 style="font-size:16px;margin-bottom:8px">Summary by Category</h2>
      <table style="width:auto"><tbody>${summaryRows}</tbody></table>
      <p class="total">Total: $${total.toFixed(2)}</p>
    </div>
    <script>window.onload=()=>{window.print()}</script>
  </body></html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

export function runExport(
  format: ExportFormat,
  expenses: Expense[],
  filename: string
) {
  switch (format) {
    case "csv":
      return exportCSV(expenses, filename);
    case "json":
      return exportJSON(expenses, filename);
    case "pdf":
      return exportPDF(expenses, filename);
  }
}
