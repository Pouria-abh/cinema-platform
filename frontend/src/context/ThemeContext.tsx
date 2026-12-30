"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type ColorTheme = "ocean" | "graphite" | "emerald" | "ruby";
export type ColorMode = "dark" | "light";

export const THEME_OPTIONS: {
  id: ColorTheme;
  label: string;
  swatch: string;
}[] = [
  { id: "ocean", label: "اقیانوسی", swatch: "#0284c7" },
  { id: "graphite", label: "گرافیت", swatch: "#6366f1" },
  { id: "emerald", label: "سبز زمردی", swatch: "#059669" },
  { id: "ruby", label: "یاقوتی", swatch: "#e11d48" },
];

interface ThemeContextType {
  theme: ColorTheme;
  mode: ColorMode;
  setTheme: (theme: ColorTheme) => void;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ColorTheme>("ocean");
  const [mode, setModeState] = useState<ColorMode>("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem("cinema_theme") as ColorTheme | null;
    const savedMode = localStorage.getItem("cinema_mode") as ColorMode | null;
    const initialTheme: ColorTheme =
      savedTheme && ["ocean", "graphite", "emerald", "ruby"].includes(savedTheme)
        ? savedTheme
        : "ocean";
    const initialMode: ColorMode =
      savedMode && ["dark", "light"].includes(savedMode) ? savedMode : "dark";

    setThemeState(initialTheme);
    setModeState(initialMode);
    document.documentElement.dataset.theme = initialTheme;
    document.documentElement.dataset.mode = initialMode;
  }, []);

  const setTheme = (newTheme: ColorTheme) => {
    setThemeState(newTheme);
    localStorage.setItem("cinema_theme", newTheme);
    document.documentElement.dataset.theme = newTheme;
  };

  const setMode = (newMode: ColorMode) => {
    setModeState(newMode);
    localStorage.setItem("cinema_mode", newMode);
    document.documentElement.dataset.mode = newMode;
  };

  const toggleMode = () => {
    setMode(mode === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, mode, setTheme, setMode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
