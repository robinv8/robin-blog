import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { loadImage } from "@napi-rs/canvas";

const mode = process.argv[2];
assert(mode === "--local" || mode === "--live", "Usage: node scripts/verify-og.mjs --local | --live");
const live = mode === "--live";
const origin = "https://robinren.me";

async function load(path, mime) {
  if (!live) {
    if (mime === "image/jpeg") return readFile("public" + path);
    const file = path === "/" ? "/index" : decodeURIComponent(path);
    assert(!file.split("/").includes(".."), "Invalid local path");
    return readFile(".next/server/app" + file + (mime === "text/html" ? ".html" : ".body"));
  }
  const response = await fetch(origin + path, {
    headers: { "user-agent": "Twitterbot/1.0" },
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
  assert(response.status === 200, "HTTP " + response.status);
  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  assert(type === mime || (mime === "application/xml" && type === "text/xml"), "Expected " + mime);
  return Buffer.from(await response.arrayBuffer());
}

async function retry(path, check) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await check(path);
    } catch (error) {
      if (!live || attempt === 3) {
        const reason = error.code === "ERR_ASSERTION" ? error.message : error.code || error.name;
        throw new Error(path + ": " + reason);
      }
      await sleep(1000 * 2 ** attempt);
    }
  }
}

async function routes(path) {
  const xml = (await load(path, "application/xml")).toString();
  const pages = new Set();
  for (const [, loc] of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const url = new URL(loc);
    assert(url.origin === origin && !url.search && !url.hash, "Invalid sitemap URL");
    pages.add(url.pathname);
  }
  assert(pages.has("/") && pages.has("/posts"), "Missing sitemap pages");
  pages.add("/search");
  return pages;
}

function imagePath(html, path) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  assert(head, "Missing head");
  const tags = new Map();
  for (const [tag, type] of head.matchAll(/<(meta|link)\b[^>]*>/gi)) {
    const attrs = Object.fromEntries([...tag.matchAll(/\s([\w-]+)=(["'])(.*?)\2/g)]
      .map(([, name, , value]) => [name, value.trim()]));
    const link = type === "link";
    const key = link ? attrs.rel : attrs.property ?? attrs.name;
    if (link ? key !== "canonical" : !/^(og|twitter):/.test(key)) continue;
    assert(!tags.has(key), "Duplicate share tag");
    tags.set(key, link ? attrs.href : attrs.content);
  }
  const get = key => {
    assert(tags.get(key), "Missing " + key);
    return tags.get(key);
  };
  for (const key of ["canonical", "og:url"]) {
    assert(new URL(get(key)).href === origin + path, "Incorrect " + key);
  }
  assert(get("og:type") === (path.startsWith("/posts/") ? "article" : "website"), "Incorrect og:type");
  assert(get("twitter:card") === "summary_large_image", "Incorrect Twitter card");
  for (const key of ["title", "description", "image", "image:alt"]) {
    assert(get("twitter:" + key) === get("og:" + key), "Twitter and OG disagree on " + key);
  }
  assert(get("og:image:width") === "1200" && get("og:image:height") === "630", "Incorrect OG dimensions");
  assert(get("og:image:type") === "image/jpeg", "Incorrect OG image type");
  const image = get("og:image");
  assert(/^https:\/\/robinren\.me\/og\/[\w.-]+\.jpg$/.test(image), "Expected a local OG JPEG");
  return new URL(image).pathname;
}

async function verify(path) {
  const image = imagePath((await load(path, "text/html")).toString(), path);
  const bytes = await load(image, "image/jpeg");
  assert(bytes.length >= 3 && bytes.readUIntBE(0, 3) === 0xffd8ff, "Invalid JPEG");
  const { width, height } = await loadImage(bytes);
  assert(width === 1200 && height === 630, "Expected a 1200 × 630 image");
  return image;
}

const pages = await retry("/sitemap.xml", routes);
const queue = pages.values();
const owners = new Map();
async function worker() {
  for (const path of queue) {
    const image = await retry(path, verify);
    assert(!owners.has(image), path + " shares its image with " + owners.get(image));
    owners.set(image, path);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log("Verified OG and Twitter cards for " + owners.size + " routes on " + (live ? origin : "disk"));
