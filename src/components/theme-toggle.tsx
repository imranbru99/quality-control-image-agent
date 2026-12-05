"use client";

import { useEffect, useState } from "react";

const KEY = "inspect-lane-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | "unknown">("unknown");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  const label = theme === "dark" ? "Paper" : "Night lane";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === "dark"}
      className="border-2 border-yellow bg-black px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-yellow"
    >
      {theme === "unknown" ? "Theme" : label}
    </button>
  );
}
