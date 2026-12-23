import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { CASE_STUDIES } from "@/features/case-studies";
import { DAVINCI_SPHERE } from "@/features/davinci-sphere";
import {
  KNOWLEDGE_ARTICLES,
  LEARNING_PATHS,
  POPULATED_CATEGORIES as KNOWLEDGE_CATEGORIES,
  TUTORIALS,
} from "@/features/knowledge";
import { INDUSTRIES, SOLUTIONS } from "@/features/solutions";
import { POPULATED_CATEGORIES, TECHNOLOGIES } from "@/features/technology";
import { getBookingSite } from "@/services/booking/site";

/** Same as `BOOKING_REVALIDATE_SECONDS`; Next.js needs a literal here. */
export const revalidate = 300;

/**
 * Every page worth finding in a search engine, and nothing else.
 *
 * Left out on purpose, and marked `noindex` or canonicalized on the page
 * itself: search results, the filtered views of `/work`, content types
 * with nothing published yet, visitors' own BuildPath plans,
 * `/brand-motion`, one kind of call (`/book/<kind>`), a visitor's own call
 * (`/book/manage`), and the checklist view of an article.
 *
 * No `lastModified`: the content has no real edit dates, and stamping
 * every page with the build time teaches search engines to ignore the
 * field. `priority` and `changeFrequency` are ignored by Google anyway.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    "",
    "/buildpath",
    "/about",
    "/contact",
    // Without a calendar, /book says no more than /contact.
    ...((await getBookingSite()) ? ["/book"] : []),
    "/work",
    DAVINCI_SPHERE.path,
    ...CASE_STUDIES.map(({ slug }) => `/work/${slug}`),
    "/solutions",
    ...SOLUTIONS.map(({ slug }) => `/solutions/${slug}`),
    ...INDUSTRIES.map(({ slug }) => `/solutions/industry/${slug}`),
    "/technology",
    "/technology/compare",
    "/technology/decision-framework",
    ...TECHNOLOGIES.map(({ slug }) => `/technology/${slug}`),
    ...POPULATED_CATEGORIES.map(({ slug }) => `/technology/category/${slug}`),
    "/knowledge",
    "/knowledge/learning-paths",
    "/knowledge/playbooks",
    "/knowledge/tutorials",
    ...KNOWLEDGE_ARTICLES.map(({ slug }) => `/knowledge/${slug}`),
    ...KNOWLEDGE_CATEGORIES.map(({ slug }) => `/knowledge/category/${slug}`),
    ...LEARNING_PATHS.map(({ slug }) => `/knowledge/learning-paths/${slug}`),
    ...TUTORIALS.map(({ slug }) => `/knowledge/tutorials/${slug}`),
  ];

  return paths.map((path) => ({ url: `${siteConfig.url}${path}` }));
}
