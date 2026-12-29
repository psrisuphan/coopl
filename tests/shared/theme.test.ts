import { expect, it, vi } from "vitest";
import { resolveTheme } from "@/shared/theme/Theme";
import {
  parseTheme,
  readTheme,
  saveTheme,
  THEME_STORAGE_KEY,
} from "@/shared/theme/storage";

it("accepts only known themes and defaults to following the system", () => {
  expect(parseTheme("system")).toBe("system");
  expect(parseTheme("light")).toBe("light");
  expect(parseTheme("dark")).toBe("dark");
  expect(parseTheme("sepia")).toBeNull();
  expect(parseTheme(null)).toBeNull();
  expect(readTheme({ getItem: () => null })).toBe("system");
  expect(readTheme({ getItem: () => "dark" })).toBe("dark");
  expect(readTheme({ getItem: () => "sepia" })).toBe("system");
  expect(readTheme({ getItem: () => { throw new Error("blocked"); } })).toBe("system");
});

it("remembers the chosen theme and survives blocked storage", () => {
  const setItem = vi.fn();
  saveTheme("dark", { setItem });
  expect(setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, "dark");
  expect(() => saveTheme("light", { setItem: () => { throw new Error("blocked"); } })).not.toThrow();
});

it("resolves the system choice against the operating system preference", () => {
  expect(resolveTheme("system", true)).toBe("dark");
  expect(resolveTheme("system", false)).toBe("light");
  expect(resolveTheme("light", true)).toBe("light");
  expect(resolveTheme("dark", false)).toBe("dark");
});
