# TimePicker

A month of days, then the free times of the chosen one. Used to book a call
and to move one; the caller says where the times come from.

- `scope` — names the times in the query cache.
- `load(from, to)` — reads the free times between two days.
- `value` — the chosen time, when choosing and confirming are two steps.
- `near` — opens on this time's day without choosing it.

It opens on the first month that has times. The hour that repeats when the
clocks go back is told apart by its zone ("1:30 AM EDT", "1:30 AM EST").
