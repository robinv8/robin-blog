import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/notion";
import { getAllTagsFromPosts } from "@/lib/tags";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import { PageShell, PageHero } from "../components/Page";

export const metadata: Metadata = {
  title: "标签",
  description: "按标签浏览所有文章。",
};

export default async function TagsPage() {
  const posts = (await getAllPosts({ onlyPost: true })) ?? [];
  const tags = Object.entries(getAllTagsFromPosts(posts)).sort((a, b) => b[1] - a[1]);

  return (
    <PageShell>
      <SiteHeader />
      <main>
        <PageHero
          zh="标签"
          en="Tags"
          aside={
            <Link href="/posts" className="text-sm text-bl-muted hover:text-bl-acc">
              <span aria-hidden>←</span> <T zh="全部文章" en="All posts" />
            </Link>
          }
        />
        {tags.length > 0 ? (
          <ul className="grid gap-x-16 sm:grid-cols-2">
            {tags.map(([tag, count]) => (
              <li key={tag} className="min-w-0 border-t border-bl-line">
                <Link
                  href={`/tags/${encodeURIComponent(tag)}`}
                  className="flex items-baseline justify-between gap-4 py-4 hover:text-bl-acc md:text-[17px]"
                >
                  <span className="[overflow-wrap:anywhere]">{tag}</span>
                  <span className="text-sm text-bl-muted tabular-nums">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-bl-muted"><T zh="暂无标签。" en="No tags yet." /></p>
        )}
      </main>
      <Footer />
    </PageShell>
  );
}
