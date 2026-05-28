import type { palette as Palette } from "./palette";

function renderBlock(selector: string, vars: Array<readonly [string, string]>): string {
  const body = vars.map(([key, value]) => `  --${key}: ${value};`).join("\n");
  return `${selector} {\n${body}\n}`;
}

export function toCss(palette: typeof Palette, radius: string): string {
  const lightVars: Array<readonly [string, string]> = [
    ...Object.entries(palette.light),
    ["radius", radius],
  ];
  const darkVars = Object.entries(palette.dark);
  return `${renderBlock(":root", lightVars)}\n\n${renderBlock(".dark", darkVars)}\n`;
}
