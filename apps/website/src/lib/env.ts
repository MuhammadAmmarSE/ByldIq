import { z } from "zod";

/**
 * Validated environment variables. Server and client schemas are kept
 * separate so a server-only secret can never accidentally end up in a
 * client schema (and therefore in the browser bundle).
 *
 * Next.js only inlines `NEXT_PUBLIC_*` vars when they're referenced as a
 * static `process.env.NEXT_PUBLIC_X` property access — do not destructure
 * or loop over `process.env` here, it breaks the inlining.
 */

/** The one address search engines should know the site by. */
const PRODUCTION_SITE_URL = "https://www.byldiq.com";

/**
 * Canonical links, the sitemap and structured data are all built from this.
 * A production build must never publish a localhost address, whether the
 * variable is missing or was copied from `.env.example`.
 */
export function resolveSiteUrl(value: string | undefined, nodeEnv: string | undefined) {
  const isLocal = !value || /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(value);
  return nodeEnv === "production" && isLocal ? PRODUCTION_SITE_URL : value;
}

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_BOOKING_API_URL: z
    .string()
    .regex(
      /^(https:\/\/[^/?#\s]+|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/,
      "must be an https:// address with nothing after the host name",
    )
    .optional(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),
  NEXT_PUBLIC_GA_ID: z.string().min(1).optional(),
  NEXT_PUBLIC_CLARITY_ID: z.string().min(1).optional(),
});

const parsedServerEnv = serverSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
});

const parsedClientEnv = clientSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV),
  // `|| undefined` so an empty line copied from `.env.example` means "not set".
  NEXT_PUBLIC_BOOKING_API_URL:
    process.env.NEXT_PUBLIC_BOOKING_API_URL?.replace(/\/+$/, "") || undefined,
  NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
  NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  NEXT_PUBLIC_GA_ID: process.env.NEXT_PUBLIC_GA_ID,
  NEXT_PUBLIC_CLARITY_ID: process.env.NEXT_PUBLIC_CLARITY_ID,
});

if (!parsedServerEnv.success) {
  throw new Error(`Invalid server environment variables: ${parsedServerEnv.error.message}`);
}

if (!parsedClientEnv.success) {
  throw new Error(`Invalid client environment variables: ${parsedClientEnv.error.message}`);
}

export const env = {
  ...parsedServerEnv.data,
  ...parsedClientEnv.data,
};
