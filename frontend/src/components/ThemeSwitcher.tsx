"use client";

import { useState, useRef, useEffect } from "react";
import { THEME_OPTIONS, useTheme } from "@/context/ThemeContext";
import { Palette, Sun, Moon, Check } from "lucide-react";

export default function ThemeSwitcher() {
  const { theme, mode, setTheme, toggleMode } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="flex items-center gap-1.5" ref={ref}>
      {/* Quick Dark / Light Toggle */}
      <button
        type="button"
        onClick={toggleMode}
        title={mode === "dark" ? "حالت روشن" : "حالت تاریک"}
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface2 text-ink2 transition hover:border-accent hover:text-accent-text"
      >
        {mode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Color Palette Picker */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          title="تغییر تم رنگی"
          className="flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface2 px-2.5 text-xs font-medium text-ink2 transition hover:border-accent hover:text-accent-text"
        >
          <Palette className="h-4 w-4 text-accent-text" />
          <span className="hidden sm:inline">تم</span>
        </button>

        {open && (
          <div className="absolute left-0 mt-2 w-48 rounded-2xl border border-line bg-surface p-2 shadow-2xl">
            <p className="px-2.5 py-1.5 text-[11px] font-semibold text-muted">انتخاب تم رنگی</p>
            <div className="space-y-1">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-accent-soft text-accent-text"
                        : "text-ink2 hover:bg-surface2 hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      {opt.label}
                    </span>
                    {active && <Check className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
