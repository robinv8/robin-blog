import { sectionMetadata } from "@/lib/metadata";
import Link from "next/link";
import { getAllPosts } from "@/lib/notion";
import { getAllTagsFromPosts, getTags } from "@/lib/tags";
import { postPath, postsForLang } from "@/lib/i18n";
import SiteHeader from "../components/Header";
import Footer from "../components/Footer";
import { T } from "../components/LangProvider";
import { PageShell, PageHero } from "../components/Page";

export const revalidate = 300;
export const metadata = sectionMetadata("/tags", "按主题浏览 Robin 的技术文章、生活随笔和年终总结。");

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
          <>
            <div className="mb-3 hidden grid-cols-[32%_1fr] gap-x-4 text-sm text-bl-muted sm:grid">
              <span><T zh="标签与篇数" en="Tag and count" /></span>
              <span><T zh="最新一篇" en="Latest post" /></span>
            </div>
            <ul>
              {tags.map(([tag, count]) => {
                const tagged = posts.filter(post => getTags(post).includes(tag));
                const zh = postsForLang(tagged, "zh")[0];
                const en = postsForLang(tagged, "en")[0];
                return (
                  <li key={tag} className="grid items-baseline gap-x-4 gap-y-1 border-t border-bl-line py-3 [overflow-wrap:anywhere] sm:grid-cols-[32%_1fr] sm:py-4">
                    <Link href={`/tags/${encodeURIComponent(tag)}`} className="w-fit font-serif text-xl hover:text-bl-acc sm:text-2xl">
                      {tag}
                      <sup className="ml-2 font-sans text-[13px] text-bl-acc tabular-nums">{count}</sup>
                    </Link>
                    <T
                      zh={<Link className="w-fit py-1 text-[15px] leading-relaxed text-pretty text-bl-soft hover:text-bl-acc sm:text-base" href={postPath(zh)}>
                        <span className="sr-only">最新一篇 </span>{zh.title} <span className="text-bl-muted" aria-hidden>→</span>
                      </Link>}
                      en={<Link className="w-fit py-1 text-[15px] leading-relaxed text-pretty text-bl-soft hover:text-bl-acc sm:text-base" href={postPath(en)}>
                        <span className="sr-only">Latest post </span>{en.title} <span className="text-bl-muted" aria-hidden>→</span>
                      </Link>}
                    />
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="text-bl-muted"><T zh="暂无标签。" en="No tags yet." /></p>
        )}
      </main>
      <Footer />
    </PageShell>
  );
}
