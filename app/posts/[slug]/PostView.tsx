"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { ExtendedRecordMap } from "notion-types";
import SiteHeader from "../../components/Header";
import Comments from "../../components/Comments";
import Footer from "../../components/Footer";
import { PageShell } from "../../components/Page";
import { NotionPageRenderer } from "../../components/NotionPageRenderer";
import TableOfContents from "./TableOfContents";
import { getHeadings, getReadingStats } from "./postMeta";
import { useLang } from "../../components/LangProvider";
import { getPostLang, type Lang } from "@/lib/i18n";
import { getTags } from "@/lib/tags";
import { formatDate } from "@/lib/date";
import { profile } from "@/content/profile";
import { siteConfig } from "@/site.config";
import type { Post } from "@/schema/post";

export interface PostVariant {
  post: Post;
  recordMap: ExtendedRecordMap;
}

interface AdjacentPost {
  slug: string;
  title: Record<Lang, string>;
}

const ARTICLE_ID = "post-body";

export default function PostView({
  variants,
  newerPost,
  olderPost,
}: {
  variants: PostVariant[];
  newerPost?: AdjacentPost | null;
  olderPost?: AdjacentPost | null;
}) {
  const { lang, setLang } = useLang();
  const isEn = lang === "en";
  const { post, recordMap } = variants.find((v) => getPostLang(v.post) === lang) ?? variants[0];
  const postLang = getPostLang(post);
  const hasTranslation = variants.some((v) => getPostLang(v.post) !== postLang);
  const tags = getTags(post);
  const date = formatDate(post.date);
  const headings = useMemo(() => getHeadings(recordMap, post.id), [recordMap, post.id]);
  const stats = useMemo(() => getReadingStats(recordMap), [recordMap]);
  const topLevel = headings.length ? Math.min(...headings.map((h) => h.level)) : 1;

  return (
    <PageShell>
      <SiteHeader />
      <main className={`mx-auto w-full max-w-[680px] pt-10 md:pt-[72px] ${headings.length ? "lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_180px] lg:gap-x-12" : ""}`}>
        <header className="mb-7 min-w-0 md:mb-10">
          <div className="mb-6 flex items-center justify-between gap-4 text-sm text-bl-muted">
            <Link href="/posts" className="hover:text-bl-acc">
              <span aria-hidden>←</span> {isEn ? "All posts" : "全部文章"}
            </Link>
            {hasTranslation && (
              <button
                type="button"
                className="text-bl-acc hover:underline"
                onClick={() => setLang(postLang === "zh" ? "en" : "zh")}
              >
                {postLang === "zh" ? "Read in English" : "阅读中文版"}
              </button>
            )}
          </div>
          <h1 lang={postLang} className="font-serif text-[clamp(1.85rem,4vw,2.625rem)] leading-[1.32] font-semibold tracking-tight text-balance [overflow-wrap:anywhere]">
            {post.title}
          </h1>
          <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-bl-muted">
            <time dateTime={date} className="tabular-nums">{date.replaceAll("-", ".")}</time>
            <span aria-hidden>·</span>
            <span>{isEn ? `${stats.minutes} min read` : `约 ${stats.minutes} 分钟`}</span>
            <span aria-hidden>·</span>
            <span>{stats.words.toLocaleString("en-US")} {isEn ? "words" : "字"}</span>
          </p>
        </header>

        {headings.length > 0 && <TableOfContents key={post.id} headings={headings} articleId={ARTICLE_ID} />}

        <div className="min-w-0 lg:col-start-1">
          <article lang={postLang} id={ARTICLE_ID} data-top={topLevel} className="notion-content post-body">
            <NotionPageRenderer recordMap={recordMap} />
          </article>
          <footer className="mt-12 text-sm text-bl-muted">
            {tags.length > 0 && (
              <p className="mb-6 flex flex-wrap gap-x-4 gap-y-2 [overflow-wrap:anywhere]">
                {tags.map((tag) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`} className="hover:text-bl-acc">
                    #{tag}
                  </Link>
                ))}
              </p>
            )}
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-3 border-t border-bl-line pt-6">
              <Link href="/about" className="mr-auto font-serif text-xl text-bl-fg hover:text-bl-acc">{profile.name[lang]}</Link>
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="hover:text-bl-acc">GitHub</a>
              <a href={`mailto:${siteConfig.email}`} className="hover:text-bl-acc">{isEn ? "Email me" : "给我写信"}</a>
            </div>
          </footer>

          {(olderPost || newerPost) && (
            <nav aria-label={isEn ? "More posts" : "更多文章"} className="mt-12 grid gap-6 [overflow-wrap:anywhere] sm:grid-cols-2 sm:gap-10">
              {olderPost && (
                <Link href={`/posts/${encodeURIComponent(olderPost.slug)}`} className="hover:text-bl-acc">
                  <span className="mb-2 block text-sm text-bl-muted">{isEn ? "← Previous" : "← 上一篇"}</span>
                  {olderPost.title[lang]}
                </Link>
              )}
              {newerPost && (
                <Link href={`/posts/${encodeURIComponent(newerPost.slug)}`} className="text-right hover:text-bl-acc sm:col-start-2">
                  <span className="mb-2 block text-sm text-bl-muted">{isEn ? "Next →" : "下一篇 →"}</span>
                  {newerPost.title[lang]}
                </Link>
              )}
            </nav>
          )}

          {siteConfig.comment.giscusConfig.repo && (
            <section className="mt-14">
              <h2 className="mb-5 font-serif text-2xl font-semibold">{isEn ? "Comments" : "评论"}</h2>
              <Comments />
            </section>
          )}
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
