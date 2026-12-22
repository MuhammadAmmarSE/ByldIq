import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));

vi.mock("@/providers/AnalyticsProvider", () => ({
  useAnalytics: () => ({ track: mockTrack }),
}));

import { KnowledgeNewsletterSignup } from "./KnowledgeNewsletterSignup";

describe("KnowledgeNewsletterSignup", () => {
  afterEach(() => {
    mockTrack.mockClear();
  });

  it("subscribes through an email to a real inbox, and tracks it", async () => {
    const user = userEvent.setup();
    render(<KnowledgeNewsletterSignup />);

    const link = screen.getByRole("link", { name: "Subscribe by email" });
    expect(link.getAttribute("href")).toMatch(/^mailto:support@byldiq\.com\?subject=Subscribe/);

    await user.click(link);
    expect(mockTrack).toHaveBeenCalledWith("knowledge_newsletter_signup", {});
  });
});
