import React from "react";
import Modal from "./Modal";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  variant?: "danger" | "warning" | "info" | "success";
}

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = true,
  variant,
}: ConfirmModalProps) {
  const resolvedVariant = variant || (isDestructive ? "danger" : "info");

  let iconBg = "bg-red-50 text-red-500 dark:bg-red-900/30 dark:text-red-400";
  let btnClass = "bg-danger hover:bg-red-600 shadow-red-200 dark:shadow-none";
  let IconComponent = WarningRoundedIcon;

  if (resolvedVariant === "warning") {
    iconBg = "bg-amber-50 text-amber-500 dark:bg-amber-900/30 dark:text-amber-400";
    btnClass = "bg-amber-500 hover:bg-amber-600 shadow-amber-200 dark:shadow-none";
    IconComponent = WarningAmberRoundedIcon;
  } else if (resolvedVariant === "info") {
    iconBg = "bg-indigo-50 text-indigo-500 dark:bg-indigo-900/30 dark:text-indigo-400";
    btnClass = "bg-accent-primary hover:bg-accent-hover shadow-indigo-200 dark:shadow-none";
    IconComponent = HelpOutlineRoundedIcon;
  } else if (resolvedVariant === "success") {
    iconBg = "bg-emerald-50 text-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-400";
    btnClass = "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200 dark:shadow-none";
    IconComponent = CheckCircleOutlineRoundedIcon;
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="flex flex-col items-center text-center">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${iconBg} shadow-inner`}>
          <IconComponent sx={{ fontSize: 30 }} />
        </div>
        <h3 className="text-base font-bold text-text-primary mb-1.5">{title}</h3>
        <p className="text-text-secondary text-sm mb-6 px-2 leading-relaxed break-words">{message}</p>
        <div className="flex gap-3 w-full">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-border-subtle font-semibold text-text-secondary hover:bg-gray-50 dark:hover:bg-bg-secondary transition-colors cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-white transition-all shadow-md cursor-pointer ${btnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
