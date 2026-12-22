import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

import { BookingCard } from "./BookingCard";

describe("BookingCard", () => {
  afterEach(() => {
    mockTrack.mockClear();
  });

  it("asks for times by email while there is no booking page", async () => {
    render(<BookingCard />);

    expect(screen.getByText(/online booking is coming soon/i)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Suggest a time" });
    expect(link.getAttribute("href")).toMatch(/^mailto:support@byldiq\.com\?subject=Booking/);

    await userEvent.click(link);
    expect(mockTrack).toHaveBeenCalledWith("contact_booking_selected", { via: "email" });
  });

  it("opens the booking page once there is one", async () => {
    render(<BookingCard bookingUrl="https://booking.example.com/byld-iq" />);

    expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument();
    const link = screen.getByRole("link", { name: /choose a time/i });
    expect(link).toHaveAttribute("href", "https://booking.example.com/byld-iq");
    expect(link).toHaveAttribute("target", "_blank");

    await userEvent.click(link);
    expect(mockTrack).toHaveBeenCalledWith("contact_booking_selected", { via: "calendar" });
  });
});
