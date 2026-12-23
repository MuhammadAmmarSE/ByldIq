# BookingCard

"Ask for a call" on `/contact` and `/book`: it opens an email to the inbox in
`siteConfig.contactEmail` with a short form to fill in.

It is the fallback for the calendar in `features/booking`. The pages show the
calendar when something can be booked, and this card when nothing can: online
booking isn't set up, is switched off, or can't be reached. It never shows
made-up times.
