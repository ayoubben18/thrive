import { describe, expect, test } from "bun:test";
import { palette, radius, toCss } from "./index";

const REQUIRED_SHADCN_KEYS = [
  "background",
  "foreground",
  "primary",
  "primary-foreground",
  "card",
  "popover",
  "border",
  "input",
  "ring",
  "destructive",
  "muted",
  "accent",
] as const;

describe("@thrive/tokens", () => {
  test("light mode background matches the b4hIFLRbO preset", () => {
    expect(palette.light.background).toBe("oklch(1 0 0)");
  });

  test("light mode exposes every required shadcn token key", () => {
    for (const key of REQUIRED_SHADCN_KEYS) {
      expect(palette.light).toHaveProperty(key);
      expect((palette.light as Record<string, string>)[key]).toMatch(/\S/);
    }
  });

  test("dark mode exposes every required shadcn token key", () => {
    for (const key of REQUIRED_SHADCN_KEYS) {
      expect(palette.dark).toHaveProperty(key);
      expect((palette.dark as Record<string, string>)[key]).toMatch(/\S/);
    }
  });

  test("radius is exported as a non-empty string", () => {
    expect(typeof radius).toBe("string");
    expect(radius.length).toBeGreaterThan(0);
  });

  describe("toCss(palette, radius)", () => {
    const css = toCss(palette, radius);

    test("emits a :root block with --radius and every light token", () => {
      const root = css.match(/:root\s*\{([^}]+)\}/)?.[1];
      expect(root).toBeDefined();
      expect(root).toContain(`--radius: ${radius};`);
      for (const [key, value] of Object.entries(palette.light)) {
        expect(root).toContain(`--${key}: ${value};`);
      }
    });

    test("emits a .dark block with every dark token", () => {
      const dark = css.match(/\.dark\s*\{([^}]+)\}/)?.[1];
      expect(dark).toBeDefined();
      for (const [key, value] of Object.entries(palette.dark)) {
        expect(dark).toContain(`--${key}: ${value};`);
      }
    });

    test(":root precedes .dark (cascade order matters)", () => {
      const rootIdx = css.indexOf(":root");
      const darkIdx = css.indexOf(".dark");
      expect(rootIdx).toBeGreaterThanOrEqual(0);
      expect(darkIdx).toBeGreaterThan(rootIdx);
    });
  });

  test("committed tokens.css stays in sync with toCss(palette, radius)", async () => {
    const file = Bun.file(new URL("./tokens.css", import.meta.url));
    const committed = await file.text();
    expect(committed).toBe(toCss(palette, radius));
  });
});
