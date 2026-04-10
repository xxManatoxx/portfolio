"use client";

import { createContext, ReactNode, useSyncExternalStore } from "react";

import { DEFAULT_THEME, type ThemeKey,THEMES } from "@/lib/themes";

const STORAGE_KEY = "gc-theme";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getStoredTheme(): ThemeKey {
  if (typeof window === "undefined") return DEFAULT_THEME;
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved && saved in THEMES ? (saved as ThemeKey) : DEFAULT_THEME;
}

function getServerTheme(): ThemeKey {
  return DEFAULT_THEME;
}

export type ThemeContextValue = {
  themeKey: ThemeKey;
  setThemeKey: (key: ThemeKey) => void;
  theme: (typeof THEMES)[ThemeKey];
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const themeKey = useSyncExternalStore(subscribeToStorage, getStoredTheme, getServerTheme);

  const setThemeKey = (key: ThemeKey) => {
    localStorage.setItem(STORAGE_KEY, key);
    // useSyncExternalStore は storage イベントでは再購読されないため、
    // 同一タブ内の変更を反映するために dispatchEvent する
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
  };

  const theme = THEMES[themeKey];

  return (
    <ThemeContext value={{ themeKey, setThemeKey, theme }}>
      <div className={`${theme.bg} ${theme.font} ${theme.text} min-h-screen`}>
        {children}
      </div>
    </ThemeContext>
  );
}
