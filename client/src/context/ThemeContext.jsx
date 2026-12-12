import { createContext, useContext, useReducer, useEffect } from "react";

const ThemeContext = createContext(null);

const themeReducer = (theme) => (theme === "light" ? "dark" : "light");

export function ThemeProvider({ children }) {
  const [theme, toggleTheme] = useReducer(themeReducer, localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
