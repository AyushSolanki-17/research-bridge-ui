"use client";

import { useEffect } from "react";
import { applyTheme, loadTheme } from "./data/theme";

/** Follows the computer when it changes between light and dark. */
export function ThemeWatcher() {
  useEffect(() => {
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyTheme(loadTheme());
    scheme.addEventListener("change", follow);
    return () => scheme.removeEventListener("change", follow);
  }, []);
  return null;
}
