import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "wg-theme";
const ThemeContext = createContext({
  scheme: "light",
  toggleScheme: () => {},
  setScheme: () => {}
});

function readStoredScheme() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch {
    // Ignore storage failures in restricted contexts
  }
  return "light";
}

function applyDocumentScheme(scheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", scheme === "dark");
  root.setAttribute("data-scheme", scheme);
}

export function ThemeProvider({ children }) {
  const [scheme, setSchemeState] = useState(readStoredScheme);

  useEffect(() => {
    applyDocumentScheme(scheme);
    try {
      window.localStorage.setItem(STORAGE_KEY, scheme);
    } catch {
      // Ignore storage failures
    }
  }, [scheme]);

  const setScheme = useCallback((next) => {
    setSchemeState(next === "dark" ? "dark" : "light");
  }, []);

  const toggleScheme = useCallback(() => {
    setSchemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return (
    <ThemeContext.Provider value={{ scheme, toggleScheme, setScheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
