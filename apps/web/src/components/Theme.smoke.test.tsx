import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle (Mission 13 — dark mode)", () => {
  afterEach(() => {
    document.documentElement.classList.remove("dark");
  });

  it("toggles the `dark` class on <html> when clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    await user.click(screen.getByRole("button", { name: /dark/i }));
    // `.dark` on <html> is what `@thrive/tokens/tokens.css` keys its dark
    // CSS variables off, so toggling it is what swaps the palette at runtime.
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await user.click(screen.getByRole("button", { name: /light/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
