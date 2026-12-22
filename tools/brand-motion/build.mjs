#!/usr/bin/env node
/**
 * Builds the Byld IQ brand motion kit into ./kit.
 *
 *   node tools/brand-motion/build.mjs
 *   node tools/brand-motion/build.mjs --mark path/to/icon.svg --wordmark path/to/name.svg
 *
 * With no arguments it looks for the official files in apps/website/public/brand.
 * If the logo isn't there yet, the kit is built without the logo loaders.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import * as prettier from "prettier";

import { catalog, component } from "./src/component.mjs";
import { hero } from "./src/hero.mjs";
import { LOADERS, markupFor } from "./src/loaders.mjs";
import { logoLoaders, readMark } from "./src/logo.mjs";
import { page } from "./src/page.mjs";
import { launchBrowser, renderAll, writeText } from "./src/render.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");
const website = path.join(repoRoot, "apps/website");
const brand = path.join(website, "public/brand");
/** A folder holding this file was made by this build, so it's safe to replace. */
const KIT_FILE = "code/byldiq-loader.css";

const { values: args } = parseArgs({
  options: {
    mark: { type: "string" },
    wordmark: { type: "string" },
    /** Build somewhere else, leaving the kit and the website untouched. */
    out: { type: "string" },
    /** Also write a version of the page with no file links, for hosting on its own. */
    preview: { type: "string" },
  },
});

const out = args.out ?? path.join(here, "kit");

function stop(message) {
  console.error(message);
  process.exit(1);
}

// The build replaces the output folder, so never point it at someone's files.
if (existsSync(out)) {
  const found = await readdir(out);
  if (found.length && !existsSync(path.join(out, KIT_FILE)))
    stop(`${out} already has other files in it. Choose a new or empty folder.`);
}
if (spawnSync("ffmpeg", ["-version"]).error)
  stop("ffmpeg isn't installed, and the build needs it.");

const official = async (browser, given, name) => {
  if (given && !existsSync(given)) stop(`There is no file at ${given}.`);
  const file = given ?? path.join(brand, name);
  return existsSync(file) ? readMark(browser, file) : null;
};
const browser = await launchBrowser(repoRoot);
let mark;
let wordmark;
let problem;
try {
  mark = await official(browser, args.mark, "byldiq-icon-master-transparent.svg");
  wordmark = await official(browser, args.wordmark, "byldiq-wordmark.svg");
} catch (error) {
  problem = error.message;
}
await browser.close();
if (problem) stop(problem);

const fromLogo = mark ? logoLoaders(mark) : { loaders: [], css: "" };
const loaders = [...LOADERS, ...fromLogo.loaders];
const css = `${await readFile(path.join(here, "src/loaders.css"), "utf8")}${fromLogo.css}\n`;

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await renderAll({ repoRoot, outDir: out, loaders, css });

const sizes = {};
for (const { id } of loaders) {
  const size = async (file) => (await stat(path.join(out, file))).size;
  sizes[id] = {
    gif: await size(`gif/${id}.gif`),
    webp: await size(`webp/${id}.webp`),
    dark: await size(`dark/${id}.webp`),
    apng: await size(`apng/${id}.apng`),
  };
}

const { svg: heroArt } = await hero({
  mark,
  wordmark,
  nameFile: path.join(website, "src/features/homepage/arrival/name-outline.json"),
});
const write = (file, text) => writeText(path.join(out, file), text);
await write("index.html", await page({ loaders, css, heroArt, sizes, standalone: true }));
if (args.preview)
  await writeText(args.preview, await page({ loaders, css, heroArt, sizes, standalone: false }));
await write(KIT_FILE, css);

const formatted = async (file, text) =>
  prettier.format(text, { ...(await prettier.resolveConfig(file)), filepath: file });
const loaderFile = path.join(website, "src/components/ByldLoader/ByldLoader.tsx");
const loaderCode = await formatted(loaderFile, component({ loaders, css }));
await write("code/ByldLoader.tsx", loaderCode);
// The website uses the same component. A trial build (--out) leaves it alone.
if (!args.out) {
  const catalogFile = path.join(path.dirname(loaderFile), "ByldLoader.catalog.ts");
  await writeText(loaderFile, loaderCode);
  await writeText(catalogFile, await formatted(catalogFile, catalog({ loaders })));
}
await write(
  "code/byldiq-loader.html",
  `<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<title>Byld IQ loader markup</title>\n<link rel="stylesheet" href="byldiq-loader.css">\n` +
    loaders.map((l) => `\n<!-- ${l.title} -->\n${markupFor(l, l.id)}\n`).join("") +
    `</html>\n`,
);

console.log(`Built ${loaders.length} loaders in ${path.relative(process.cwd(), out) || "."}`);
if (!mark)
  console.log(
    `No official logo in ${path.relative(repoRoot, brand)}, so the logo loaders were left out.`,
  );
if (!wordmark)
  console.log(
    "No official wordmark, so the opening build sets the name in the site's heading font.",
  );
