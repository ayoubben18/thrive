import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";

// The auth client is the external-service boundary; mock it so we assert
// observable component behaviour, exactly like the web AuthFlow test.
const session: {
  data: { user: { email: string } } | null;
  isPending: boolean;
} = { data: null, isPending: false };

jest.mock("../lib/auth-client", () => ({
  authClient: {
    useSession: () => session,
    signIn: { email: jest.fn() },
    signUp: { email: jest.fn() },
    signOut: jest.fn(),
  },
}));

import { authClient } from "../lib/auth-client";
import { AuthFlow } from "./AuthFlow";

beforeEach(() => {
  session.data = null;
  session.isPending = false;
  jest.clearAllMocks();
});

describe("AuthFlow", () => {
  it("shows the auth form when no one is logged in", () => {
    render(<AuthFlow />);

    expect(screen.getByLabelText(/email/i)).toBeTruthy();
    expect(screen.getByLabelText(/password/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /log in/i })).toBeTruthy();
  });

  it("greets the logged-in user and offers a logout button", () => {
    session.data = { user: { email: "ada@thrive.dev" } };

    render(<AuthFlow />);

    expect(screen.getByText(/logged in as ada@thrive\.dev/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /log out/i })).toBeTruthy();
    expect(screen.queryByLabelText(/password/i)).toBeNull();
  });

  it("requests sign-in with the entered credentials on submit", async () => {
    (authClient.signIn.email as jest.Mock).mockResolvedValue({ data: {}, error: null } as never);

    render(<AuthFlow />);
    fireEvent.changeText(screen.getByLabelText(/email/i), "ada@thrive.dev");
    fireEvent.changeText(screen.getByLabelText(/password/i), "correct-horse");
    fireEvent.press(screen.getByRole("button", { name: /log in/i }));

    expect(authClient.signIn.email).toHaveBeenCalledWith({
      email: "ada@thrive.dev",
      password: "correct-horse",
    });
  });

  it("requests sign-up when switched to signup mode", async () => {
    (authClient.signUp.email as jest.Mock).mockResolvedValue({ data: {}, error: null } as never);

    render(<AuthFlow />);
    fireEvent.press(screen.getByRole("button", { name: /need an account/i }));
    fireEvent.changeText(screen.getByLabelText(/email/i), "grace@thrive.dev");
    fireEvent.changeText(screen.getByLabelText(/password/i), "hunter2hunter2");
    fireEvent.press(screen.getByRole("button", { name: /^sign up$/i }));

    expect(authClient.signUp.email).toHaveBeenCalledWith(
      expect.objectContaining({ email: "grace@thrive.dev", password: "hunter2hunter2" }),
    );
    expect(authClient.signIn.email).not.toHaveBeenCalled();
  });

  it("shows an error message when sign-in fails", async () => {
    (authClient.signIn.email as jest.Mock).mockResolvedValue({
      data: null,
      error: { message: "Invalid email or password" },
    } as never);

    render(<AuthFlow />);
    fireEvent.changeText(screen.getByLabelText(/email/i), "ada@thrive.dev");
    fireEvent.changeText(screen.getByLabelText(/password/i), "wrong");
    fireEvent.press(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeTruthy();
  });

  it("logs out when the logout button is pressed", () => {
    session.data = { user: { email: "ada@thrive.dev" } };
    (authClient.signOut as jest.Mock).mockResolvedValue({ data: {}, error: null } as never);

    render(<AuthFlow />);
    fireEvent.press(screen.getByRole("button", { name: /log out/i }));

    expect(authClient.signOut).toHaveBeenCalled();
  });
});
