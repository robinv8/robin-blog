import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { loadEnvConfig } from "@next/env";
import { createCanvas, GlobalFonts, loadImage, type Image, type SKRSContext2D } from "@napi-rs/canvas";
import { paintDisplay } from "../app/components/weekendDisplay";
import { albumTitle, pageTitles } from "../content/pageTitles";
import { formatDate } from "../lib/date";
import { postsForLang, translatedPosts, postPath } from "../lib/i18n";
import { getAllTagsFromPosts } from "../lib/tags";

const W = 1200, H = 630;
const ink = "#26231f", muted = "#655846", accent = "#ad421b";
const resolveModule = createRequire(import.meta.url).resolve;
const fonts = {
  Song: "noto-serif-sc/600SemiBold/NotoSerifSC_600SemiBold.ttf",
  Roman: "lora/500Medium/Lora_500Medium.ttf",
  Cursive: "lora/400Regular_Italic/Lora_400Regular_Italic.ttf",
};
for (const [name, path] of Object.entries(fonts)) {
  if (!GlobalFonts.registerFromPath(resolveModule("@expo-google-fonts/" + path), name))
    throw new Error("Missing share card font: " + name);
}

const sections = {
  "/en": ["weekend-couple", "Code, side projects and everyday life."],
  "/": ["weekend-couple", "写代码，做产品，也记录生活。"],
  "/about": ["coffee", "写了十多年代码，也喜欢骑车、做咖啡。"],
  "/projects": ["printer", "从软件到小硬件，都是自己想用的东西。"],
  "/posts": ["typewriter", "写写做产品的过程，也记下生活里的小事。"],
  "/photography": ["darkroom-camera", "同一张照片，看看原片和成片。"],
  "/books": ["coffee", "最近在读的书。"],
  "/friends": ["weekend-couple", "去朋友们的个人主页逛逛。"],
  "/search": ["typewriter", "搜搜站里写过的文章。"],
  "/tags": ["typewriter", "挑一个话题，看看相关的文章。"],
} as const;

type Card = { path: string; title: string; date?: string; cover?: Image; tag?: boolean };
const art = new Map<string, Image>();
async function illustration(name: string) {
  if (!art.has(name)) art.set(name, await loadImage(await readFile("public/" + name + ".webp")));
  return art.get(name)!;
}

// Keep words intact across Chinese and Latin text.
const words = new Intl.Segmenter("zh", { granularity: "word" });
function wrap(g: SKRSContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const { segment: word } of words.segment(text)) {
    if (line && g.measureText(line + word).width > max && !/^[，。？！：」）]/.test(word)) {
      lines.push(line.trimEnd());
      line = "";
    }
    if (line || word.trim()) line += word;
  }
  return [...lines, line.trim()];
}

async function render({ path, title, date, cover, tag }: Card) {
  const canvas = createCanvas(W, H);
  const g = canvas.getContext("2d");
  g.imageSmoothingQuality = "high";
  if (cover) {
    const scale = Math.max(W / cover.width, H / cover.height);
    const w = cover.width * scale, h = cover.height * scale;
    g.drawImage(cover, (W-w)/2, (H-h)/2, w, h);
    return canvas.encode("jpeg", 92);
  }
  const home = path === "/" || path === "/en";
  const section = sections[path as keyof typeof sections];
  const fallback = tag ? "/tags" : path.startsWith("/photography/") ? "/photography" : "/posts";
  const [artwork, description] = section ?? sections[fallback];
  const name = date && /咖啡|coffee/i.test(title) ? "coffee"
    : date && /照片|摄影|相机/.test(title) ? "darkroom-camera" : artwork;
  const photo = name === "darkroom-camera";
  const bg = g.createRadialGradient(925, 300, 24, 925, 300, 710);
  bg.addColorStop(0, photo ? "#f1c18f" : "#f5ce97");
  bg.addColorStop(1, "#faf6ec");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  g.textBaseline = "middle";
  const type = (txt: string, x: number, y: number, size: number, color=ink, face="Roman, Song") => {
    g.fillStyle = color;
    g.font = size + "px " + face;
    g.fillText(txt, x, y);
  };

  g.fillStyle = accent;
  g.beginPath();
  g.arc(87, 86, 9, 0, Math.PI * 2);
  g.fill();
  type("robinren.me", 112, 85, 30);
  const isPost = !!date;
  if (home) {
    type("Robin", 71, 266, 108);
    type("Ren", 71 + g.measureText("Robin").width + 22, 266, 108, ink, "Cursive");
  } else {
    const max = isPost ? 642 : 536;
    let size = section ? 108 : 78;
    let lines: string[];
    do {
      g.font = size + "px Roman, Song";
      lines = wrap(g, title, max);
      const full = lines.length <= 3 && lines.every(line => g.measureText(line).width <= max + 18);
      if (full && (lines.length === 1 || g.measureText(lines.at(-1)!).width > max * 0.36)) break;
      if (size === 32) break;
      size -= 2;
    } while (size >= 32);
    // Tighten the measure if that balances the lines without adding a new one.
    if (lines.length > 1) {
      for (let limit = max - 12; limit > max * .48; limit -= 12) {
        const shorter = wrap(g, title, limit);
        if (shorter.length > lines.length) break;
        lines = shorter;
      }
    }
    const center = isPost ? 304 : 260;
    const step = size * 1.31;
    lines.slice(0, 3).forEach((line, i) => {
      const visible = i === 2 && lines.length > 3 ? line.slice(0, -1) + "…" : line;
      g.fillStyle = ink;
      g.fillText(visible, 74, center + (i - (Math.min(lines.length, 3) - 1) / 2) * step, max + 22);
    });
  }
  if (!isPost) {
    g.font = "29px Roman, Song";
    const desc = tag ? "这个话题下的文章" : description;
    wrap(g, desc, 565).forEach((line,i) => type(line, 78, 381 + 44*i, 29, muted));
  }
  g.fillStyle = "#d3c4ae";
  g.fillRect(78, 493, W - 156, 2);
  type(home ? "Founding Engineer" : "Robin Ren", 78, 550, 32, ink, "Cursive");
  const label = date?.replaceAll("-", ".") ?? (tag ? "标签" : home ? "Hangzhou, China" : pageTitles[path as keyof typeof pageTitles].en);
  g.textAlign = "right";
  type(label, W-78, 550, 28, accent);
  const img = await illustration(name);
  const w = Math.min(isPost ? 365 : home ? 552 : 486, 372 * img.width / img.height);
  const h = w * img.height / img.width;
  const x = (isPost ? 935 : 882) - w/2, y = 281 - h/2;
  g.shadowColor = "#56392045";
  g.shadowBlur = 20;
  g.shadowOffsetY = 15;
  g.drawImage(img, x, y, w, h);
  if (name === "weekend-couple") {
    const display = createCanvas(512,128);
    paintDisplay(display.getContext("2d") as unknown as CanvasRenderingContext2D, false, "08:30", 0);
    g.drawImage(display, x + w*.129, y + h*.697, w*.485, w*.485/4);
  }
  return canvas.encode("jpeg", 92);
}

// Never embed expiring links in metadata. Only fetch images from known hosts;
// a missing file, expired URL or invalid response falls back to a title card.
async function readCover(source: string | null | undefined, origin: string) {
  if (!source) return;
  try {
    const url = new URL(source, origin);
    let file: Buffer;
    if (url.origin === origin) {
      if (!/^\/[\w./-]+\.(webp|jpe?g|png)$/i.test(url.pathname)) return;
      file = await readFile("public" + url.pathname);
    } else {
      if (url.protocol !== "https:" || !/^(www\.notion\.so|images\.unsplash\.com|prod-files-secure\.s3\.us-west-2\.amazonaws\.com|s3\.us-west-2\.amazonaws\.com|images\.robinren\.me)$/.test(url.host)) return;
      const response = await fetch(url, { signal: AbortSignal.timeout(8500), redirect: "error" });
      if (!response.ok || !/^image\/(webp|jpe?g|png)/.test(response.headers.get("content-type") ?? "")) return;
      file = Buffer.from(await response.arrayBuffer());
    }
    if (file.length > 15 * 1024 * 1024) return;
    const img = await loadImage(file);
    if (img.width >= 300 && img.height >= 150) return img;
  } catch {
    return;
  }
}

async function main() {
  loadEnvConfig(process.cwd(), process.env.NODE_ENV === "development");
  const { siteConfig } = await import("../site.config");
  const { getAllPosts } = await import("../lib/notion/getAllPosts");
  const posts = await getAllPosts({ onlyPost: true }) ?? [];
  const albums = await getAllPosts({ onlyPhotography: true }) ?? [];
  const index: Record<string, string> = {};
  await mkdir("public/og", { recursive: true });
  await mkdir("lib/generated", { recursive: true });
  async function save(card: Card) {
    const jpeg = await render(card);
    const id = createHash("sha256").update(card.path).update(jpeg).digest("hex").slice(0,16);
    const slug = card.path.split("/")[1] || "home";
    const dest = "/og/" + slug + "-" + id + ".jpg";
    await writeFile("public" + dest, jpeg);
    index[card.path] = dest;
  }

  await save({path:"/", title:siteConfig.title});
  await save({path:"/en", title:siteConfig.title});
  for (const [path, label] of Object.entries(pageTitles)) await save({path,title:label.zh});
  await save({
    path: "/projects/chupian",
    title: "出片的创作记录",
    cover: await loadImage(await readFile("content/prints/boardwalk_after.jpg")),
  });
  for (const tag of Object.keys(getAllTagsFromPosts(posts))) {
    if (tag.trim()) await save({path:"/tags/" + encodeURIComponent(tag), title:"#"+tag, tag:true});
  }
  for (const post of [...postsForLang(posts, "zh"), ...postsForLang(albums, "zh"), ...translatedPosts(posts)]) {
    const album = post.type?.[0]?.toLowerCase() === "photography";
    const path = album ? "/photography/" + encodeURIComponent(post.slug ?? post.id) : postPath(post);
    const title = album ? albumTitle(post.title).zh : post.title ?? siteConfig.title;
    const cover = await readCover(post.page_cover, siteConfig.link);
    if (post.page_cover) console.log("[og]", path, cover ? "cover" : "unavailable cover, using title");
    await save({path, title, cover, date:formatDate(post.date)});
  }
  await writeFile("lib/generated/og.json", JSON.stringify(index, null, 2) + "\n");
  console.log("[og] Generated", Object.keys(index).length, "share images");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
