"use client";

import { useState, useEffect, useCallback } from "react";

export interface ExportRecord {
  id: string;
  type: string;
  destination: string;
  recordCount: number;
  totalAmount: number;
  timestamp: string;
  status: "completed" | "pending" | "failed";
  filename?: string;
  shareLink?: string;
}

export interface ScheduledExport {
  id: string;
  template: string;
  frequency: "daily" | "weekly" | "monthly";
  destination: string;
  nextRun: string;
  enabled: boolean;
}

const HISTORY_KEY = "export-history";
const SCHEDULE_KEY = "export-schedules";

export function useExportHistory() {
  const [history, setHistory] = useState<ExportRecord[]>([]);
  const [schedules, setSchedules] = useState<ScheduledExport[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const h = localStorage.getItem(HISTORY_KEY);
      const s = localStorage.getItem(SCHEDULE_KEY);
      if (h) setHistory(JSON.parse(h));
      if (s) setSchedules(JSON.parse(s));
    } catch { /* empty */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedules));
  }, [schedules, loaded]);

  const addRecord = useCallback((record: Omit<ExportRecord, "id" | "timestamp">) => {
    const entry: ExportRecord = {
      ...record,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 50));
    return entry;
  }, []);

  const addSchedule = useCallback((schedule: Omit<ScheduledExport, "id">) => {
    setSchedules((prev) => [...prev, { ...schedule, id: crypto.randomUUID() }]);
  }, []);

  const toggleSchedule = useCallback((id: string) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  }, []);

  const removeSchedule = useCallback((id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  return { history, schedules, loaded, addRecord, addSchedule, toggleSchedule, removeSchedule, clearHistory };
}
