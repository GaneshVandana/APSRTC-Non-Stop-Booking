"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ErrorRoundedIcon from "@mui/icons-material/ErrorRounded";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
}

interface ToastContextType {
  showToast: (type: ToastType, message: string, title?: string, duration?: number) => void;
  toast: {
    success: (message: string, title?: string, duration?: number) => void;
    error: (message: string, title?: string, duration?: number) => void;
    warning: (message: string, title?: string, duration?: number) => void;
    info: (message: string, title?: string, duration?: number) => void;
  };
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, message: string, title?: string, duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newToast: ToastItem = { id, type, message, title };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  const toast = {
    success: (message: string, title?: string, duration?: number) =>
      showToast("success", message, title, duration),
    error: (message: string, title?: string, duration?: number) =>
      showToast("error", message, title, duration),
    warning: (message: string, title?: string, duration?: number) =>
      showToast("warning", message, title, duration),
    info: (message: string, title?: string, duration?: number) =>
      showToast("info", message, title, duration),
  };

  return (
    <ToastContext.Provider value={{ showToast, toast, dismissToast }}>
      {children}

      {/* Floating Toast Notification Stack */}
      <div
        className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-3 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((t) => {
          let borderAccent = "border-l-4 border-l-emerald-500";
          let iconBg = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20";
          let IconComponent = CheckCircleRoundedIcon;
          let defaultTitle = "Success";

          if (t.type === "error") {
            borderAccent = "border-l-4 border-l-rose-500";
            iconBg = "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20";
            IconComponent = ErrorRoundedIcon;
            defaultTitle = "Error";
          } else if (t.type === "warning") {
            borderAccent = "border-l-4 border-l-amber-500";
            iconBg = "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20";
            IconComponent = WarningRoundedIcon;
            defaultTitle = "Warning";
          } else if (t.type === "info") {
            borderAccent = "border-l-4 border-l-accent-primary";
            iconBg = "bg-accent-soft text-accent-primary border border-accent-border";
            IconComponent = InfoRoundedIcon;
            defaultTitle = "Notice";
          }

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-2xl border border-border-subtle ${borderAccent} transition-all duration-300 animate-in slide-in-from-top-3 fade-in`}
              style={{
                backgroundColor: "var(--color-bg-card)",
                color: "var(--color-text-primary)",
              }}
              role="alert"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                <IconComponent sx={{ fontSize: 20 }} />
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <h4 className="text-xs font-bold text-text-primary tracking-tight">
                  {t.title || defaultTitle}
                </h4>
                <p className="text-xs text-text-secondary mt-0.5 leading-relaxed break-words">
                  {t.message}
                </p>
              </div>

              <button
                onClick={() => dismissToast(t.id)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-surface-hover transition-colors shrink-0 -mr-1 -mt-1 cursor-pointer"
                aria-label="Close notification"
              >
                <CloseRoundedIcon sx={{ fontSize: 16 }} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
