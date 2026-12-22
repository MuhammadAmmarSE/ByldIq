import type { Metadata } from "next";

import "./globals.css";
import type { FooterColumn } from "@/components/Footer";
import { PageShell } from "@/components/PageShell";
import { primaryNav, siteConfig } from "@/config/site";
// From each feature's data file, not its index: this layout is on every
// page, and an index also brings that feature's interactive components, with
// all their articles and case studies, into every visitor's download
// (it was 438 KB of script).
import { CASE_STUDIES } from "@/features/case-studies/data/case-studies";
import { FICTIONAL_COMPANIES } from "@/features/case-studies/data/fictional-companies";
import { DAVINCI_SPHERE } from "@/features/davinci-sphere/data/davinci-sphere";
import { POPULATED_CATEGORIES as KNOWLEDGE_CATEGORIES } from "@/features/knowledge/data/facets";
import { SOLUTIONS } from "@/features/solutions/data/solutions";
import { TECHNOLOGIES } from "@/features/technology/data/technologies";
import { fontVariables } from "@/lib/fonts";
import { jsonLdScriptProps, organizationJsonLd } from "@/lib/json-ld";
import { sharedOpenGraph } from "@/lib/metadata";
import { AppProviders } from "@/providers/AppProviders";
import type { NavItem } from "@/types/navigation";

const COMPANIES_BY_ID = new Map(FICTIONAL_COMPANIES.map((company) => [company.id, company]));

/**
 * The Solutions, Work, Technology, and Knowledge dropdowns are built here
 * (the Pages layer, which is allowed to depend on Features) rather than in
 * `config/site.ts` (Shared-layer config that `PageShell` reads) — see
 * `config/site.ts`'s comment.
 *
 * Knowledge's dropdown links to real, populated content only: categories
 * with at least one article, Learning Paths, and Playbooks. Whitepapers,
 * Videos, and Interactive Tutorials (CLAUDE.md Part 18 names all three)
 * deliberately aren't included — those routes exist
 * (`KnowledgeContentTypePlaceholder.docs.md`) but have zero real content
 * behind them, and putting an empty section in primary navigation next to
 * populated ones would misrepresent the collection. They're reachable
 * directly and will join this menu once real content exists.
 */
const navItems: NavItem[] = [
  {
    label: "Solutions",
    href: "/solutions",
    children: SOLUTIONS.map((solution) => ({
      label: solution.navLabel,
      href: `/solutions/${solution.slug}`,
    })),
  },
  {
    label: "Work",
    href: "/work",
    children: [
      { label: DAVINCI_SPHERE.name, href: DAVINCI_SPHERE.path },
      ...CASE_STUDIES.map((caseStudy) => ({
        label: COMPANIES_BY_ID.get(caseStudy.companyId)?.name ?? caseStudy.headline,
        href: `/work/${caseStudy.slug}`,
      })),
    ],
  },
  {
    label: "Technology",
    href: "/technology",
    children: TECHNOLOGIES.map((technology) => ({
      label: technology.name,
      href: `/technology/${technology.slug}`,
    })),
  },
  {
    label: "Knowledge",
    href: "/knowledge",
    children: [
      ...KNOWLEDGE_CATEGORIES.map((category) => ({
        label: category.label,
        href: `/knowledge/category/${category.slug}`,
      })),
      { label: "Learning Paths", href: "/knowledge/learning-paths" },
      { label: "Playbooks", href: "/knowledge/playbooks" },
    ],
  },
  ...primaryNav,
];

/**
 * CLAUDE.md Part 8: "Footer is a navigation hub." Every page links to the
 * main ones from here, so nothing depends on the menu's dropdowns alone.
 */
const footerColumns: FooterColumn[] = [
  {
    heading: "Solutions",
    items: SOLUTIONS.map((solution) => ({
      label: solution.navLabel,
      href: `/solutions/${solution.slug}`,
    })),
  },
  {
    heading: "Learn",
    items: [
      { label: "Knowledge Center", href: "/knowledge" },
      { label: "Learning paths", href: "/knowledge/learning-paths" },
      { label: "Playbooks", href: "/knowledge/playbooks" },
      { label: "Tutorials", href: "/knowledge/tutorials" },
      { label: "Technology guides", href: "/technology" },
      { label: "Compare technologies", href: "/technology/compare" },
    ],
  },
  {
    heading: "Company",
    items: [
      { label: "About", href: "/about" },
      { label: "Our work", href: "/work" },
      { label: DAVINCI_SPHERE.name, href: DAVINCI_SPHERE.path },
      { label: "Plan your product", href: "/buildpath" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  // No `alternates.canonical` here: a page without its own would inherit
  // it and tell search engines it is a copy of the homepage.
  openGraph: {
    ...sharedOpenGraph,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVariables} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col antialiased">
        <script {...jsonLdScriptProps(organizationJsonLd())} />
        <AppProviders>
          <PageShell navItems={navItems} footerColumns={footerColumns}>
            {children}
          </PageShell>
        </AppProviders>
      </body>
    </html>
  );
}
