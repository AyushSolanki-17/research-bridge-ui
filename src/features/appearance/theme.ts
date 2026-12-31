/** How the app looks. The choice is kept in this browser only. */

export const PALETTES = [
  { id: "graphite", name: "Graphite" },
  { id: "daylight", name: "Daylight" },
  { id: "cobalt", name: "Cobalt" },
  { id: "harbor", name: "Harbor" },
  { id: "evergreen", name: "Evergreen" },
  { id: "oxblood", name: "Oxblood" },
  { id: "linen", name: "Linen" },
  { id: "contrast", name: "High contrast" },
] as const;

export const MODES = [
  { id: "light", name: "Light" },
  { id: "dark", name: "Dark" },
  { id: "system", name: "Same as my computer" },
] as const;

export type Theme = {
  palette: (typeof PALETTES)[number]["id"];
  mode: (typeof MODES)[number]["id"];
};

export const DEFAULT_THEME: Theme = { palette: "graphite", mode: "system" };
const STORAGE_KEY = "research-bridge-theme";

/** Reads the saved choice. Anything unknown or unreadable gives the default. */
export function loadTheme(): Theme {
  let saved: Partial<Record<keyof Theme, unknown>> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    // A browser can forbid storage. The default still works.
  }
  return {
    palette: PALETTES.find(({ id }) => id === saved.palette)?.id ?? DEFAULT_THEME.palette,
    mode: MODES.find(({ id }) => id === saved.mode)?.id ?? DEFAULT_THEME.mode,
  };
}

export function applyTheme({ palette, mode }: Theme): void {
  const isDark =
    mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.className = `pal-${palette}${isDark ? " dark" : ""}`;
}

/** Saves and applies a choice. Returns false when the browser would not keep it. */
export function saveTheme(theme: Theme): boolean {
  applyTheme(theme);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    return true;
  } catch {
    return false;
  }
}

/**
 * Runs in the page's head, before React, so that the first picture already has the right colours.
 * It does the same as `loadTheme` and `applyTheme`.
 */
export const APPLY_SAVED_THEME = `(function () {
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem("${STORAGE_KEY}")) || {}; } catch (error) {}
  var palette = /^[a-z]+$/.test(saved.palette) ? saved.palette : "${DEFAULT_THEME.palette}";
  var isDark = saved.mode === "dark" ||
    (saved.mode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.className = "pal-" + palette + (isDark ? " dark" : "");
})();`;
