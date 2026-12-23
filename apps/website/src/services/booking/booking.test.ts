import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { config } = vi.hoisted(() => ({
  config: { booking: { apiUrl: "https://api.example.com", site: "byldiq" } },
}));
vi.mock("@/config/site", () => ({ siteConfig: config }));

import { bookingClient } from "./client";
import { getBookingSite } from "./site";

const fetchMock = vi.fn<typeof fetch>();
const answer = (status: number, body: unknown) =>
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));

beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  config.booking.apiUrl = "https://api.example.com";
});

describe("bookingClient", () => {
  it("sends the private token in a header, never in the address", async () => {
    answer(200, { data: {} });
    await bookingClient.mine("secret");
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("https://api.example.com/api/public/booking-mine");
    expect(init?.headers).toEqual({ Authorization: "Booking secret" });
  });

  it("passes on the service's own words, code and field", async () => {
    answer(400, { message: "Enter your name.", code: "FIELD", field: "name" });
    await expect(bookingClient.mine("x")).rejects.toMatchObject({
      message: "Enter your name.",
      code: "FIELD",
      field: "name",
    });
  });

  it("explains a lost connection and an unreadable answer", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(bookingClient.mine("x")).rejects.toMatchObject({ code: "OFFLINE" });
    fetchMock.mockResolvedValueOnce(new Response("<html>", { status: 502 }));
    await expect(bookingClient.mine("x")).rejects.toThrow(/went wrong on our side/);
  });

  it("never lets a failed count reach the visitor", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const referral = { visitor: "v", source: "", medium: "", campaign: "" };
    await expect(bookingClient.step("opened", "a", "/book", referral)).resolves.toBeUndefined();
  });
});

describe("getBookingSite", () => {
  const site = { open: true, host: "Sam Lee", types: [{ slug: "discovery-call" }] };

  it("reads what can be booked, and one kind when asked", async () => {
    answer(200, { data: site });
    expect(await getBookingSite("technical-review")).toEqual(site);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      "https://api.example.com/api/public/booking/byldiq?type=technical-review",
    );
  });

  it("is null when booking is closed, refused, broken or out of reach", async () => {
    answer(200, { data: { ...site, open: false, types: [] } });
    expect(await getBookingSite()).toBeNull();
    answer(404, { message: "Not found." });
    expect(await getBookingSite()).toBeNull();
    fetchMock.mockResolvedValueOnce(new Response("<html>"));
    expect(await getBookingSite()).toBeNull();
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect(await getBookingSite()).toBeNull();
  });

  it("asks nobody when no address is set", async () => {
    config.booking.apiUrl = "";
    expect(await getBookingSite()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
