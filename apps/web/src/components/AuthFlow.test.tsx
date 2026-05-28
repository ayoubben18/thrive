import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The auth client is the external-service boundary (it talks to the Better Auth
// API over HTTP). We mock it here so the tests assert the component's observable
// behaviour; the real wiring is covered by the live-API check.
const session: {
  data: { user: { email: string } } | null;
  isPending: boolean;
} = { data: null, isPending: false };

vi.mock("../lib/auth-client", () => ({
  authClient: {
    useSession: () => session,
    signIn: { email: vi.fn() },
    signUp: { email: vi.fn() },
    signOut: vi.fn(),
  },
}));

import { authClient } from "../lib/auth-client";
import { AuthFlow } from "./AuthFlow";

beforeEach(() => {
  session.data = null;
  session.isPending = false;
  vi.clearAllMocks();
});

describe("AuthFlow", () => {
  it("shows the auth form when no one is logged in", () => {
    render(<AuthFlow />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
  });

  it("greets the logged-in user and offers a logout button", () => {
    session.data = { user: { email: "ada@thrive.dev" } };

    render(<AuthFlow />);

    expect(screen.getByText(/logged in as ada@thrive\.dev/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log out/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/password/i)).not.toBeInTheDocument();
  });

  it("requests sign-in with the entered credentials on submit", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.signIn.email).mockResolvedValue({ data: {}, error: null } as never);

    render(<AuthFlow />);
    await user.type(screen.getByLabelText(/email/i), "ada@thrive.dev");
    await user.type(screen.getByLabelText(/password/i), "correct-horse");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    expect(vi.mocked(authClient.signIn.email)).toHaveBeenCalledWith({
      email: "ada@thrive.dev",
      password: "correct-horse",
    });
  });

  it("requests sign-up when switched to signup mode", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.signUp.email).mockResolvedValue({ data: {}, error: null } as never);

    render(<AuthFlow />);
    await user.click(screen.getByRole("button", { name: /need an account/i }));
    await user.type(screen.getByLabelText(/email/i), "grace@thrive.dev");
    await user.type(screen.getByLabelText(/password/i), "hunter2hunter2");
    await user.click(screen.getByRole("button", { name: /^sign up$/i }));

    expect(vi.mocked(authClient.signUp.email)).toHaveBeenCalledWith(
      expect.objectContaining({ email: "grace@thrive.dev", password: "hunter2hunter2" }),
    );
    expect(vi.mocked(authClient.signIn.email)).not.toHaveBeenCalled();
  });

  it("shows an error message when sign-in fails", async () => {
    const user = userEvent.setup();
    vi.mocked(authClient.signIn.email).mockResolvedValue({
      data: null,
      error: { message: "Invalid email or password" },
    } as never);

    render(<AuthFlow />);
    await user.type(screen.getByLabelText(/email/i), "ada@thrive.dev");
    await user.type(screen.getByLabelText(/password/i), "wrong");
    await user.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
  });

  it("logs out when the logout button is clicked", async () => {
    const user = userEvent.setup();
    session.data = { user: { email: "ada@thrive.dev" } };
    vi.mocked(authClient.signOut).mockResolvedValue({ data: {}, error: null } as never);

    render(<AuthFlow />);
    await user.click(screen.getByRole("button", { name: /log out/i }));

    expect(vi.mocked(authClient.signOut)).toHaveBeenCalled();
  });
});
