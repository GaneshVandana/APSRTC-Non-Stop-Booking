"use client";

import React, { useState, useRef, useEffect } from "react";
import { useDateFilter, PresetDateRange } from "@/context/DateFilterContext";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import TodayRoundedIcon from "@mui/icons-material/TodayRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import DateRangeRoundedIcon from "@mui/icons-material/DateRangeRounded";
import EventRepeatRoundedIcon from "@mui/icons-material/EventRepeatRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CalendarViewMonthRoundedIcon from "@mui/icons-material/CalendarViewMonthRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import EditCalendarRoundedIcon from "@mui/icons-material/EditCalendarRounded";

interface PresetOption {
  id: PresetDateRange;
  label: string;
  description: string;
  icon: React.ElementType;
}

const PRESET_OPTIONS: PresetOption[] = [
  {
    id: "today",
    label: "Today",
    description: "Live operations & real-time metrics",
    icon: TodayRoundedIcon,
  },
  {
    id: "yesterday",
    label: "Yesterday",
    description: "Previous day completed operations",
    icon: HistoryRoundedIcon,
  },
  {
    id: "this_week",
    label: "This Week",
    description: "Current calendar week (Mon - Today)",
    icon: DateRangeRoundedIcon,
  },
  {
    id: "last_week",
    label: "Last Week",
    description: "Previous 7-day scheduled cycle",
    icon: EventRepeatRoundedIcon,
  },
  {
    id: "this_month",
    label: "This Month",
    description: "Month-to-date comprehensive metrics",
    icon: CalendarMonthRoundedIcon,
  },
  {
    id: "last_month",
    label: "Last Month",
    description: "Previous closed monthly cycle",
    icon: CalendarViewMonthRoundedIcon,
  },
];

export default function DateFilterDropdown() {
  const { dateRange, setDateRange, dateRangeLabel } = useDateFilter();
  const [isOpen, setIsOpen] = useState(false);
  const [customDate, setCustomDate] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectPreset = (rangeId: PresetDateRange) => {
    setDateRange(rangeId);
    setIsOpen(false);
  };

  const handleApplyCustomDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (customDate) {
      setDateRange(customDate);
      setIsOpen(false);
    }
  };

  const isCustom = !PRESET_OPTIONS.some((opt) => opt.id === dateRange);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Dropdown Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="flex items-center gap-2.5 bg-white dark:bg-card border border-border-subtle hover:border-accent-primary/60 rounded-2xl px-3.5 py-2 shadow-xs transition-all cursor-pointer group"
      >
        <div className="w-6 h-6 rounded-lg bg-accent-soft text-accent-primary flex items-center justify-center shrink-0 border border-accent-border">
          <CalendarTodayRoundedIcon sx={{ fontSize: 14 }} />
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
          <span className="hidden sm:inline text-text-secondary font-medium">Period:</span>
          <span className="text-accent-primary font-bold">{dateRangeLabel}</span>
        </div>

        <div className={`text-text-secondary transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
          <KeyboardArrowDownRoundedIcon sx={{ fontSize: 18 }} />
        </div>
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-80 rounded-2xl bg-white dark:bg-card border border-border-subtle shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md">
          {/* Header */}
          <div className="px-3 py-2 border-b border-border-subtle mb-1 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-text-secondary">
              <EventRoundedIcon sx={{ fontSize: 15 }} className="text-accent-primary" />
              <span>Select Date Filter</span>
            </div>
            <span className="text-[10px] text-text-secondary font-semibold bg-bg-surface px-2 py-0.5 rounded-full border border-border-subtle">
              Live Filter
            </span>
          </div>

          {/* Presets List */}
          <div className="flex flex-col gap-0.5 py-1">
            {PRESET_OPTIONS.map((option) => {
              const IconComp = option.icon;
              const isSelected = dateRange === option.id;

              return (
                <button
                  key={option.id}
                  onClick={() => handleSelectPreset(option.id)}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
                    isSelected
                      ? "bg-accent-soft text-accent-primary font-semibold border border-accent-border shadow-xs"
                      : "hover:bg-gray-50 dark:hover:bg-card/60 text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 shadow-xs ${
                        isSelected
                          ? "bg-accent-primary text-white"
                          : "bg-bg-surface text-text-secondary border border-border-subtle"
                      }`}
                    >
                      <IconComp sx={{ fontSize: 16 }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate leading-snug">{option.label}</p>
                      <p className="text-[10px] text-text-secondary truncate leading-snug">{option.description}</p>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="text-accent-primary shrink-0 ml-2">
                      <CheckRoundedIcon sx={{ fontSize: 16 }} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Date Picker Section */}
          <div className="mt-1.5 pt-2 border-t border-border-subtle px-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-text-secondary px-2 mb-2">
              <EditCalendarRoundedIcon sx={{ fontSize: 14 }} className="text-accent-primary" />
              <span>Or Choose Specific Date</span>
            </div>

            <form onSubmit={handleApplyCustomDate} className="flex gap-2 items-center">
              <div className="relative flex-1">
                <input
                  type="date"
                  value={customDate || (isCustom ? dateRange : "")}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-semibold rounded-xl border border-border-subtle bg-bg-surface text-text-primary focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary"
                />
              </div>
              <button
                type="submit"
                disabled={!customDate}
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-accent-primary text-white hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xs shrink-0 cursor-pointer"
              >
                Apply
              </button>
            </form>

            {isCustom && (
              <div className="mt-2 px-2 py-1 bg-accent-soft border border-accent-border rounded-lg flex items-center justify-between text-[11px] text-accent-primary font-semibold">
                <span>Active Date: <strong>{dateRangeLabel}</strong></span>
                <button
                  onClick={() => handleSelectPreset("today")}
                  className="text-[10px] underline hover:text-accent-hover cursor-pointer"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
