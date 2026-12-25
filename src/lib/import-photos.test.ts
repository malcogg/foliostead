import { describe, expect, it, vi } from "vitest";
import { assertPublicHttpsUrl, downloadPublicImage, isPrivateAddress } from "./import-photos";

describe("import photo safety", () => {
  it("rejects private addresses and http URLs", async () => {
    expect(isPrivateAddress("127.0.0.1")).toBe(true);
    expect(isPrivateAddress("10.0.0.4")).toBe(true);
    expect(isPrivateAddress("192.168.1.9")).toBe(true);
    expect(isPrivateAddress("8.8.8.8")).toBe(false);
    expect(isPrivateAddress("::ffff:127.0.0.1")).toBe(true);
    expect(isPrivateAddress("::ffff:7f00:1")).toBe(true);
    expect(isPrivateAddress("fe80::1")).toBe(true);
    expect(isPrivateAddress("febf::1")).toBe(true);
    expect(isPrivateAddress("fec0::1")).toBe(false);
    expect(isPrivateAddress("2001:4860:4860::8888")).toBe(false);
    expect(await assertPublicHttpsUrl("http://example.com/photo.jpg")).toBeNull();
    expect(await assertPublicHttpsUrl("https://127.0.0.1/photo.jpg")).toBeNull();
  });

  it("re-validates HTTPS and public IPs on redirects", async () => {
    const lookupImpl = vi.fn(async (host: string) => {
      if (host === "cdn.example") return [{ address: "8.8.8.8", family: 4 }];
      return [{ address: "127.0.0.1", family: 4 }];
    });
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url === "https://cdn.example/photo.jpg") {
        return new Response(null, { status: 302, headers: { location: "https://evil.local/secret.jpg" } });
      }
      return new Response(null, { status: 500 });
    });
    const bytes = await downloadPublicImage("https://cdn.example/photo.jpg", {
      fetchImpl: fetchImpl as unknown as typeof fetch,
      lookupImpl: lookupImpl as unknown as typeof import("node:dns/promises").lookup,
    });
    expect(bytes).toBeNull();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});
