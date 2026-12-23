"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type DashboardTheme =
  | "purple-dark"
  | "green-dark"
  | "blue-dark"
  | "orange-dark"
  | "dark"
  | "purple-light"
  | "green-light"
  | "blue-light"
  | "orange-light"
  | "light"
  | "purple"
  | "green"
  | "blue"
  | "orange";

export interface ThemeOption {
  id: DashboardTheme;
  name: string;
  category: "Dark Themes" | "Light Themes";
  dotColor: string;
  secondaryDotColor?: string;
  description: string;
  isDark: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  // --- Dark Themes ---
  {
    id: "purple-dark",
    name: "Purple (Dark)",
    category: "Dark Themes",
    dotColor: "#c084fc",
    secondaryDotColor: "#16102a",
    description: "Obsidian midnight & radiant amethyst",
    isDark: true,
  },
  {
    id: "green-dark",
    name: "Green (Dark)",
    category: "Dark Themes",
    dotColor: "#10b981",
    secondaryDotColor: "#121c17",
    description: "Obsidian charcoal & emerald mint",
    isDark: true,
  },
  {
    id: "blue-dark",
    name: "Blue (Dark)",
    category: "Dark Themes",
    dotColor: "#38bdf8",
    secondaryDotColor: "#111a2e",
    description: "Midnight ocean & electric azure",
    isDark: true,
  },
  {
    id: "orange-dark",
    name: "Orange (Dark)",
    category: "Dark Themes",
    dotColor: "#fb923c",
    secondaryDotColor: "#1a120b",
    description: "Obsidian amber & glowing tangerine",
    isDark: true,
  },
  {
    id: "dark",
    name: "Dark (Default)",
    category: "Dark Themes",
    dotColor: "#818cf8",
    secondaryDotColor: "#141e33",
    description: "Executive slate & indigo",
    isDark: true,
  },

  // --- Light Themes ---
  {
    id: "purple-light",
    name: "Purple (Light)",
    category: "Light Themes",
    dotColor: "#7c3aed",
    secondaryDotColor: "#f3e8ff",
    description: "Fresh lavender & deep violet",
    isDark: false,
  },
  {
    id: "green-light",
    name: "Green (Light)",
    category: "Light Themes",
    dotColor: "#059669",
    secondaryDotColor: "#d1fae5",
    description: "Fresh mint & deep emerald",
    isDark: false,
  },
  {
    id: "blue-light",
    name: "Blue (Light)",
    category: "Light Themes",
    dotColor: "#2563eb",
    secondaryDotColor: "#dbeafb",
    description: "Ocean sky & rich cobalt",
    isDark: false,
  },
  {
    id: "orange-light",
    name: "Orange (Light)",
    category: "Light Themes",
    dotColor: "#ea580c",
    secondaryDotColor: "#ffedd5",
    description: "Sunburst citrus & warm copper",
    isDark: false,
  },
  {
    id: "light",
    name: "Light (Default)",
    category: "Light Themes",
    dotColor: "#4f46e5",
    secondaryDotColor: "#eef2ff",
    description: "Crisp white & executive slate",
    isDark: false,
  },
];

interface ThemeContextType {
  theme: DashboardTheme;
  setTheme: (theme: DashboardTheme) => void;
  currentOption: ThemeOption;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<DashboardTheme>("light");

  useEffect(() => {
    // Read cached theme or fallback
    const raw = (localStorage.getItem("admin_dashboard_theme") ||
      localStorage.getItem("admin_color_theme") ||
      localStorage.getItem("admin_theme_mode") ||
      localStorage.getItem("admin_theme")) as string | null;

    let initial: DashboardTheme = "light";
    if (raw === "purple" || raw === "purple-dark") initial = "purple-dark";
    else if (raw === "green" || raw === "green-dark") initial = "green-dark";
    else if (raw === "blue" || raw === "blue-dark") initial = "blue-dark";
    else if (raw === "orange" || raw === "orange-dark") initial = "orange-dark";
    else if (raw === "purple-light") initial = "purple-light";
    else if (raw === "green-light") initial = "green-light";
    else if (raw === "blue-light") initial = "blue-light";
    else if (raw === "orange-light") initial = "orange-light";
    else if (raw === "dark") initial = "dark";
    else if (raw === "light") initial = "light";

    setThemeState(initial);
    applyTheme(initial);
  }, []);

  const applyTheme = (themeId: DashboardTheme) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;

    // Normalize legacy names
    const normalized =
      themeId === "purple"
        ? "purple-dark"
        : themeId === "green"
        ? "green-dark"
        : themeId === "blue"
        ? "blue-dark"
        : themeId === "orange"
        ? "orange-dark"
        : themeId;

    // Set data-theme attribute
    root.setAttribute("data-theme", normalized);

    // Clean up classes
    THEME_OPTIONS.forEach((t) => {
      root.classList.remove(`theme-${t.id}`);
    });
    root.classList.remove("theme-purple", "theme-green", "theme-blue", "theme-orange", "theme-indigo");

    // Add current theme class
    root.classList.add(`theme-${normalized}`);

    const option = THEME_OPTIONS.find((t) => t.id === normalized);
    if (option?.isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const setTheme = (newTheme: DashboardTheme) => {
    setThemeState(newTheme);
    localStorage.setItem("admin_dashboard_theme", newTheme);
    applyTheme(newTheme);
  };

  const normalizedTheme =
    theme === "purple"
      ? "purple-dark"
      : theme === "green"
      ? "green-dark"
      : theme === "blue"
      ? "blue-dark"
      : theme === "orange"
      ? "orange-dark"
      : theme;
  const currentOption = THEME_OPTIONS.find((t) => t.id === normalizedTheme) || THEME_OPTIONS[0];

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        currentOption,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
