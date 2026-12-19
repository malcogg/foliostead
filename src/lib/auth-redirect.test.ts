import { describe, expect, it } from "vitest";
import { safeAuthRedirect } from "./auth-redirect";

describe("safeAuthRedirect", () => {
  it("keeps a relative app path", () => {
    expect(safeAuthRedirect("/app/brochures")).toBe("/app/brochures");
    expect(safeAuthRedirect("/app/billing?pack=10")).toBe("/app/billing?pack=10");
  });

  it("accepts a same-origin absolute URL", () => {
    expect(safeAuthRedirect("https://www.foliostead.app/app/leads", "https://www.foliostead.app")).toBe("/app/leads");
  });

  it("falls back for open redirects and auth loops", () => {
    expect(safeAuthRedirect("https://evil.example/phish", "https://www.foliostead.app")).toBe("/app/brochures");
    expect(safeAuthRedirect("//evil.example")).toBe("/app/brochures");
    expect(safeAuthRedirect("/sign-in")).toBe("/app/brochures");
    expect(safeAuthRedirect("/sign-up/sso-callback")).toBe("/app/brochures");
    expect(safeAuthRedirect(undefined)).toBe("/app/brochures");
  });
});
