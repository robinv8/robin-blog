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
import styles from "./Article.module.css";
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
      <SiteHeader title={post.title} />
      <main className={`${styles.reader} ${headings.length ? styles.withContents : ""}`}>
        <header className={styles.intro}>
          <div className={styles.actions}>
            <Link href="/posts">
              <span aria-hidden>←</span> {isEn ? "All posts" : "全部文章"}
            </Link>
            {hasTranslation && (
              <button type="button" onClick={() => setLang(postLang === "zh" ? "en" : "zh")}>
                {postLang === "zh" ? "Read in English" : "阅读中文版"}
              </button>
            )}
          </div>
          <h1 lang={postLang}>{post.title}</h1>
          <p className={styles.metadata}>
            <time dateTime={date}>{date.replaceAll("-", ".")}</time>
            <span aria-hidden>·</span>
            <span>{isEn ? `${stats.minutes} min read` : `约 ${stats.minutes} 分钟`}</span>
            <span aria-hidden>·</span>
            <span>{stats.words.toLocaleString("en-US")} {isEn ? "words" : "字"}</span>
          </p>
        </header>

        {headings.length > 0 && <TableOfContents key={post.id} headings={headings} articleId={ARTICLE_ID} />}

        <div className={styles.body}>
          <article lang={postLang} id={ARTICLE_ID} data-top={topLevel} className="notion-content post-body">
            <NotionPageRenderer key={post.id} recordMap={recordMap} />
          </article>
          <footer className={styles.colophon}>
            {tags.length > 0 && (
              <p className={styles.topics}>
                {tags.map((tag) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>#{tag}</Link>
                ))}
              </p>
            )}
            <div className={styles.byline}>
              <Link href="/about">{profile.name[lang]}</Link>
              <a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href={`mailto:${siteConfig.email}`}>{isEn ? "Email me" : "给我写信"}</a>
            </div>
          </footer>

          {(olderPost || newerPost) && (
            <nav aria-label={isEn ? "More posts" : "更多文章"} className={styles.adjacent}>
              {olderPost && (
                <Link href={`/posts/${encodeURIComponent(olderPost.slug)}`}>
                  <span>{isEn ? "← Previous" : "← 上一篇"}</span>
                  {olderPost.title[lang]}
                </Link>
              )}
              {newerPost && (
                <Link href={`/posts/${encodeURIComponent(newerPost.slug)}`} className={styles.next}>
                  <span>{isEn ? "Next →" : "下一篇 →"}</span>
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
