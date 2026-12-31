import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts } from "@/lib/notion";
import { getTags, getAllTagsFromPosts } from "@/lib/tags";
import type { Post } from "@/schema/post";
import SiteHeader from "../../components/Header";
import Footer from "../../components/Footer";
import { T } from "../../components/LangProvider";
import PostList from "../../components/PostList";
import { PageShell, PageHero } from "../../components/Page";

import { Breadcrumbs } from "../../components/StructuredData";

export const revalidate = 300;

type Props = {
  params: Promise<{ tag: string }>;
};

// 预渲染时非 ASCII 的动态参数会以 percent-encoded 形式传入，统一解码
function decodeTag(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag: rawTag } = await params;
  const tag = decodeTag(rawTag);
  const posts = await getAllPosts({ onlyPost: true }) ?? [];
  const count = getAllTagsFromPosts(posts)[tag] ?? 0;
  return {
    ...pageMetadata(`/tags/${encodeURIComponent(tag)}`, `${tag}相关文章`, `Robin 写过的 ${count} 篇「${tag}」相关文章，按年份排列。`),
    robots: { index: count >= 2, follow: true },
  };
}

export async function generateStaticParams() {
  const posts = (await getAllPosts({ onlyPost: true })) as Post[];
  const tags = getAllTagsFromPosts(posts || []);
  return Object.keys(tags).map((tag) => ({ tag }));
}

export default async function TagPage({ params }: Props) {
  const { tag: rawTag } = await params;
  const tag = decodeTag(rawTag);
  const posts = (await getAllPosts({ onlyPost: true })) as Post[];
  const taggedPosts = (posts || []).filter((post) => getTags(post).includes(tag));

  if (taggedPosts.length === 0) {
    notFound();
  }

  return (
    <PageShell>
      <Breadcrumbs links={[["Robin Ren", "/"], ["标签", "/tags"], [tag, "/tags/" + encodeURIComponent(tag)]]} />
      <SiteHeader />
      <main>
        <PageHero
          zh={tag}
          en={tag}
          aside={
            <Link href="/tags" className="text-sm text-bl-muted hover:text-bl-acc">
              <span aria-hidden>←</span> <T zh="全部标签" en="All tags" />
            </Link>
          }
        />
        <PostList posts={taggedPosts} byYear />
      </main>
      <Footer />
    </PageShell>
  );
}
