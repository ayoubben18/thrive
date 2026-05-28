import { render, screen } from "@testing-library/react";
import { Button } from "@thrive/ui/components/button";
import { describe, expect, it } from "vitest";

describe("Button smoke (Mission 9)", () => {
  it("mounts a button with the rendered label as its accessible name", () => {
    render(<Button>Click me</Button>);

    expect(screen.getByRole("button", { name: /click me/i })).toBeInTheDocument();
  });

  it("applies the themed primary background class on the default variant", () => {
    render(<Button>Click me</Button>);

    expect(screen.getByRole("button", { name: /click me/i })).toHaveClass("bg-primary");
  });

  it("honors the dir attribute on an ancestor (RTL container pattern)", () => {
    render(
      <div dir="rtl">
        <Button>Click me</Button>
      </div>,
    );

    const button = screen.getByRole("button", { name: /click me/i });
    expect(button.closest("[dir]")?.getAttribute("dir")).toBe("rtl");
  });
});
