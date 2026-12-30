import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBlocks } from "@/lib/notion";
import Header from "./Header";
import Footer from "./Footer";
import { PageShell, PageHero } from "./Page";
import { NotionPageRenderer } from "./NotionPageRenderer";
import { T } from "./LangProvider";
import styles from "./Site.module.css";

export async function getNotionContent(slug: "books" | "friends" | "about") {
  const pages = await getAllPosts({ onlyPage: true });
  const page = pages?.find(p => p.slug === slug);
  if (!page) notFound();

  const recordMap = await getPostBlocks(page.id);
  const blocks = recordMap.block;
  const content: string[] = blocks[page.id]?.value?.content ?? [];
  const first = blocks[content[0]]?.value;
  const article = (
    <article className={`notion-content ${slug}-content`}>
      <NotionPageRenderer recordMap={recordMap} />
    </article>
  );
  return { content, first, article };
}

export default async function NotionContentPage({
  slug, zh, en,
}: {
  slug: "books" | "friends";
  zh: string;
  en: string;
}) {
  const { content, first, article } = await getNotionContent(slug);
  const emptyShelf = slug === "books" && (content.length === 0 ||
    (content.length === 1 && first?.type === "text" && first.properties?.title?.[0]?.[0] === "暂无内容"));

  return (
    <PageShell>
      <Header />
      <main className={styles.directory}>
        <PageHero zh={zh} en={en} />
        <div>
          {emptyShelf ? (
            <div className={styles.emptyShelf}>
              <svg viewBox="0 0 116 76" width="116" height="76" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
                <path d="M5 36q21-8 51 6 32-14 54-6v32q-27-5-54 4-23-10-51-4zM56 42v30" />
                <path d="M5 37 11 31q22-5 45 11 22-16 47-11l7 6M17 41q16-2 31 5M17 48q16-2 31 5M17 55q16-2 25 3M69 46q12-6 29-5" />
                <path d="M76 34v27l6-6 6 3V31Z" fill="var(--accent)" stroke="none" />
              </svg>
              <p><T zh="书架上还没有书。" en="No books on the shelf yet." /></p>
              <Link href="/posts"><T zh="先读篇文章 →" en="Browse the archive →" /></Link>
            </div>
          ) : article}
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
