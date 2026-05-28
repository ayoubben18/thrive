import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

// Eden is the typed HTTP boundary to the API; mock it so the test asserts what the
// component renders. The real typed round-trip is covered by the live-API check.
vi.mock("../lib/eden", () => ({
  eden: { health: { get: vi.fn() } },
}));

import { eden } from "../lib/eden";
import { ApiHealth } from "./ApiHealth";

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("ApiHealth", () => {
  it("shows the status reported by the API health endpoint", async () => {
    vi.mocked(eden.health.get).mockResolvedValue({ data: { status: "ok" }, error: null } as never);

    renderWithQuery(<ApiHealth />);

    expect(await screen.findByText(/api: ok/i)).toBeInTheDocument();
  });
});
