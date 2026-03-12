import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "supportlens-theme";
const ThemeContext = createContext({
  mode: "dark",
  toggleTheme: () => {},
});

const getInitialMode = () => {
  if (typeof window === "undefined") {
    return "dark";
  }
  return localStorage.getItem(STORAGE_KEY) || "dark";
};

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "light") {
      root.classList.add("light-mode");
    } else {
      root.classList.remove("light-mode");
    }
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
   
    }
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      toggleTheme: () => setMode((prev) => (prev === "dark" ? "light" : "dark")),
    }),
    [mode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
