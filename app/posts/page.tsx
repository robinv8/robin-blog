import { sectionMetadata } from "@/lib/metadata";
import Link from "next/link";
import { getAllPosts } from "@/lib/notion";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import RandomPost from "./RandomPost";
import PostList from "../components/PostList";
import { PageShell, PageHero } from "../components/Page";

export const metadata = sectionMetadata("/posts", "我写过的文章，按年份排列。");

export default async function PostsPage() {
  const posts = (await getAllPosts({ onlyPost: true })) ?? [];
  const slugs = [...new Set(posts.map(p => p.slug ?? p.id))];

  return (
    <PageShell>
      <SiteHeader />
      <main>
        <PageHero
          zh="写作"
          en="Writing"
          illustration="typewriter"
          desc="我就写当下最真实的感受。想怎么写就怎么写。"
          descEn="I write what I feel in the moment, however I like."
          aside={
            <div className="flex flex-wrap items-center gap-x-6 text-[15px]">
              {slugs.length > 0 && <RandomPost slugs={slugs} />}
              <Link href="/tags" className="py-2 text-bl-soft hover:text-bl-acc">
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
