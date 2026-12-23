import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockTrack } = vi.hoisted(() => ({ mockTrack: vi.fn() }));
vi.mock("@/providers/AnalyticsProvider", () => ({ useAnalytics: () => ({ track: mockTrack }) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/contact" }));

import type { BookingSite } from "@/services/booking";

import { BookingWidget } from "./BookingWidget";
import { BOOKING_SITE, DISCOVERY_CALL, TECHNICAL_REVIEW } from "./testing/booking-api.mjs";
import { fakeBookingFetch } from "./testing/fake-fetch";

const site = BOOKING_SITE as BookingSite;
const both = { ...site, types: [DISCOVERY_CALL, TECHNICAL_REVIEW] } as BookingSite;
const fetchMock = vi.spyOn(globalThis, "fetch");

function show(props: Partial<Parameters<typeof BookingWidget>[0]> = {}) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BookingWidget site={site} {...props} />
    </QueryClientProvider>,
  );
}

const freeTimes = async () =>
  within(await screen.findByRole("list", { name: /^Free times/ })).getAllByRole("button");

async function pickTime() {
  const [day] = await screen.findAllByRole("button", { name: /times free/ });
  await userEvent.click(day as HTMLElement);
  const [time] = await freeTimes();
  await userEvent.click(time as HTMLElement);
}

async function fillIn(email = "visitor@example.com", name = "Alex Kim") {
  await userEvent.type(screen.getByLabelText("Your name"), name);
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Company"), "Example Co");
  await userEvent.click(screen.getByLabelText("Budget range"));
  await userEvent.click(screen.getByRole("option", { name: "Not sure yet" }));
  await userEvent.type(screen.getByLabelText("Project summary"), "A booking tool.");
}

const submit = () => userEvent.click(screen.getByRole("button", { name: /^Book \d/ }));
const requests = (end: string) => fetchMock.mock.calls.filter(([url]) => String(url).endsWith(end));

beforeEach(() => {
  fetchMock.mockImplementation(fakeBookingFetch({ types: both.types as never }));
});
afterEach(() => {
  fetchMock.mockReset();
  mockTrack.mockClear();
  window.sessionStorage.clear();
});

describe("BookingWidget", () => {
  it("books a call from start to finish", async () => {
    show();
    await pickTime();
    expect(screen.getByRole("heading", { name: "Your details" })).toHaveFocus();
    await fillIn();
    await submit();

    expect(await screen.findByRole("heading", { name: "You're booked" })).toHaveFocus();
    expect(screen.getByText("visitor@example.com")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Google/ })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "Move or cancel the call" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/book\/manage#[a-f0-9]{48}$/),
    );

    const [, init] = requests("/discovery-call")[0] ?? [];
    const sent = JSON.parse(String(init?.body));
    expect(sent).toMatchObject({
      name: "Alex Kim",
      page: "/contact",
      hp: "",
      answers: { company: "Example Co", budget: "Not sure yet", summary: "A booking tool." },
    });
    expect(sent.request).toMatch(/^[a-f0-9]{36}$/);
    expect(mockTrack).toHaveBeenCalledWith("booking_completed", {
      type: "discovery-call",
      page: "/contact",
    });
  });

  it("points at the first thing to fix, and stops once it is", async () => {
    show();
    await pickTime();
    await submit();
    const name = screen.getByLabelText("Your name");
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription("Please tell us your name.");
    await userEvent.type(name, "Alex");
    expect(name).not.toHaveAttribute("aria-invalid");

    await userEvent.type(screen.getByLabelText("Email"), "alex@");
    await submit();
    expect(screen.getByLabelText("Email")).toHaveFocus();
    expect(screen.getByRole("alert")).toHaveTextContent("couldn't read that email address");
    expect(requests("/discovery-call")).toHaveLength(0);
  });

  it("shows what the service found next to its field", async () => {
    show();
    await pickTime();
    await fillIn("visitor@example.com", "https://spam.example");
    await submit();
    await waitFor(() => expect(screen.getByLabelText("Your name")).toHaveFocus());
    expect(screen.getByLabelText("Your name")).toHaveAccessibleDescription(
      "Enter your name without links or symbols.",
    );
  });

  it("goes back to the times when someone was faster, and keeps every answer", async () => {
    show();
    await pickTime();
    await fillIn("taken@example.com");
    await submit();

    expect(await screen.findByText(/Someone just took that time/)).toBeInTheDocument();
    // The lost time is gone from the same day.
    await waitFor(async () => expect(await freeTimes()).toHaveLength(2));
    const [time] = await freeTimes();
    await userEvent.click(time as HTMLElement);
    expect(screen.getByLabelText("Email")).toHaveValue("taken@example.com");
    expect(screen.getByLabelText("Budget range")).toHaveTextContent("Not sure yet");
  });

  it("offers email when booking closes meanwhile", async () => {
    show();
    await pickTime();
    await fillIn("closed@example.com");
    await submit();
    expect(await screen.findByText("Online booking isn't open right now")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Email us/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^mailto:support@byldiq\.com/),
    );
  });

  it("lets a visitor try again when the times can't be read", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("offline")); // the count
    fetchMock.mockRejectedValueOnce(new TypeError("offline"));
    show();
    expect(await screen.findByText(/We can't reach the calendar/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect((await screen.findAllByRole("button", { name: /times free/ })).length).toBeGreaterThan(
      0,
    );
  });

  it("asks which kind of call when there is more than one", async () => {
    show({ site: both });
    await userEvent.click(screen.getByRole("button", { name: /Technical review/ }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
    expect(screen.getByText(/We'll call you/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "All kinds of call" }));
    expect(screen.getByRole("button", { name: /Discovery call/ })).toBeInTheDocument();
  });

  it("opens one kind from its own link, and says so when it is gone", async () => {
    show({ site: both, only: "technical-review" });
    expect(screen.getByRole("heading", { name: "Technical review" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "All kinds of call" })).not.toBeInTheDocument();
  });

  it("explains an old link", () => {
    show({ site: both, only: "retired" });
    expect(screen.getByText(/isn't offered any more/)).toBeInTheDocument();
  });

  it("counts nothing for a browser that asks not to be tracked", async () => {
    Object.defineProperty(navigator, "doNotTrack", { value: "1", configurable: true });
    show();
    await pickTime();
    expect(requests("/step")).toHaveLength(0);
    Reflect.deleteProperty(navigator, "doNotTrack");
  });
});
