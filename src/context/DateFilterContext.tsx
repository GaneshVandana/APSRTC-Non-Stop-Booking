"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type PresetDateRange = "today" | "yesterday" | "this_week" | "last_week" | "this_month" | "last_month";
export type DateRangeType = PresetDateRange | (string & {});

export const DATE_RANGE_LABELS: Record<PresetDateRange, string> = {
  today: "Today",
  yesterday: "Yesterday",
  this_week: "This Week",
  last_week: "Last Week",
  this_month: "This Month",
  last_month: "Last Month",
};

export function formatDateLabel(range: string): string {
  if (range in DATE_RANGE_LABELS) {
    return DATE_RANGE_LABELS[range as PresetDateRange];
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(range)) {
    try {
      const [year, month, day] = range.split("-").map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return range;
    }
  }
  return range || "Today";
}

interface DateFilterContextType {
  dateRange: DateRangeType;
  setDateRange: (range: DateRangeType) => void;
  dateRangeLabel: string;
}

const DateFilterContext = createContext<DateFilterContextType>({
  dateRange: "today",
  setDateRange: () => {},
  dateRangeLabel: "Today",
});

export function DateFilterProvider({ children }: { children: React.ReactNode }) {
  const [dateRange, setDateRangeState] = useState<DateRangeType>("today");

  // Restore user's last chosen range from sessionStorage
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("admin_date_range") as DateRangeType;
      if (saved) {
        setDateRangeState(saved);
      }
    } catch (e) {}
  }, []);

  const setDateRange = (range: DateRangeType) => {
    setDateRangeState(range);
    try {
      sessionStorage.setItem("admin_date_range", range);
    } catch (e) {}
  };

  return (
    <DateFilterContext.Provider
      value={{
        dateRange,
        setDateRange,
        dateRangeLabel: formatDateLabel(dateRange),
      }}
    >
      {children}
    </DateFilterContext.Provider>
  );
}

export function useDateFilter() {
  return useContext(DateFilterContext);
}
