import { palette, radius, toCss } from "../src/index";

const out = new URL("../src/tokens.css", import.meta.url);
await Bun.write(out, toCss(palette, radius));
console.log(`wrote ${out.pathname}`);
