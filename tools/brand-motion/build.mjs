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

import { component } from "./src/component.mjs";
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
    out: { type: "string", default: path.join(here, "kit") },
    /** Also write a version of the page with no file links, for hosting on its own. */
    preview: { type: "string" },
  },
});

function stop(message) {
  console.error(message);
  process.exit(1);
}

// The build replaces the output folder, so never point it at someone's files.
if (existsSync(args.out)) {
  const found = await readdir(args.out);
  if (found.length && !existsSync(path.join(args.out, KIT_FILE)))
    stop(`${args.out} already has other files in it. Choose a new or empty folder.`);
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

await rm(args.out, { recursive: true, force: true });
await mkdir(args.out, { recursive: true });
await renderAll({ repoRoot, outDir: args.out, loaders, css });

const sizes = {};
for (const { id } of loaders) {
  const size = async (file) => (await stat(path.join(args.out, file))).size;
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
const write = (file, text) => writeText(path.join(args.out, file), text);
await write("index.html", await page({ loaders, css, heroArt, sizes, standalone: true }));
if (args.preview)
  await writeText(args.preview, await page({ loaders, css, heroArt, sizes, standalone: false }));
await write(KIT_FILE, css);
await write("code/ByldLoader.tsx", component({ loaders, css }));
await write(
  "code/byldiq-loader.html",
  `<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<title>Byld IQ loader markup</title>\n<link rel="stylesheet" href="byldiq-loader.css">\n` +
    loaders.map((l) => `\n<!-- ${l.title} -->\n${markupFor(l, l.id)}\n`).join("") +
    `</html>\n`,
);

console.log(`Built ${loaders.length} loaders in ${path.relative(process.cwd(), args.out) || "."}`);
if (!mark)
  console.log(
    `No official logo in ${path.relative(repoRoot, brand)}, so the logo loaders were left out.`,
  );
if (!wordmark)
  console.log(
    "No official wordmark, so the opening build sets the name in the site's heading font.",
  );
