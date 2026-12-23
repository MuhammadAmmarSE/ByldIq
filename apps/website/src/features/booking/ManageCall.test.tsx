import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/providers/AnalyticsProvider", () => ({ useAnalytics: () => ({ track: vi.fn() }) }));

import { ManageCall } from "./ManageCall";
import { fakeBookingFetch } from "./testing/fake-fetch";

async function open({ to = "", name = "Alex Kim" } = {}) {
  const fake = fakeBookingFetch();
  vi.spyOn(globalThis, "fetch").mockImplementation(fake);
  const read = async (path: string, init?: RequestInit) =>
    (
      await (
        await fake(`https://api.example.com/api/public/booking/byldiq/discovery-call${path}`, init)
      ).json()
    ).data;
  const { slots } = await read("/times?from=2000-01-01&to=2999-01-01");
  const { token } = await read("", {
    method: "POST",
    body: JSON.stringify({ name, email: "a@example.com", start: slots[0], timezone: "UTC" }),
  });
  window.history.replaceState(null, "", `/book/manage${to}#${token}`);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ManageCall />
    </QueryClientProvider>,
  );
}

beforeEach(() => window.sessionStorage.clear());
afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("ManageCall", () => {
  it("shows the call and takes the private part out of the address", async () => {
    await open();
    expect(await screen.findByRole("heading", { name: "Discovery call" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Join the call/ })).toBeInTheDocument();
    expect(window.location.hash).toBe("");
  });

  it("moves the call", async () => {
    await open({ to: "?to=move" });
    expect(await screen.findByRole("heading", { name: "Choose a new time" })).toBeInTheDocument();
    expect(window.location.search).toBe("");
    const list = await screen.findByRole("list", { name: /^Free times/ });
    await userEvent.click(within(list).getByRole("button", { name: "4:00 PM" }));
    await userEvent.click(screen.getByRole("button", { name: /^Move it to .*4:00 PM$/ }));
    expect(await screen.findByText(/Your call has a new time/)).toBeInTheDocument();
    expect(screen.getByText(/4:00 PM to/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Discovery call" })).toHaveFocus();
  });

  it("cancels the call, and only after asking", async () => {
    await open();
    await userEvent.click(await screen.findByRole("button", { name: "Cancel the call" }));
    expect(screen.getByRole("heading", { name: "Cancel this call?" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Keep it" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel the call" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancel the call" }));
    expect(
      await screen.findByRole("heading", { name: "This call is canceled" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Choose another time" })).toHaveAttribute(
      "href",
      "/book",
    );
  });

  it("points to email when it is too close to the call", async () => {
    await open({ to: "?to=cancel", name: "Too Late" });
    expect(await screen.findByRole("link", { name: "hello@example.com" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel the call" })).not.toBeInTheDocument();
  });

  it("explains itself to someone without a link", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ManageCall />
      </QueryClientProvider>,
    );
    expect(
      await screen.findByRole("heading", { name: "We can't find that call" }),
    ).toBeInTheDocument();
  });
});
