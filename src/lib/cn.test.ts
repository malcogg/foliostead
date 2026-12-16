import { expect, test } from "vitest";
import { cn } from "./cn";

test("cn drops false values and joins the rest", () => {
  expect(cn("a", false && "b", "c")).toBe("a c");
});
