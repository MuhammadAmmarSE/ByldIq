import { createBookingApi } from "./booking-api.mjs";

/** `fetch`, answered by a booking service of its own. For unit tests and stories. */
export function fakeBookingFetch(options?: Parameters<typeof createBookingApi>[0]): typeof fetch {
  const answer = createBookingApi(options);
  return async (input, init) => {
    const { status, json, text } = answer(
      init?.method ?? "GET",
      String(input),
      init?.body ? JSON.parse(String(init.body)) : undefined,
      new Headers(init?.headers).get("Authorization") ?? "",
    ) as { status: number; json?: unknown; text?: string };
    return new Response(text ?? JSON.stringify(json), { status });
  };
}

/** Answers the page's own `fetch` until the returned function runs. Stories use it in `beforeEach`. */
export function installFakeBookingApi(...args: Parameters<typeof fakeBookingFetch>) {
  const real = window.fetch;
  const fake = fakeBookingFetch(...args);
  window.fetch = (input, init) =>
    String(input).includes("/api/public/booking") ? fake(input, init) : real(input, init);
  return () => {
    window.fetch = real;
  };
}
