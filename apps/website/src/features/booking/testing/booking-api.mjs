// A stand-in for the booking service, with made-up calls and no network. Unit
// tests and stories answer `fetch` with it; the browser tests serve it over
// HTTP (`e2e/booking-api-server.mjs`), which is why it is plain JavaScript.

const DAY = 86_400_000;

export const DISCOVERY_CALL = {
  slug: "discovery-call",
  name: "Discovery call",
  description: "A first conversation about what you're building.",
  agenda: ["Your goals", "What's in the way", "Sensible next steps"],
  minutes: 30,
  place: "google_meet",
  place_text: "Google Meet",
  guests: true,
  questions: [
    { key: "company", label: "Company", type: "text", required: true },
    { key: "website", label: "Website", type: "url", required: false },
    {
      key: "budget",
      label: "Budget range",
      type: "select",
      required: true,
      options: ["Under $20k", "$20k to $50k", "Not sure yet"],
    },
    { key: "summary", label: "Project summary", type: "long", required: true },
  ],
};

export const TECHNICAL_REVIEW = {
  ...DISCOVERY_CALL,
  slug: "technical-review",
  name: "Technical review",
  description: "A second opinion on a system you already have.",
  minutes: 60,
  place: "phone",
  place_text: "Phone call",
  guests: false,
  questions: [],
};

export const BOOKING_SITE = { open: true, host: "Sam Lee", types: [DISCOVERY_CALL] };

const LAST_DAY = 60;
/** Three times a day, every day from the day after tomorrow, in UTC. */
function freeSlots(from, to, taken) {
  const slots = [];
  const today = new Date().toISOString().slice(0, 10);
  for (let day = 2; day <= LAST_DAY; day += 1) {
    const date = new Date(Date.parse(today) + day * DAY).toISOString().slice(0, 10);
    if (date < from || date > to) continue;
    for (const time of ["15:00", "15:30", "16:00"]) {
      const slot = `${date}T${time}:00.000Z`;
      if (!taken.has(slot)) slots.push(slot);
    }
  }
  return {
    last_day: new Date(Date.parse(today) + LAST_DAY * DAY).toISOString().slice(0, 10),
    slots,
  };
}

const refuse = (status, code, message, field) => ({
  status,
  json: { ok: false, code, message, field },
});

/**
 * One booking service with its own memory. `types` are the kinds it offers.
 * Booking with these names or addresses goes wrong on purpose:
 * `taken@example.com` (someone was faster) and `closed@example.com`.
 */
export function createBookingApi({ types = [DISCOVERY_CALL] } = {}) {
  const bookings = new Map();
  const taken = new Set();
  let count = 0;

  function describe(booking) {
    const confirmed = booking.status === "confirmed";
    return {
      host: BOOKING_SITE.host,
      email: "hello@example.com",
      type: types.find(({ slug }) => slug === booking.slug),
      status: booking.status,
      over: false,
      start: booking.start,
      timezone: booking.timezone,
      name: booking.name,
      sent_to: booking.email,
      join_url: confirmed ? "https://meet.example.com/abc" : "",
      can_change: confirmed && booking.name !== "Too Late",
      cancelled_by: confirmed ? null : "guest",
      cancel_reason: "",
      calendar: confirmed
        ? {
            google: "https://calendar.google.com/calendar/render?action=TEMPLATE",
            outlook: "https://outlook.live.com/calendar/0/deeplink/compose",
          }
        : null,
    };
  }

  function mine(action, method, query, body, token) {
    const booking = bookings.get(token);
    if (!booking) return refuse(404, "NOT_FOUND", "We couldn't find that booking.");
    if (action === "times") {
      return { status: 200, json: { data: freeSlots(query.get("from"), query.get("to"), taken) } };
    }
    if (action === "invite") return { status: 200, text: "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n" };
    if (method === "POST" && action === "move") {
      taken.delete(booking.start);
      taken.add(body.start);
      Object.assign(booking, { start: body.start, timezone: body.timezone });
    }
    if (method === "POST" && action === "cancel") {
      taken.delete(booking.start);
      booking.status = "cancelled";
    }
    return { status: 200, json: { data: describe(booking) } };
  }

  function book(slug, body) {
    if (body.email === "closed@example.com") {
      return refuse(503, "CLOSED", "Online booking isn't open right now.");
    }
    if (body.email === "taken@example.com" || taken.has(body.start)) {
      taken.add(body.start);
      return refuse(409, "SLOT_TAKEN", "That time was just taken. Here are the times still free.");
    }
    if (/^https?:/.test(body.name)) {
      return refuse(400, "FIELD", "Enter your name without links or symbols.", "name");
    }
    count += 1;
    const token = count.toString(16).padStart(48, "0");
    bookings.set(token, { ...body, slug, status: "confirmed" });
    taken.add(body.start);
    return { status: 200, json: { data: { ...describe(bookings.get(token)), token } } };
  }

  /** What the service answers: `{ status, json }`, or `{ status, text }` for a file. */
  return function answer(method, url, body = {}, authorization = "") {
    const { pathname, searchParams } = new URL(url, "http://booking.example.com");
    const [area, ...rest] = pathname.replace("/api/public/", "").split("/");
    if (area === "booking-mine") {
      return mine(rest[0], method, searchParams, body, authorization.replace("Booking ", ""));
    }
    const [, slug, action] = rest;
    if (!slug) {
      // `/book/closed` shows what visitors see while nothing can be booked.
      const open = searchParams.get("type") !== "closed";
      return { status: 200, json: { data: { ...BOOKING_SITE, open, types: open ? types : [] } } };
    }
    if (slug === "step") return { status: 200, json: { data: {} } };
    if (action === "times") {
      return {
        status: 200,
        json: { data: freeSlots(searchParams.get("from"), searchParams.get("to"), taken) },
      };
    }
    return book(slug, body);
  };
}
