import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/notion";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import PostList from "../components/PostList";
import { PageShell, PageHero } from "../components/Page";

export const metadata: Metadata = {
  title: "写作",
  description: "按年份查看博客文章。",
};

export default async function PostsPage() {
  const posts = (await getAllPosts({ onlyPost: true })) ?? [];
  const count = new Set(posts.map((p) => p.slug ?? p.id)).size;

  return (
    <PageShell>
      <SiteHeader />
      <main>
        <PageHero
          zh="写作"
          en="Writing"
          aside={
            <div className="flex items-baseline gap-5 text-sm text-bl-muted">
              <T zh={`${count} 篇文章`} en={`${count} ${count === 1 ? "post" : "posts"}`} />
              <Link href="/tags" className="text-bl-soft hover:text-bl-acc">
                <T zh="按标签浏览" en="Browse by tag" /> <span aria-hidden>→</span>
              </Link>
            </div>
          }
        />
        <PostList posts={posts} byYear />
      </main>
      <Footer />
    </PageShell>
  );
}
