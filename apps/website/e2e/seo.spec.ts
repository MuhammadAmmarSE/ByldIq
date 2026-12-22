import { expect, test, type APIRequestContext } from "@playwright/test";

const SITE = "https://www.byldiq.com";

/** What a crawler that doesn't run JavaScript sees. */
async function read(request: APIRequestContext, path: string) {
  const response = await request.get(path);
  const html = await response.text();
  const pick = (pattern: RegExp) => pattern.exec(html)?.[1];
  const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? "";

  return {
    status: response.status(),
    html,
    title: pick(/<title>([^<]*)<\/title>/),
    description: pick(/<meta name="description" content="([^"]*)"/),
    canonical: pick(/<link rel="canonical" href="([^"]*)"/),
    robots: pick(/<meta name="robots" content="([^"]*)"/),
    image: pick(/<meta property="og:image" content="([^"]*)"/),
    twitterImage: pick(/<meta name="twitter:image" content="([^"]*)"/),
    h1s: html.match(/<h1[\s>]/g)?.length ?? 0,
    mainWords: main
      .replace(/<script[\s\S]*?<\/script>/g, " ")
      .replace(/<[^>]+>/g, " ")
      .trim()
      .split(/\s+/).length,
  };
}

async function sitemapPaths(request: APIRequestContext) {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
  return { xml, urls, paths: urls.map((url) => url.replace(SITE, "") || "/") };
}

test("robots.txt and the sitemap use the real address", async ({ request }) => {
  const { xml, urls } = await sitemapPaths(request);
  expect(urls.length).toBeGreaterThan(50);
  expect(urls.every((url) => url.startsWith(SITE))).toBe(true);
  expect(new Set(urls).size).toBe(urls.length);
  expect(xml).not.toContain("localhost");

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

test("every page in the sitemap is complete, unique, and readable without JavaScript", async ({
  request,
}) => {
  const { paths } = await sitemapPaths(request);
  const pages = [];
  for (let index = 0; index < paths.length; index += 8) {
    const batch = paths.slice(index, index + 8);
    pages.push(
      ...(await Promise.all(batch.map(async (path) => ({ path, ...(await read(request, path)) })))),
    );
  }

  const problems: string[] = [];
  const titles = new Map<string, string>();
  for (const page of pages) {
    const report = (problem: string) => problems.push(`${page.path}: ${problem}`);
    const canonicalPath = (page.canonical ?? "").replace(SITE, "") || "/";

    if (page.status !== 200) report(`status ${page.status}`);
    if (page.robots?.includes("noindex")) report("noindex, but in the sitemap");
    if (!page.canonical?.startsWith(SITE) || canonicalPath !== page.path) {
      report(`canonical is ${page.canonical}`);
    }
    if (!page.title) report("no title");
    if (page.title && titles.has(page.title)) report(`same title as ${titles.get(page.title)}`);
    if (page.title) titles.set(page.title, page.path);
    if (!page.description || page.description.length < 50) report("description missing or thin");
    if (!page.image?.startsWith(SITE)) report(`og:image is ${page.image}`);
    if (!page.twitterImage?.startsWith(SITE)) report(`twitter:image is ${page.twitterImage}`);
    if (page.h1s !== 1) report(`${page.h1s} h1 headings`);
    if (page.mainWords < 40) report(`only ${page.mainWords} words inside <main>`);
    if (page.html.includes("localhost")) report("mentions localhost");
  }
  expect(problems).toEqual([]);
});

test("the sharing picture exists", async ({ request }) => {
  const response = await request.get("/og/byld-iq.png");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

test("pages with nothing to rank stay out of search results", async ({ request }) => {
  for (const path of [
    "/work/search",
    "/technology/search",
    "/knowledge/search",
    "/knowledge/whitepapers",
    "/knowledge/videos",
    "/buildpath/print",
    "/work/technology/next-js",
    "/work/industry/retail",
    "/work/business-problem/mvp-validation",
    "/brand-motion",
  ]) {
    const page = await read(request, path);
    expect(page.status, path).toBe(200);
    expect(page.robots, path).toContain("noindex");
  }
});

test("a playbook credits the article it repeats", async ({ request }) => {
  const page = await read(request, "/knowledge/playbooks/architecture-review-playbook");
  expect(page.canonical).toBe(`${SITE}/knowledge/architecture-review-playbook`);
});
