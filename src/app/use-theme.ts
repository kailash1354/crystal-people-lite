import * as React from "react";

const KEY = "cp-theme";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const isDark = () => document.documentElement.classList.contains("dark");

/** Inline script for the document head: applies the saved theme before first paint. */
export const THEME_BOOT_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

/** Light/dark theme, saved on this device and shared by every component that reads it. */
export function useTheme() {
  const dark = React.useSyncExternalStore(subscribe, isDark, () => false);
  const setDark = React.useCallback((next: boolean) => {
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {
      // Private mode: the theme still applies for this visit.
    }
    listeners.forEach((listener) => listener());
  }, []);
  const toggle = React.useCallback(() => setDark(!isDark()), [setDark]);
  return { dark, setDark, toggle };
}
