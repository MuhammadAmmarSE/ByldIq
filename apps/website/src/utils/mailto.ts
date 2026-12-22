import { siteConfig } from "@/config/site";

/**
 * Some mail apps silently ignore a link longer than about 2,000 characters,
 * so a long message is cut at a line and says so.
 */
const MAX_LENGTH = 1800;
const CUT_NOTE = "\n\n(Shortened to fit this email.)";

/** An email link to the Byld IQ inbox, with an optional subject and message already filled in. */
export function mailto({ subject, body }: { subject?: string; body?: string } = {}) {
  const build = (message?: string) => {
    const query = [
      subject && `subject=${encodeURIComponent(subject)}`,
      message && `body=${encodeURIComponent(message.replace(/\r?\n/g, "\r\n"))}`,
    ].filter(Boolean);
    return `mailto:${siteConfig.contactEmail}${query.length > 0 ? `?${query.join("&")}` : ""}`;
  };

  const full = build(body);
  if (!body || full.length <= MAX_LENGTH) return full;

  const lines = body.split("\n");
  while (lines.length > 1 && build(lines.join("\n") + CUT_NOTE).length > MAX_LENGTH) lines.pop();
  // One very long line: cut by whole characters, so an emoji is never split.
  let characters = Array.from(lines.join("\n"));
  while (characters.length > 0 && build(characters.join("") + CUT_NOTE).length > MAX_LENGTH) {
    characters = characters.slice(0, Math.floor(characters.length * 0.9));
  }
  return build(characters.join("") + CUT_NOTE);
}
