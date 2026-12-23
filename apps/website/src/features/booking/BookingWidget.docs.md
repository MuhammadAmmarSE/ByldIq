# BookingWidget

Books a call on one card: choose a time, tell us about it, done. See
`README.md` for the service behind it.

```tsx
const site = await getBookingSite(); // server
return site ? <BookingWidget site={site} /> : <BookingCard />;
```

- `site` — what can be booked. Never render the widget without it.
- `only` — offer one kind of call. An unknown one is explained, and the
  visitor chooses from what there is.

## Accessibility

- The month is an ARIA grid with one tab stop: arrows move by day and week,
  Home and End within a week, Page Up and Page Down by month.
- Each step moves the focus to its heading. A problem moves it to the field.
- A day says how many times it has free. A day without any stays readable but
  can't be chosen.

## Performance

The calendar itself loads after the page, in the browser: days and times
depend on the visitor's clock. A skeleton of the same size holds its place.
