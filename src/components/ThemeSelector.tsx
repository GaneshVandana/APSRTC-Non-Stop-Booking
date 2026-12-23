"use client";

import React, { useState, useRef, useEffect } from "react";
import { useTheme, THEME_OPTIONS, DashboardTheme, ThemeOption } from "@/context/ThemeContext";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import PaletteRoundedIcon from "@mui/icons-material/PaletteRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";

export default function ThemeSelector() {
  const { theme, setTheme, currentOption } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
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

  const darkVibrantThemes = THEME_OPTIONS.filter((t) => t.isDark);
  const lightThemes = THEME_OPTIONS.filter((t) => !t.isDark);

  const handleSelect = (themeId: DashboardTheme) => {
    setTheme(themeId);
    setIsOpen(false);
  };

  const renderThemeOption = (option: ThemeOption) => {
    const isSelected = theme === option.id;
    return (
      <button
        key={option.id}
        onClick={() => handleSelect(option.id)}
        className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
          isSelected
            ? "bg-accent-soft text-accent-primary font-semibold border border-accent-border shadow-xs"
            : "hover:bg-gray-50 dark:hover:bg-card/60 text-text-primary"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Dual-tone color preview dot */}
          <div
            className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center shadow-xs border border-white/20"
            style={{
              background: option.secondaryDotColor
                ? `linear-gradient(135deg, ${option.dotColor} 50%, ${option.secondaryDotColor} 50%)`
                : option.dotColor,
            }}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold truncate leading-snug">{option.name}</p>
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
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Dropdown Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="flex items-center gap-2.5 bg-white dark:bg-card border border-border-subtle hover:border-accent-primary/60 rounded-2xl px-3.5 py-2 shadow-xs transition-all cursor-pointer group"
      >
        {/* Swatch indicator */}
        <div
          className="w-4 h-4 rounded-full shadow-xs border border-white/30 shrink-0 transition-transform group-hover:scale-110"
          style={{
            background: currentOption.secondaryDotColor
              ? `linear-gradient(135deg, ${currentOption.dotColor} 50%, ${currentOption.secondaryDotColor} 50%)`
              : currentOption.dotColor,
          }}
        />

        {/* Theme label */}
        <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
          <span className="hidden sm:inline text-text-secondary font-medium">Theme:</span>
          <span>{currentOption.name}</span>
        </div>

        {/* Chevron icon */}
        <div className={`text-text-secondary transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
          <KeyboardArrowDownRoundedIcon sx={{ fontSize: 18 }} />
        </div>
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-card border border-border-subtle shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md">
          <div className="px-3 py-1.5 border-b border-border-subtle mb-1 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-text-secondary">
              <PaletteRoundedIcon sx={{ fontSize: 14 }} className="text-accent-primary" />
              <span>Color Themes</span>
            </div>
            <span className="text-[10px] text-text-secondary">All Palettes</span>
          </div>

          <div className="max-h-[380px] overflow-y-auto flex flex-col gap-1 pr-0.5 [scrollbar-width:thin]">
            {/* Dark Themes Section */}
            <div className="px-2 pt-1.5 pb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-text-secondary">
              <DarkModeRoundedIcon sx={{ fontSize: 13 }} className="text-purple-400" />
              <span>Dark Themes</span>
            </div>
            <div className="flex flex-col gap-0.5 mb-1.5">
              {darkVibrantThemes.map(renderThemeOption)}
            </div>

            {/* Light Themes Section */}
            <div className="px-2 pt-2 pb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-text-secondary border-t border-border-subtle">
              <LightModeRoundedIcon sx={{ fontSize: 13 }} className="text-amber-500" />
              <span>Light Themes</span>
            </div>
            <div className="flex flex-col gap-0.5">
              {lightThemes.map(renderThemeOption)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
