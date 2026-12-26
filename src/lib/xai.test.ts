import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_XAI_MODEL, xaiChatJson, xaiModel } from "./xai";

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.XAI_API_KEY;
  delete process.env.XAI_MODEL;
});

describe("xai", () => {
  it("defaults to grok-4.3 and honors XAI_MODEL", () => {
    expect(xaiModel()).toBe(DEFAULT_XAI_MODEL);
    process.env.XAI_MODEL = "grok-4.3-mini";
    expect(xaiModel()).toBe("grok-4.3-mini");
  });

  it("returns invalid_json when the model body is not JSON", async () => {
    process.env.XAI_API_KEY = "test-key";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ choices: [{ message: { content: "not json" } }] })),
    );
    await expect(xaiChatJson([{ role: "user", content: "hi" }])).resolves.toEqual({ ok: false, error: "invalid_json" });
  });

  it("returns network on a failed response", async () => {
    process.env.XAI_API_KEY = "test-key";
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    await expect(xaiChatJson([{ role: "user", content: "hi" }])).resolves.toEqual({ ok: false, error: "network" });
  });
});
