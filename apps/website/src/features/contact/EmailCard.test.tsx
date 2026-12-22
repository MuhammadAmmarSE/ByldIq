import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: vi.fn() }),
}));

import { ToastProvider } from "@/components/Toast";

import { EmailCard } from "./EmailCard";

function setup(writeText: () => Promise<void>) {
  const user = userEvent.setup();
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(
    <ToastProvider>
      <EmailCard />
    </ToastProvider>,
  );
  return user;
}

describe("EmailCard", () => {
  it("shows the address and links to it", () => {
    setup(vi.fn());
    expect(screen.getByText("support@byldiq.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Write an email" })).toHaveAttribute(
      "href",
      "mailto:support@byldiq.com",
    );
  });

  it("copies the address", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = setup(writeText);
    await user.click(screen.getByRole("button", { name: "Copy address" }));
    expect(writeText).toHaveBeenCalledWith("support@byldiq.com");
    expect(await screen.findByText("Email address copied")).toBeInTheDocument();
  });

  it("still gives the address when copying is blocked", async () => {
    const user = setup(vi.fn().mockRejectedValue(new Error("blocked")));
    await user.click(screen.getByRole("button", { name: "Copy address" }));
    expect(await screen.findByText("It's support@byldiq.com")).toBeInTheDocument();
  });
});
