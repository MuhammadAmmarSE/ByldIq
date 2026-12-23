/**
 * The link in our emails is `/book/manage#<token>`. A browser never sends the
 * part after `#` to a server, but scripts on the page can read it, so it is
 * taken out of the address before anything else runs and kept for this tab
 * only. A reload still works; a shared address no longer opens the call.
 */
const KEY = "byldiq:booking";
const TOKEN = /^#([a-f0-9]{48})$/;

/** Runs in the page's HTML, ahead of every other script. Keep it in step with `takeToken`. */
export const PRIVATE_LINK_SCRIPT = `(function(){try{var m=/^#([a-f0-9]{48})$/.exec(location.hash);if(m){sessionStorage.setItem(${JSON.stringify(KEY)},m[1]);history.replaceState(history.state,"",location.pathname+location.search)}}catch(e){}})()`;

/** The token of the visitor's own call, or `""` when they didn't come from their link. */
export function takeToken(): string {
  const fromLink = TOKEN.exec(window.location.hash)?.[1];
  if (fromLink) {
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname + window.location.search,
    );
  }
  try {
    if (fromLink) window.sessionStorage.setItem(KEY, fromLink);
    return fromLink ?? window.sessionStorage.getItem(KEY) ?? "";
  } catch {
    // Storage is blocked: the link works for as long as this page is open.
    return fromLink ?? "";
  }
}
