import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";

import { Button } from "./button";
import { Text } from "./text";

describe("Button (react-native-reusables)", () => {
  it("mounts a themed pressable with the expected accessible role and label", () => {
    render(
      <Button>
        <Text>Sign up</Text>
      </Button>,
    );

    expect(screen.getByRole("button", { name: /sign up/i })).toBeTruthy();
  });
});
