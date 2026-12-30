import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const local = process.argv[2] === "--local";
const origin = local ? null : new URL(process.argv[2] ?? "https://robinren.me").origin;
const buildId = (await readFile(".next/BUILD_ID", "utf8")).trim();
assert(buildId, "Missing Next.js build ID");

// Check rendered structure so edits to the site's copy don't break releases.
const pages = [
  ["/", /\bid="weekend"/],
  ["/about", /href="mailto:/],
  ["/projects", /\bid="personal"[\s\S]*?<li\b/],
  ["/posts", /href="\/posts\/[^"]+"/],
  ["/photography", /<figure\b[\s\S]*?<img\b/],
];

async function loadPage(path) {
  if (local) {
    const file = path === "/" ? "/index" : path;
    return readFile(`.next/server/app${file}.html`, "utf8");
  }
  const response = await fetch(new URL(path, origin), {
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(response.headers.get("x-opennext") === "1", "Missing OpenNext header");
  assert(response.headers.get("content-type")?.startsWith("text/html"), "Expected HTML");
  return response.text();
}

async function verify([path, marker]) {
  const html = await loadPage(path);
  assert(html.includes(buildId), "Build ID mismatch");
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  assert(/<h1\b/.test(main) && main.replace(/<[^>]+>/g, "").trim(), "Empty page");
  assert(marker.test(main), "Missing page content");
}

// Allow time for the Worker rollout, but require all pages to pass together.
const deadline = Date.now() + 90_000;
while (true) {
  const results = await Promise.allSettled(pages.map(verify));
  const failures = results.flatMap((result, i) => result.status === "rejected"
    ? [`${pages[i][0]} ${result.reason.message}`]
    : []);
  if (!failures.length) {
    console.log(`Verified ${pages.length} pages on ${origin ?? "disk"} at build ${buildId}`);
    break;
  }
  console.warn(failures.join(", "));
  if (local || Date.now() + 5_000 > deadline) {
    console.error(`Could not verify build ${buildId} on ${origin ?? "disk"}`);
    process.exitCode = 1;
    break;
  }
  await sleep(5_000);
}
