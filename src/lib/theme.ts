export const THEME_KEY = "fs-theme";

export type ThemeName = "light" | "dark";

export function isThemeName(value: string | null | undefined): value is ThemeName {
  return value === "light" || value === "dark";
}

export function isEditorPath(pathname: string) {
  return /^\/app\/brochures\/[^/]+\/edit\/?$/.test(pathname);
}

export function pathDefaultTheme(pathname: string): ThemeName {
  return isEditorPath(pathname) ? "dark" : "light";
}

export function resolveTheme(saved: string | null | undefined, pathname: string): ThemeName {
  return isThemeName(saved) ? saved : pathDefaultTheme(pathname);
}

export function themeToggleLabel(theme: ThemeName) {
  return theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
}

export const THEME_BOOT_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var t=(s==="light"||s==="dark")?s:(/^\\/app\\/brochures\\/[^/]+\\/edit\\/?$/.test(location.pathname)?"dark":"light");document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;
