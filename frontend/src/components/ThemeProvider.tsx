"use client";

import { useEffect } from "react";

const ACCENT_COLORS: Record<string, any> = {
  emerald: { accent: "16, 185, 129", gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)" },
  rose: { accent: "244, 63, 94", gradient: "linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)" },
  indigo: { accent: "99, 102, 241", gradient: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" },
  amber: { accent: "245, 158, 11", gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" },
  sky: { accent: "14, 165, 233", gradient: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)" }
};

export default function ThemeProvider({ initialTheme, initialAccent = "emerald", initialSounds = 0 }: { initialTheme: string, initialAccent?: string, initialSounds?: number }) {
  useEffect(() => {
    const applyTheme = (theme: string, accent: string) => {
      const root = document.documentElement;
      if (theme === "system") {
        const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        root.setAttribute("data-theme", isDark ? "dark" : "light");
      } else {
        root.setAttribute("data-theme", theme);
      }
      
      if (ACCENT_COLORS[accent]) {
        root.style.setProperty('--accent', ACCENT_COLORS[accent].accent);
        root.style.setProperty('--gradient-primary', ACCENT_COLORS[accent].gradient);
      }
    };

    applyTheme(initialTheme, initialAccent);

    if (initialTheme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyTheme("system", initialAccent);
      mediaQuery.addEventListener("change", handler);
      return () => mediaQuery.removeEventListener("change", handler);
    }
  }, [initialTheme, initialAccent]);

  // We can expose sounds state via Zustand if needed, but for now we'll just ignore initialSounds here
  // or we can set it to the UI store.

  return null;
}
