# BookingCard

The "Book a call" card on `/contact`. **It is a placeholder**: no booking
service is connected yet.

## Connecting Calendly or similar

Set one variable where the site is built (Vercel → Settings → Environment
Variables), then redeploy:

```
NEXT_PUBLIC_BOOKING_URL=https://…
```

It must start with `https://`; anything else stops the build with a message.
The card then says "Pick a time that suits you" and opens that page in a new
tab. No code change is needed for a link.

To embed a calendar in the page instead, replace the button in
`BookingCard.tsx`. Keep the link as a fallback for visitors who block embeds.

## Until then

The card says online booking is coming soon and opens an email to the inbox
in `siteConfig.contactEmail`, with a short form to fill in. It never shows
made-up times.
