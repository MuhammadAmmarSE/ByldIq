/**
 * Turns loaders into flat files (GIF, WebP, APNG, PNG) by stepping their real
 * CSS animations frame by frame in Chromium, so the files match the vectors
 * exactly and loop without a seam.
 */
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { markupFor } from "./loaders.mjs";

const run = promisify(execFile);
const SIZE = 240;
const PAD = 20;
const FPS = 25;
const CYCLE_MS = 2400;
const FRAMES = (CYCLE_MS / 1000) * FPS;

/**
 * Playwright is a dev dependency of the website; borrow it instead of adding a
 * second copy. Set CHROMIUM_PATH to use a browser Playwright didn't install.
 */
export function launchBrowser(repoRoot) {
  const { chromium } = createRequire(path.join(repoRoot, "apps/website/package.json"))(
    "playwright",
  );
  return chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
}

export async function captureFrames(browser, { loaders, css, theme, dir, scale = 1 }) {
  const page = await browser.newPage({
    viewport: { width: SIZE * loaders.length, height: SIZE },
    deviceScaleFactor: scale,
  });
  await page.setContent(
    `<style>${css}
     body{margin:0;display:flex}
     ${theme === "dark" ? ".byl{--byl-ink:#f7f7f8;--byl-accent:#6d7bff;--byl-quiet:#8f909c}" : ""}
     .cell{width:${SIZE}px;height:${SIZE}px;padding:${PAD}px;box-sizing:border-box;overflow:hidden}
     .cell .byl{width:100%;height:100%}</style>` +
      loaders.map((l) => `<div class="cell">${markupFor(l, `r-${l.id}`)}</div>`).join(""),
  );
  for (let i = 0; i < FRAMES; i += 1) {
    await page.evaluate(
      (t) => {
        for (const a of document.getAnimations()) {
          a.pause();
          a.currentTime = t;
        }
      },
      (i / FRAMES) * CYCLE_MS,
    );
    await page.screenshot({
      path: path.join(dir, `${theme}-${String(i).padStart(3, "0")}.png`),
      omitBackground: true,
    });
  }
  await page.close();
}

async function encode({ dir, theme, index, out, args, filter }) {
  const crop = `crop=${SIZE}:${SIZE}:${index * SIZE}:0`;
  await run("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    String(FPS),
    "-i",
    path.join(dir, `${theme}-%03d.png`),
    "-filter_complex",
    filter(crop),
    ...args,
    out,
  ]);
}

const GIF = (crop) =>
  `color=white:s=${SIZE}x${SIZE}:r=${FPS}[bg];[0]${crop}[fg];[bg][fg]overlay=shortest=1,split[a][b];` +
  `[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none`;

export async function renderAll({ repoRoot, outDir, loaders, css, stills }) {
  const browser = await launchBrowser(repoRoot);
  const dir = await mkdtemp(path.join(tmpdir(), "byl-frames-"));
  try {
    await Promise.all(
      ["gif", "webp", "apng", "png", "dark"].map((d) =>
        mkdir(path.join(outDir, d), { recursive: true }),
      ),
    );
    await Promise.all(
      ["light", "dark"].map((theme) => captureFrames(browser, { loaders, css, theme, dir })),
    );

    const jobs = loaders.flatMap((l, index) => {
      const at = (sub, ext) => path.join(outDir, sub, `${l.id}.${ext}`);
      const webp = [
        "-c:v",
        "libwebp_anim",
        "-lossless",
        "1",
        "-compression_level",
        "6",
        "-loop",
        "0",
      ];
      const alpha = (crop) => `${crop},format=rgba`;
      return [
        { theme: "light", index, out: at("gif", "gif"), filter: GIF, args: ["-loop", "0"] },
        { theme: "light", index, out: at("webp", "webp"), filter: alpha, args: webp },
        { theme: "dark", index, out: at("dark", "webp"), filter: alpha, args: webp },
        {
          theme: "light",
          index,
          out: at("apng", "apng"),
          filter: alpha,
          args: ["-f", "apng", "-plays", "0", "-pred", "mixed"],
        },
      ];
    });
    for (let i = 0; i < jobs.length; i += 4) {
      await Promise.all(jobs.slice(i, i + 4).map((job) => encode({ dir, ...job })));
    }

    const still = await browser.newPage({
      viewport: { width: SIZE, height: SIZE },
      deviceScaleFactor: 2,
    });
    await still.emulateMedia({ reducedMotion: "reduce" });
    for (const l of loaders) {
      await still.setContent(
        `<style>${css} body{margin:0;padding:${PAD}px}.byl{width:${SIZE - PAD * 2}px;height:${SIZE - PAD * 2}px}</style>${markupFor(l, "s")}`,
      );
      await still.screenshot({
        path: path.join(outDir, "png", `${l.id}.png`),
        omitBackground: true,
      });
    }
    await stills?.(browser);
  } finally {
    await browser.close();
    await rm(dir, { recursive: true, force: true });
  }
}

export async function writeText(file, text) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
}
