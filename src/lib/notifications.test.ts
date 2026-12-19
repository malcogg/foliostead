import { afterEach, describe, expect, it, vi } from "vitest";

const saved = {
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY,
  DATABASE_URL: process.env.DATABASE_URL,
};

afterEach(() => {
  if (saved.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === undefined) delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  else process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = saved.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (saved.CLERK_SECRET_KEY === undefined) delete process.env.CLERK_SECRET_KEY;
  else process.env.CLERK_SECRET_KEY = saved.CLERK_SECRET_KEY;
  if (saved.DATABASE_URL === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = saved.DATABASE_URL;
  vi.resetModules();
  vi.unstubAllGlobals();
  vi.doUnmock("@clerk/nextjs/server");
  vi.doUnmock("@/lib/db");
  vi.doUnmock("@/lib/tenant");
});

describe("notification read route", () => {
  it("returns JSON 503 when Clerk is keyless", async () => {
    delete process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
    delete process.env.CLERK_SECRET_KEY;
    const route = await import("@/app/api/notifications/read/route");
    const response = await route.POST(
      new Request("https://www.foliostead.app/api/notifications/read", {
        method: "POST",
        body: JSON.stringify({ keys: ["lead:lead-a"] }),
      }),
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, error: "not_connected" });
  });

  it("returns JSON 401 when Clerk is on and the caller is signed out", async () => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_notice";
    process.env.CLERK_SECRET_KEY = "sk_test_notice";
    vi.doMock("@clerk/nextjs/server", () => ({
      auth: async () => ({ userId: null }),
    }));
    const route = await import("@/app/api/notifications/read/route");
    const response = await route.POST(
      new Request("https://www.foliostead.app/api/notifications/read", {
        method: "POST",
        body: JSON.stringify({ keys: ["lead:lead-a"] }),
      }),
    );
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ ok: false, error: "unauthorized" });
  });

  it("writes notification_read only for the signed-in clerk_user_id", async () => {
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY = "pk_test_notice";
    process.env.CLERK_SECRET_KEY = "sk_test_notice";
    const writes: { userId: string; keys: string[] }[] = [];
    vi.doMock("@clerk/nextjs/server", () => ({
      auth: async () => ({ userId: "user_a" }),
    }));
    vi.doMock("@/lib/db", () => ({
      getSql: () => async () => [],
    }));
    vi.doMock("@/lib/tenant", async () => {
      const actual = await vi.importActual<typeof import("@/lib/tenant")>("@/lib/tenant");
      return {
        ...actual,
        markNotificationsRead: async (_sql: unknown, userId: string, keys: string[]) => {
          writes.push({ userId, keys });
        },
      };
    });
    const route = await import("@/app/api/notifications/read/route");
    const response = await route.POST(
      new Request("https://www.foliostead.app/api/notifications/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ keys: ["lead:lead-a"], clerk_user_id: "user_b" }),
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(writes).toEqual([{ userId: "user_a", keys: ["lead:lead-a"] }]);
  });
});
