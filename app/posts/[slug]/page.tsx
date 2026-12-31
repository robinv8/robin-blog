import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTextContent } from "notion-utils";
import { getPostBlocks, getAllPosts } from "@/lib/notion";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";
import type { Post } from "@/schema/post";
import { getPostLang } from "@/lib/i18n";
import PostView from "./PostView";

type Props = {
  params: Promise<{ slug: string }>;
};

// Share the page fetch with the renderer when an article has no summary.
const getArticleBlocks = cache(getPostBlocks);

async function firstParagraph(id: string) {
  const { block } = await getArticleBlocks(id);
  for (const child of block[id]?.value?.content ?? []) {
    const paragraph = block[child]?.value;
    if (paragraph?.type !== "text" || paragraph.alive === false || paragraph.parent_id !== id) continue;
    const text = getTextContent(paragraph.properties?.title).replace(/\s+/g, " ").trim();
    if (!text || /^https?:\/\/\S+$/.test(text)) continue;
    const characters = Array.from(text);
    return characters.length > 160 ? characters.slice(0, 159).join("").trimEnd() + "…" : text;
  }
}

// 预渲染时非 ASCII 的动态参数会以 percent-encoded 形式传入，统一解码
function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const posts = (await getAllPosts({ onlyPost: true })) as Post[];
  const variants = posts?.filter((t) => t.slug === slug) || [];
  const post = variants.find((t) => getPostLang(t) === "zh") ?? variants[0];

  if (!post) {
    return { title: "Post not found" };
  }

  const lang = getPostLang(post);
  const title = post.title?.trim() || slug;
  const description = post.summary?.trim() || await firstParagraph(post.id) ||
    (lang === "en" ? `${title} by ${siteConfig.author}.` : `${siteConfig.author} 的文章《${title}》。`);
  return pageMetadata(`/posts/${encodeURIComponent(slug)}`, title, description, {
    lang,
    publishedTime: new Date(post.date).toISOString(),
  });
}

export default async function BlogPost({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const posts = (await getAllPosts({ onlyPost: true })) as Post[];
  // zh / en versions of an article share the same slug — collect all variants
  const variants = posts?.filter((t) => t.slug === slug) || [];

  if (variants.length === 0) {
    notFound();
  }

  const variantsWithBlocks = await Promise.all(
    variants.map(async (post) => ({
      post,
      recordMap: await getArticleBlocks(post.id),
    }))
  );

  // prev / next 按去重后的 slug 序列计算（中英同 slug 视为同一篇）
  const uniqueSlugs = Array.from(
    new Set(posts.map((p) => p.slug).filter(Boolean))
  ) as string[];
  const idx = uniqueSlugs.indexOf(slug);
  const newerSlug = idx > 0 ? uniqueSlugs[idx - 1] : null;
  const olderSlug = idx >= 0 && idx < uniqueSlugs.length - 1 ? uniqueSlugs[idx + 1] : null;
  const summaryOf = (s: string | null) => {
    if (!s) return null;
    const matches = posts.filter((t) => t.slug === s);
    if (!matches.length) return null;
    const zh = matches.find((t) => getPostLang(t) === "zh") ?? matches[0];
    const en = matches.find((t) => getPostLang(t) === "en") ?? zh;
    return { slug: s, title: { zh: zh.title ?? "", en: en.title ?? "" } };
  };

  return (
    <PostView
      variants={variantsWithBlocks}
      newerPost={summaryOf(newerSlug)}
      olderPost={summaryOf(olderSlug)}
    />
  );
}

// Generate static params for cleaner SSG (dedupe: zh/en share one slug)
export async function generateStaticParams() {
  const posts = (await getAllPosts({ onlyPost: true })) as Post[];
  const slugs = new Set<string>();
  posts?.forEach((post) => post.slug && slugs.add(post.slug));
  return Array.from(slugs).map((slug) => ({ slug }));
}
