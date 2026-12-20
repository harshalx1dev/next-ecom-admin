"use client";

import * as React from "react";

export const THEME_STORAGE_KEY = "theme";

type Theme = "light" | "dark";

/**
 * Runs in <head> before first paint so the page never flashes the wrong theme.
 * Uses the saved choice, otherwise the system theme.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');var d=s?s==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;var r=document.documentElement;r.classList.toggle('dark',d);r.dataset.theme=d?'dark':'light';r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

const applyTheme = (theme: Theme, animate: boolean) => {
  const root = document.documentElement;
  if (animate) {
    root.classList.add("theme-switching");
    window.setTimeout(() => root.classList.remove("theme-switching"), 450);
  }
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
};

export const getCurrentTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export const setTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // storage can be unavailable (private mode); the choice then lasts for the session only
  }
  applyTheme(theme, true);
};

export const toggleTheme = () => {
  setTheme(getCurrentTheme() === "dark" ? "light" : "dark");
};

/** Follows the system theme until the user makes an explicit choice. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(THEME_STORAGE_KEY);
      } catch {
        saved = null;
      }
      if (!saved) applyTheme(query.matches ? "dark" : "light", true);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return <>{children}</>;
}
