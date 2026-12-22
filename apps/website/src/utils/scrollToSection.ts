/**
 * Takes the visitor to a section on this page: scrolls to it, moves focus
 * there (so keyboard and screen reader users arrive too), and puts it in
 * the address bar. Jumps instead of gliding when reduced motion is on.
 * Returns `false` when the section isn't on the page, so callers can let
 * the link behave normally.
 */
export function scrollToSection(id: string): boolean {
  const section = document.getElementById(id);
  if (!section) return false;

  // Before scrolling: the browser remembers where the page was at this
  // moment, which is where the Back button returns to.
  if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  section.focus({ preventScroll: true });
  return true;
}
