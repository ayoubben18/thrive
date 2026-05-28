import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";

const mockToggleColorScheme = jest.fn();
const mockSetColorScheme = jest.fn();
const mockState: { scheme: "light" | "dark" | undefined } = { scheme: "light" };

jest.mock("nativewind", () => ({
  useColorScheme: () => ({
    colorScheme: mockState.scheme,
    setColorScheme: mockSetColorScheme,
    toggleColorScheme: mockToggleColorScheme,
  }),
}));

import { ThemeToggle } from "./ThemeToggle";

beforeEach(() => {
  mockState.scheme = "light";
  mockToggleColorScheme.mockClear();
  mockSetColorScheme.mockClear();
});

describe("ThemeToggle (Mission 13 — mobile dark mode)", () => {
  it("renders a button labelled Dark when the current scheme is light", () => {
    render(<ThemeToggle />);

    expect(screen.getByRole("button", { name: /dark/i })).toBeOnTheScreen();
  });

  it("renders a button labelled Light when the current scheme is dark", () => {
    mockState.scheme = "dark";
    render(<ThemeToggle />);

    expect(screen.getByRole("button", { name: /light/i })).toBeOnTheScreen();
  });

  it("calls toggleColorScheme when pressed", () => {
    render(<ThemeToggle />);

    fireEvent.press(screen.getByRole("button", { name: /dark/i }));

    expect(mockToggleColorScheme).toHaveBeenCalledTimes(1);
  });
});
