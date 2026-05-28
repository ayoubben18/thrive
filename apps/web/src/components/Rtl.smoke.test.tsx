import { render, screen } from "@testing-library/react";
import { Alert } from "@thrive/ui/components/alert";
import { afterEach, describe, expect, it } from "vitest";

describe("RTL utility classes (Mission 10)", () => {
  afterEach(() => {
    document.documentElement.dir = "";
  });

  it("flips document.documentElement.dir to rtl and a direction-aware utility is active", () => {
    document.documentElement.dir = "rtl";
    render(<Alert>Heads up</Alert>);

    expect(document.documentElement.dir).toBe("rtl");
    // `text-start` is the logical-property equivalent of `text-left` that the
    // shadcn `--rtl` preset emits in place of `text-left`. Asserting it pins
    // the @thrive/ui primitives to having been generated with `--rtl` on, so a
    // future regeneration that drops the flag (and ships `text-left`) breaks here.
    expect(screen.getByRole("alert")).toHaveClass("text-start");
  });
});
