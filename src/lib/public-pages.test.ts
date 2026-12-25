import { describe, expect, it } from "vitest";
import { isPublicSlug, readAgentPageSettings, readCompanyPageSettings } from "./public-pages";

describe("public pages", () => {
  it("accepts random slugs and rejects short or unsafe ones", () => {
    expect(isPublicSlug("a1b2c3d4e5f67890")).toBe(true);
    expect(isPublicSlug("alp")).toBe(false);
    expect(isPublicSlug("../etc")).toBe(false);
  });

  it("drops javascript website and social URLs", () => {
    expect(readCompanyPageSettings({ website: "javascript:alert(1)" }).website).toBe("");
    expect(readAgentPageSettings({ instagram: "javascript:alert(1)", linkedin: "https://linkedin.com/in/ada" }).instagram).toBe(
      "",
    );
    expect(readAgentPageSettings({ linkedin: "https://linkedin.com/in/ada" }).linkedin).toContain("https://linkedin.com/in/ada");
  });
});
