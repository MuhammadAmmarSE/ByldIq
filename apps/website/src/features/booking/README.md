# Booking

Visitors choose a time for a call, tell us about it and get an invite. Later
they can move or cancel it from the private link in their email.

| Route          | What it is                                                                   |
| -------------- | ---------------------------------------------------------------------------- |
| `/contact`     | The calendar, next to the email address                                      |
| `/book`        | The calendar on its own, for links                                           |
| `/book/<kind>` | One kind of call, including kinds left out of the list. Not indexed          |
| `/book/manage` | One person's own call. The email links here: `?to=move#…`, `#…`. Not indexed |

## Turning it on

One variable, in `apps/website/.env.production`, used by production builds:

```
NEXT_PUBLIC_BOOKING_API_URL=https://admin-api.byldiq.com
```

The same variable set in Vercel (Settings → Environment Variables) takes its
place at the next build. It is the address of the API that keeps the calendar. Everything else is set
up there, not here: the kinds of call, hours, questions, wording and emails.
The site is known to it as `byldiq` (`siteConfig.booking.site`), and only this
site's own origin may call it from a browser.

While the variable is empty, or nothing can be booked, the pages show
`contact/BookingCard`, which asks for times by email. Opening or closing
booking reaches the pages within five minutes, without a deploy.

## How it fits together

```
app/contact, app/book            read what can be booked, on the server (ISR, 5 min)
└── BookingWidget                useBookingFlow: kind → time → details → booked
    ├── TimePicker               browser only; useFreeTimes reads one month at a time
    │   ├── MonthGrid            the days, as one tab stop
    │   └── TimeZoneSelect
    ├── BookingForm              the questions come from the service; validate.ts
    └── BookingConfirmation
app/book/manage
└── ManageCall                   CallDetails, MoveCall, CancelCall
services/booking                 client.ts (browser), site.ts (server), types.ts
```

- **Times** arrive in UTC and are shown in the visitor's own zone, which they
  can change. They are read live, again after 30 seconds, and at once when
  someone else was faster. What was typed is always kept.
- **Checks** in `validate.ts` only save a round trip. The service checks
  everything again and names the field to fix.
- **A retry never books twice**: the form sends one random id until it gets
  through.

## Privacy

- The part of the private link after `#` never reaches a server. It is taken
  out of the address by the page's first script, before analytics can read it,
  and kept in `sessionStorage` for that tab.
- What a visitor types is never sent to analytics, and the widget is left out
  of session recordings (`privacy.ts`).
- Opening the calendar and picking a time are counted with a random id that
  lasts as long as the tab. A browser that sends Do Not Track or Global
  Privacy Control is not counted.

## Testing

`testing/booking-api.mjs` is a stand-in for the service, used by unit tests,
stories and the browser tests (`e2e/booking.spec.ts`, which serve it on port 4100). No test talks to the real calendar.
