import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

import { BookingCard } from "./BookingCard";

it("asks for times by email", async () => {
  render(<BookingCard />);

  const link = screen.getByRole("link", { name: "Suggest a time" });
  expect(link.getAttribute("href")).toMatch(/^mailto:support@byldiq\.com\?subject=Booking/);

  await userEvent.click(link);
  expect(mockTrack).toHaveBeenCalledWith("contact_call_requested", {});
});
