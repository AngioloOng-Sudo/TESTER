"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface ThemeContextProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const ThemeContext = createContext<ThemeContextProps>({
  isDarkMode: false,
  toggleDarkMode: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // ✅ Start with false to avoid hydration mismatch
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  // ✅ Load theme AFTER component mounts (client-side only)
  useEffect(() => {
    setMounted(true);
    
    // Read from localStorage
    const saved = localStorage.getItem("darkMode");
    
    if (saved !== null) {
      // User has a preference saved
      const shouldBeDark = saved === "true";
      setIsDarkMode(shouldBeDark);
      
      // Apply immediately to prevent flash
      if (shouldBeDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } else {
      // No saved preference, check system preference
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setIsDarkMode(prefersDark);
      
      if (prefersDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, []);

  // ✅ Apply theme changes (only after mounted)
  useEffect(() => {
    if (!mounted) return;

    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkMode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkMode", "false");
    }
  }, [isDarkMode, mounted]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // ✅ Prevent rendering until mounted (avoids hydration mismatch)
  if (!mounted) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);