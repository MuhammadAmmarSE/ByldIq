# ManageCall

One person's own call, for `/book/manage`: see it, join it, add it to a
calendar, move it, cancel it. It takes no props; the private link decides
which call it is (`private-link.ts`).

- `?to=move` and `?to=cancel` open that step, once.
- Too close to the call to change it: it offers an email address instead.
- The meeting link is made a moment after booking, so the page looks again
  every 15 seconds until it is there.
- No link, or one that no longer works: it says where to find it.
