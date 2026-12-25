import { describe, expect, it } from "vitest";
import { escapeJsonLd, safeHttpUrl } from "./safe-url";

describe("safeHttpUrl", () => {
  it("keeps http and https URLs", () => {
    expect(safeHttpUrl("https://example.com/path")).toBe("https://example.com/path");
    expect(safeHttpUrl("http://example.com")).toBe("http://example.com/");
    expect(safeHttpUrl("example.com")).toBe("https://example.com/");
  });

  it("rejects javascript and other schemes", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBe("");
    expect(safeHttpUrl("data:text/html,hi")).toBe("");
    expect(safeHttpUrl("ftp://example.com")).toBe("");
  });
});

describe("escapeJsonLd", () => {
  it("escapes script-breaking characters", () => {
    expect(escapeJsonLd('{"name":"</script>"}')).toContain("\\u003c");
    expect(escapeJsonLd('{"name":"</script>"}')).not.toContain("</script>");
  });
});
