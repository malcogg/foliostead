import { THEME_BOOT_SCRIPT } from "./theme";

// Inline boot script only. It sets data-theme before first paint.
export function ThemeBoot() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />;
}
