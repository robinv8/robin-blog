import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTextContent } from "notion-utils";
import { getPostBlocks, getAllPosts } from "@/lib/notion";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/site.config";
import { ArticleSchema } from "@/app/components/StructuredData";
import { getPostLang, postPath, postsForLang, translatedPosts, type Lang } from "@/lib/i18n";
import PostView from "./PostView";

export type Props = {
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

const article = cache(async (slug: string, lang: Lang) => {
  const posts = await getAllPosts({ onlyPost: true }) ?? [];
  const localized = lang === "en" ? translatedPosts(posts) : postsForLang(posts, "zh");
  const index = localized.findIndex(post => post.slug === slug);
  const post = localized[index];
  if (!post) notFound();
  // Keep old Chinese permalinks usable even if the original was removed.
  const path = postPath(post);
  const sibling = posts.find(p => p.slug === slug && getPostLang(p) !== getPostLang(post));
  const title = post.title?.trim() || slug;
  const description = post.summary?.trim() || await firstParagraph(post.id) ||
    (lang === "en" ? `${title} by ${siteConfig.author}.` : `${siteConfig.author} 的文章《${title}》。`);
  const adjacent = (i: number) => {
    const target = localized[i];
    return target ? { href: postPath(target), title: target.title ?? "" } : null;
  };
  return {
    post, path, title, description,
    translation: sibling ? postPath(sibling) : null,
    olderPost: adjacent(index + 1),
    newerPost: adjacent(index - 1),
  };
});

export async function articleMetadata({ params }: Props, lang: Lang): Promise<Metadata> {
  const { post, path, title, description, translation } = await article(decodeSlug((await params).slug), lang);
  return pageMetadata(path, title, description, {
    lang, bilingual: !!translation,
    publishedTime: new Date(post.date).toISOString(),
  });
}

export async function renderArticle({ params }: Props, lang: Lang) {
  const { post, path, description, translation, newerPost, olderPost } = await article(decodeSlug((await params).slug), lang);
  const recordMap = await getArticleBlocks(post.id);
  return (
    <>
      <ArticleSchema post={post} description={description} path={path} lang={lang} />
      <PostView post={post} recordMap={recordMap} translation={translation} newerPost={newerPost} olderPost={olderPost} />
    </>
  );
}

export async function articleParams(lang: Lang) {
  const posts = await getAllPosts({ onlyPost: true }) ?? [];
  const localized = lang === "en" ? translatedPosts(posts) : postsForLang(posts, "zh");
  return localized.flatMap(({ slug }) => slug ? [{ slug }] : []);
}
