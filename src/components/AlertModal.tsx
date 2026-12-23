import React from "react";
import Modal from "./Modal";
import ErrorRoundedIcon from "@mui/icons-material/ErrorRounded";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import InfoRoundedIcon from "@mui/icons-material/InfoRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

export interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonText?: string;
  type?: "error" | "warning" | "info" | "success";
}

export default function AlertModal({
  isOpen,
  onClose,
  title,
  message,
  buttonText = "Got it",
  type = "error",
}: AlertModalProps) {
  let iconBg = "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400";
  let btnClass = "bg-rose-600 hover:bg-rose-700 shadow-rose-200";
  let IconComponent = ErrorRoundedIcon;

  if (type === "warning") {
    iconBg = "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400";
    btnClass = "bg-amber-600 hover:bg-amber-700 shadow-amber-200";
    IconComponent = WarningRoundedIcon;
  } else if (type === "info") {
    iconBg = "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400";
    btnClass = "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200";
    IconComponent = InfoRoundedIcon;
  } else if (type === "success") {
    iconBg = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400";
    btnClass = "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200";
    IconComponent = CheckCircleRoundedIcon;
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="flex flex-col items-center text-center">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${iconBg} shadow-inner`}>
          <IconComponent sx={{ fontSize: 32 }} />
        </div>

        <h3 className="text-base font-bold text-text-primary mb-1.5">{title}</h3>
        <p className="text-text-secondary text-sm mb-6 px-2 leading-relaxed break-words whitespace-pre-line">
          {message}
        </p>

        <button
          onClick={onClose}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold text-white shadow-md transition-all cursor-pointer ${btnClass}`}
        >
          {buttonText}
        </button>
      </div>
    </Modal>
  );
}
