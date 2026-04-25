"use client";

import { useState } from "react";
import { Expense, CATEGORIES, Category } from "@/types/expense";
import { formatCurrency } from "@/lib/format";
import { downloadCSV, downloadJSON, generateShareToken } from "@/lib/exporters";
import {
  useExportHistory,
  ExportRecord,
  ScheduledExport,
} from "@/hooks/useExportHistory";

interface Props {
  expenses: Expense[];
}

type Section = "destinations" | "templates" | "schedule" | "history";

const DESTINATIONS = [
  { id: "download", name: "Download", icon: "💾", desc: "Save to your device", color: "bg-blue-500", connected: true },
  { id: "email", name: "Email", icon: "📧", desc: "Send as attachment", color: "bg-red-500", connected: true },
  { id: "sheets", name: "Google Sheets", icon: "📊", desc: "Sync to spreadsheet", color: "bg-green-500", connected: false },
  { id: "dropbox", name: "Dropbox", icon: "📦", desc: "Cloud backup", color: "bg-blue-600", connected: false },
  { id: "onedrive", name: "OneDrive", icon: "☁️", desc: "Microsoft cloud", color: "bg-sky-500", connected: false },
  { id: "notion", name: "Notion", icon: "📝", desc: "Export to database", color: "bg-gray-800", connected: false },
] as const;

const TEMPLATES = [
  { id: "full", name: "Full Export", desc: "All expenses, all fields", icon: "📋", categories: CATEGORIES },
  { id: "tax", name: "Tax Report", desc: "Formatted for tax filing", icon: "🧾", categories: ["Bills", "Transportation"] as Category[] },
  { id: "monthly", name: "Monthly Summary", desc: "Current month overview", icon: "📅", categories: CATEGORIES },
  { id: "category", name: "Category Analysis", desc: "Breakdown by category", icon: "📊", categories: CATEGORIES },
  { id: "budget", name: "Budget Review", desc: "vs. spending targets", icon: "🎯", categories: CATEGORIES },
] as const;

export default function CloudExportHub({ expenses }: Props) {
  const [section, setSection] = useState<Section>("destinations");
  const { history, schedules, addRecord, addSchedule, toggleSchedule, removeSchedule, clearHistory } =
    useExportHistory();

  return (
    <div className="space-y-6">
      {/* Section tabs */}
      <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
        {([
          { key: "destinations", label: "Send & Share", icon: "🚀" },
          { key: "templates", label: "Templates", icon: "📋" },
          { key: "schedule", label: "Automate", icon: "⏰" },
          { key: "history", label: "History", icon: "📜" },
        ] as const).map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setSection(key)}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all ${
              section === key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <span>{icon}</span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {section === "destinations" && (
        <DestinationsPanel expenses={expenses} onExport={addRecord} />
      )}
      {section === "templates" && (
        <TemplatesPanel expenses={expenses} onExport={addRecord} />
      )}
      {section === "schedule" && (
        <SchedulePanel
          schedules={schedules}
          onAdd={addSchedule}
          onToggle={toggleSchedule}
          onRemove={removeSchedule}
        />
      )}
      {section === "history" && (
        <HistoryPanel history={history} onClear={clearHistory} />
      )}
    </div>
  );
}

/* ── Destinations Panel ── */
function DestinationsPanel({
  expenses,
  onExport,
}: {
  expenses: Expense[];
  onExport: (r: Omit<ExportRecord, "id" | "timestamp">) => ExportRecord;
}) {
  const [sending, setSending] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [emailTo, setEmailTo] = useState("");
  const [showEmail, setShowEmail] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [format, setFormat] = useState<"csv" | "json">("csv");

  async function handleSend(destId: string, destName: string) {
    if (destId === "email") {
      setShowEmail(true);
      return;
    }
    setSending(destId);
    await new Promise((r) => setTimeout(r, 1200));

    if (destId === "download") {
      if (format === "csv") downloadCSV(expenses, `expenses_${Date.now()}`);
      else downloadJSON(expenses, `expenses_${Date.now()}`);
    }

    const total = expenses.reduce((s, e) => s + e.amount, 0);
    onExport({
      type: format.toUpperCase(),
      destination: destName,
      recordCount: expenses.length,
      totalAmount: total,
      status: "completed",
    });
    setSending(null);
  }

  async function handleEmailSend() {
    setSending("email");
    await new Promise((r) => setTimeout(r, 1500));
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    onExport({
      type: format.toUpperCase(),
      destination: `Email: ${emailTo}`,
      recordCount: expenses.length,
      totalAmount: total,
      status: "completed",
    });
    setSending(null);
    setShowEmail(false);
    setEmailTo("");
  }

  function handleShare() {
    const token = generateShareToken();
    const link = `https://app.expensetracker.io/shared/${token}`;
    setShareLink(link);
    navigator.clipboard?.writeText(link);
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    onExport({
      type: "Share Link",
      destination: "Shared Link",
      recordCount: expenses.length,
      totalAmount: total,
      status: "completed",
      shareLink: link,
    });
  }

  async function handleConnect(destId: string) {
    setConnectingId(destId);
    await new Promise((r) => setTimeout(r, 2000));
    setConnectingId(null);
  }

  return (
    <div className="space-y-4">
      {/* Format toggle */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-gray-500">Format:</span>
        <div className="flex rounded-lg border border-gray-200">
          {(["csv", "json"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFormat(f)}
              className={`px-4 py-1.5 text-xs font-semibold uppercase transition-colors ${
                format === f
                  ? "bg-gray-900 text-white"
                  : "text-gray-500 hover:text-gray-700"
              } ${f === "csv" ? "rounded-l-lg" : "rounded-r-lg"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Destination grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DESTINATIONS.map((dest) => (
          <button
            key={dest.id}
            onClick={() =>
              dest.connected
                ? handleSend(dest.id, dest.name)
                : handleConnect(dest.id)
            }
            disabled={sending === dest.id || connectingId === dest.id || expenses.length === 0}
            className="group relative flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left hover:border-gray-300 hover:shadow-md transition-all disabled:opacity-60"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${dest.color} text-xl shadow-sm`}>
              {dest.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-gray-900">
                  {dest.name}
                </span>
                {dest.connected ? (
                  <span className="flex h-2 w-2 rounded-full bg-green-400" />
                ) : (
                  <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                    Connect
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-500">{dest.desc}</span>
            </div>
            {(sending === dest.id || connectingId === dest.id) && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/80 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-600 border-t-transparent" />
                  {connectingId === dest.id ? "Connecting..." : "Sending..."}
                </div>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Share link */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔗</span>
            <span className="text-sm font-semibold text-gray-900">
              Share Link
            </span>
          </div>
          <button
            onClick={handleShare}
            disabled={expenses.length === 0}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            Generate Link
          </button>
        </div>
        {shareLink && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 border border-indigo-200 p-3">
            <code className="flex-1 text-xs text-indigo-800 truncate">
              {shareLink}
            </code>
            <span className="shrink-0 text-xs font-medium text-indigo-600">
              Copied!
            </span>
          </div>
        )}
      </div>

      {/* Email drawer */}
      {showEmail && (
        <div className="rounded-xl border-2 border-blue-200 bg-blue-50/50 p-4 space-y-3">
          <h4 className="text-sm font-semibold text-gray-900">
            📧 Send via Email
          </h4>
          <input
            type="email"
            placeholder="recipient@example.com"
            value={emailTo}
            onChange={(e) => setEmailTo(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <button
              onClick={handleEmailSend}
              disabled={!emailTo.includes("@") || sending === "email"}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {sending === "email" ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Sending...
                </>
              ) : (
                "Send"
              )}
            </button>
            <button
              onClick={() => setShowEmail(false)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Templates Panel ── */
function TemplatesPanel({
  expenses,
  onExport,
}: {
  expenses: Expense[];
  onExport: (r: Omit<ExportRecord, "id" | "timestamp">) => ExportRecord;
}) {
  const [running, setRunning] = useState<string | null>(null);

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  async function runTemplate(templateId: string, templateName: string) {
    setRunning(templateId);
    await new Promise((r) => setTimeout(r, 1000));

    let filtered = expenses;
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (templateId === "monthly") {
      filtered = expenses.filter((e) => e.date.startsWith(currentMonth));
    } else if (templateId === "tax") {
      filtered = expenses.filter((e) =>
        (tpl?.categories ?? []).includes(e.category)
      );
    }

    if (filtered.length > 0) {
      downloadCSV(filtered, `${templateId}_${Date.now()}`);
    }

    const total = filtered.reduce((s, e) => s + e.amount, 0);
    onExport({
      type: `Template: ${templateName}`,
      destination: "Download",
      recordCount: filtered.length,
      totalAmount: total,
      status: filtered.length > 0 ? "completed" : "failed",
    });
    setRunning(null);
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">
        Pre-configured export formats for common use cases.
      </p>
      {TEMPLATES.map((tpl) => {
        const relevantCount =
          tpl.id === "monthly"
            ? expenses.filter((e) => e.date.startsWith(currentMonth)).length
            : tpl.id === "tax"
            ? expenses.filter((e) =>
                (tpl.categories as readonly Category[]).includes(e.category)
              ).length
            : expenses.length;

        return (
          <div
            key={tpl.id}
            className="group relative flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 hover:border-gray-300 hover:shadow-sm transition-all"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-2xl">
              {tpl.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">{tpl.name}</p>
              <p className="text-xs text-gray-500">{tpl.desc}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {relevantCount} record{relevantCount !== 1 ? "s" : ""} available
              </p>
            </div>
            <button
              onClick={() => runTemplate(tpl.id, tpl.name)}
              disabled={running === tpl.id || relevantCount === 0}
              className="shrink-0 rounded-lg bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-40 transition-colors"
            >
              {running === tpl.id ? (
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Running
                </div>
              ) : (
                "Run"
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ── Schedule Panel ── */
function SchedulePanel({
  schedules,
  onAdd,
  onToggle,
  onRemove,
}: {
  schedules: ScheduledExport[];
  onAdd: (s: Omit<ScheduledExport, "id">) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [template, setTemplate] = useState("full");
  const [frequency, setFrequency] = useState<ScheduledExport["frequency"]>("weekly");
  const [destination, setDestination] = useState("email");

  function handleAdd() {
    const nextMap = { daily: 1, weekly: 7, monthly: 30 };
    const next = new Date();
    next.setDate(next.getDate() + nextMap[frequency]);

    onAdd({
      template: TEMPLATES.find((t) => t.id === template)?.name ?? template,
      frequency,
      destination: DESTINATIONS.find((d) => d.id === destination)?.name ?? destination,
      nextRun: next.toISOString().split("T")[0],
      enabled: true,
    });
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Automate recurring exports to your destinations.
        </p>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Schedule
        </button>
      </div>

      {showForm && (
        <div className="rounded-xl border-2 border-blue-200 bg-blue-50/50 p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Template
              </label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                {TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.icon} {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as ScheduledExport["frequency"])}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Destination
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.icon} {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create Schedule
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {schedules.length === 0 && !showForm ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">
          <span className="text-3xl">⏰</span>
          <p className="mt-2 text-sm text-gray-500">No scheduled exports yet</p>
          <p className="text-xs text-gray-400">
            Create one to automate your reporting
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {schedules.map((s) => (
            <div
              key={s.id}
              className={`flex items-center gap-4 rounded-xl border bg-white p-4 transition-all ${
                s.enabled ? "border-gray-200" : "border-gray-100 opacity-60"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {s.template}
                  </p>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      s.enabled
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {s.enabled ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {s.frequency} to {s.destination} · Next: {s.nextRun}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onToggle(s.id)}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    s.enabled ? "bg-green-500" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      s.enabled ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>
                <button
                  onClick={() => onRemove(s.id)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── History Panel ── */
function HistoryPanel({
  history,
  onClear,
}: {
  history: ExportRecord[];
  onClear: () => void;
}) {
  if (history.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">
        <span className="text-3xl">📜</span>
        <p className="mt-2 text-sm text-gray-500">No export history yet</p>
        <p className="text-xs text-gray-400">
          Your exports will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          onClick={onClear}
          className="text-xs font-medium text-red-500 hover:text-red-700"
        >
          Clear History
        </button>
      </div>
      {history.map((record) => (
        <div
          key={record.id}
          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4"
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm ${
              record.status === "completed"
                ? "bg-green-50 text-green-600"
                : record.status === "pending"
                ? "bg-amber-50 text-amber-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {record.status === "completed"
              ? "✓"
              : record.status === "pending"
              ? "⏳"
              : "✗"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-gray-900">{record.type}</p>
              <span className="text-[10px] text-gray-400">→</span>
              <p className="text-sm text-gray-600">{record.destination}</p>
            </div>
            <p className="text-xs text-gray-400">
              {record.recordCount} records · {formatCurrency(record.totalAmount)} ·{" "}
              {new Date(record.timestamp).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>
          <span
            className={`shrink-0 text-[10px] font-semibold px-2 py-1 rounded-full ${
              record.status === "completed"
                ? "bg-green-50 text-green-700"
                : record.status === "pending"
                ? "bg-amber-50 text-amber-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {record.status}
          </span>
        </div>
      ))}
    </div>
  );
}
