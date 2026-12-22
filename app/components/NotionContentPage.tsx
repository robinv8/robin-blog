import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBlocks } from "@/lib/notion";
import Header from "./Header";
import Footer from "./Footer";
import { PageShell, PageHero } from "./Page";
import { NotionPageRenderer } from "./NotionPageRenderer";
import { T } from "./LangProvider";

export default async function NotionContentPage({
  slug, zh, en, children,
}: {
  slug: "books" | "friends" | "about";
  zh: string;
  en: string;
  children?: ReactNode;
}) {
  const pages = await getAllPosts({ onlyPage: true });
  const page = pages?.find(p => p.slug === slug);
  if (!page) notFound();

  const recordMap = await getPostBlocks(page.id);
  const blocks = recordMap.block;
  const content: string[] = blocks[page.id]?.value?.content ?? [];
  const first = blocks[content[0]]?.value;
  const emptyShelf = slug === "books" && (content.length === 0 ||
    (content.length === 1 && first?.type === "text" && first.properties?.title?.[0]?.[0] === "暂无内容"));

  return (
    <PageShell>
      <Header />
      <main>
        <PageHero zh={zh} en={en} />
        {emptyShelf ? (
          <div className="border-t border-bl-line pt-7">
            <p className="text-bl-soft">
              <T zh="书架上还没有书。" en="No books on the shelf yet." />
            </p>
            <Link href="/posts" className="mt-5 inline-block text-sm text-bl-acc">
              <T zh="去读文章 →" en="Browse the archive →" />
            </Link>
          </div>
        ) : (
          <article className={`notion-content ${slug}-content`}>
            <NotionPageRenderer recordMap={recordMap} />
          </article>
        )}
        {children}
      </main>
      <Footer />
    </PageShell>
  );
}
