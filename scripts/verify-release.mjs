import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const local = process.argv[2] === "--local";
const origin = local ? null : new URL(process.argv[2] ?? "https://robinren.me").origin;
const buildId = (await readFile(".next/BUILD_ID", "utf8")).trim();
assert(buildId, "Missing Next.js build ID");

// Check rendered structure so edits to the site's copy don't break releases.
const checks = [
  ["/", /\bid="weekend"/],
  ["/about", /href="mailto:/],
  ["/projects", /\bid="personal"[\s\S]*?<li\b/],
  ["/posts", /href="\/posts\/[^"]+"/],
  ["/photography", /<figure\b[\s\S]*?<img\b/],
  ["/feed", /<channel>[\s\S]*?<item>/, "xml"],
  ["/sitemap.xml", /<urlset\b[\s\S]*?<loc>https:\/\/robinren\.me\//, "xml"],
];

async function loadPage(path, type) {
  if (local) {
    const file = path === "/" ? "/index" : path;
    const suffix = type === "xml" ? "body" : "html";
    return readFile(`.next/server/app${file}.${suffix}`, "utf8");
  }
  const response = await fetch(new URL(path, origin), {
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
  assert(response.status === 200, `HTTP ${response.status}`);
  assert(response.headers.get("x-opennext") === "1", "Missing OpenNext header");
  const mime = response.headers.get("content-type")?.split(";")[0];
  assert(type === "xml" ? mime?.endsWith("xml") : mime === "text/html", `Expected ${type}`);
  return response.text();
}

function verifyThemeScript(html) {
  const beforeContent = html.split(/<(?:header|main)\b/i, 1)[0];
  const scripts = beforeContent.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
  const theme = [...scripts].find(([, attrs, code]) =>
    !/\s(?:src|async|defer|nomodule|type)\b/i.test(attrs) &&
    code.includes("localStorage") && code.includes("prefers-color-scheme")
  );
  assert(theme, "Missing synchronous theme script before page content");
  // next-themes serializes a function without the Worker's esbuild helpers.
  assert(!/\b__name\b/.test(theme[2]), "Theme script depends on Worker-only __name");
}

async function verify([path, marker, type = "html"]) {
  const html = await loadPage(path, type);
  if (type === "xml") {
    assert(marker.test(html), "Missing XML content");
    return;
  }
  assert(html.includes(buildId), "Build ID mismatch");
  verifyThemeScript(html);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  assert(/<h1\b/.test(main) && main.replace(/<[^>]+>/g, "").trim(), "Empty page");
  assert(marker.test(main), "Missing page content");
}

// Allow time for the Worker rollout, but require all pages to pass together.
const deadline = Date.now() + 90_000;
while (true) {
  const results = await Promise.allSettled(checks.map(verify));
  const failures = results.flatMap((result, i) => result.status === "rejected"
    ? [`${checks[i][0]} ${result.reason.message}`]
    : []);
  if (!failures.length) {
    console.log(`Verified ${checks.length} routes on ${origin ?? "disk"} at build ${buildId}`);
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
