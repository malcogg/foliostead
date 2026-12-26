import { describe, expect, it } from "vitest";
import { intentKind, newBrochureHref, readCreateIntent } from "./create-intent";

describe("create intent", () => {
  it("reads a stored listing URL", () => {
    const intent = readCreateIntent(
      JSON.stringify({ text: "https://example.com/listing", kind: "url", fileNames: [], sections: {} }),
    );
    expect(intent?.kind).toBe("url");
    expect(newBrochureHref(intent)).toContain("/app/new");
    expect(newBrochureHref(intent)).toContain("q=");
  });

  it("classifies files, urls, and asks", () => {
    expect(intentKind("https://example.com", 0)).toBe("url");
    expect(intentKind("waterfront condo", 0)).toBe("ask");
    expect(intentKind("", 2)).toBe("files");
  });
});
