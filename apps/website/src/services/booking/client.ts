import { siteConfig } from "@/config/site";

import type { Booking, BookingReferral, BookingRequest, BookingTimes, NewBooking } from "./types";

/**
 * A problem the visitor can read. `field` names the input it belongs to
 * (`name`, `email`, `answers.<key>`, `guests` or `start`).
 */
export class BookingError extends Error {
  readonly code: string;
  readonly field?: string;

  constructor(message: string, code: string, field?: string) {
    super(message);
    this.name = "BookingError";
    this.code = code;
    this.field = field;
  }
}

interface Options {
  method?: "GET" | "POST";
  token?: string;
  body?: unknown;
}

async function request(path: string, { method = "GET", token, body }: Options = {}) {
  let response: Response;
  try {
    response = await fetch(`${siteConfig.booking.apiUrl}/api/public/${path}`, {
      method,
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        // In a header rather than the address, so it stays out of server logs.
        ...(token && { Authorization: `Booking ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new BookingError(
      "We can't reach the calendar right now. Check your connection and try again.",
      "OFFLINE",
    );
  }
  if (response.ok) return response;

  const problem = (await response.json().catch(() => null)) as {
    message?: string;
    code?: string;
    field?: string;
  } | null;
  throw new BookingError(
    problem?.message ??
      (response.status === 429
        ? "That was a lot of tries in a short time. Please wait a moment."
        : "Something went wrong on our side. Please try again."),
    problem?.code ?? String(response.status),
    problem?.field,
  );
}

async function data<T>(path: string, options?: Options): Promise<T> {
  const response = await request(path, options);
  return ((await response.json()) as { data: T }).data;
}

const site = () => `booking/${siteConfig.booking.site}`;

/** The booking service, as the browser uses it. */
export const bookingClient = {
  times: (type: string, from: string, to: string) =>
    data<BookingTimes>(`${site()}/${encodeURIComponent(type)}/times?from=${from}&to=${to}`),

  book: (type: string, { trap, requestId, openFor, referral, ...rest }: BookingRequest) =>
    data<NewBooking>(`${site()}/${encodeURIComponent(type)}`, {
      method: "POST",
      body: { ...rest, hp: trap, request: requestId, t: openFor, ref: referral },
    }),

  /** Counted for our own figures. Never worth telling the visitor about when it fails. */
  step: (name: "opened" | "picked", type: string, page: string, referral: BookingReferral) =>
    request(`${site()}/step`, { method: "POST", body: { name, type, page, ref: referral } }).then(
      () => undefined,
      () => undefined,
    ),

  mine: (token: string) => data<Booking>("booking-mine", { token }),

  myTimes: (token: string, from: string, to: string) =>
    data<BookingTimes>(`booking-mine/times?from=${from}&to=${to}`, { token }),

  /** The calendar file, for Apple Calendar and others. */
  invite: async (token: string) => (await request("booking-mine/invite", { token })).text(),

  move: (token: string, start: string, timezone: string) =>
    data<Booking>("booking-mine/move", { method: "POST", token, body: { start, timezone } }),

  cancel: (token: string, reason: string) =>
    data<Booking>("booking-mine/cancel", { method: "POST", token, body: { reason } }),
};

export type BookingClient = typeof bookingClient;
