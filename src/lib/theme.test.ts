import { describe, expect, it } from "vitest";
import { isEditorPath, pathDefaultTheme, resolveTheme, themeToggleLabel } from "./theme";

describe("theme", () => {
  it("defaults the editor to dark and every other path to light", () => {
    expect(pathDefaultTheme("/")).toBe("light");
    expect(pathDefaultTheme("/app/brochures")).toBe("light");
    expect(pathDefaultTheme("/app/new")).toBe("light");
    expect(pathDefaultTheme("/app/brochures/local/edit")).toBe("dark");
    expect(isEditorPath("/app/brochures/bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb/edit")).toBe(true);
    expect(isEditorPath("/app/brochures")).toBe(false);
  });

  it("lets a saved choice override the path default", () => {
    expect(resolveTheme("dark", "/")).toBe("dark");
    expect(resolveTheme("light", "/app/brochures/local/edit")).toBe("light");
    expect(resolveTheme("nope", "/app/new")).toBe("light");
    expect(resolveTheme(null, "/app/brochures/local/edit")).toBe("dark");
  });

  it("names the toggle for the next mode", () => {
    expect(themeToggleLabel("dark")).toBe("Switch to light mode");
    expect(themeToggleLabel("light")).toBe("Switch to dark mode");
  });
});
