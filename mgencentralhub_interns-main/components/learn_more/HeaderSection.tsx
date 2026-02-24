"use client";

import { useTheme } from '../ThemeContext';

export default function HeaderSection() {
  const { isDarkMode } = useTheme();

  return (
    <div className="text-center my-4 space-y-4 md:space-y-6 scroll-section">
      <h1
        className={`text-4xl md:text-5xl tracking-tight ${
          isDarkMode ? "text-white" : "text-primary"
        }`}
      >
        About MGEN IT Solutions
      </h1>

      <p
        className={`max-w-3xl mx-auto text-lg md:text-xl ${
          isDarkMode ? "text-gray-300" : "text-muted-foreground"
        }`}
      >
        Empowering businesses through innovative and client-centered IT services.
      </p>
    </div>
  );
}
