import { postPath, postsForLang, translatedPosts } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { getAllPosts } from "@/lib/notion";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import RandomPost from "./RandomPost";
import PostList from "../components/PostList";
import { PageShell, PageHero } from "../components/Page";

export const revalidate = 300;
export const metadata = pageMetadata("/posts", "写作｜编程、产品与生活", "从前端开发、AI 编程到自己做产品，也写骑车、咖啡和每一年的年终总结。");

export default async function PostsPage() {
  const posts = (await getAllPosts({ onlyPost: true })) ?? [];
  const paths = { zh: postsForLang(posts, "zh").map(postPath), en: translatedPosts(posts).map(postPath) };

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
              <RandomPost paths={paths} />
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
