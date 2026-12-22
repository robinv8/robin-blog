"use client";

import type { Post } from "@/schema/post";
import { postsForLang } from "@/lib/i18n";
import { formatDate } from "@/lib/date";
import { useLang } from "./LangProvider";
import { SectionLabel } from "./Page";
import PostRow from "./PostRow";

function Rows({ posts, shortDate = false }: { posts: Post[]; shortDate?: boolean }) {
  return (
    <ul className="pt-2.5">
      {posts.map((post) => (
        <li key={post.id}>
          <PostRow post={post} shortDate={shortDate} />
        </li>
      ))}
    </ul>
  );
}

export default function PostList({ posts, byYear = false }: { posts: Post[]; byYear?: boolean }) {
  const { lang } = useLang();
  const list = postsForLang(posts, lang);

  if (!list.length) {
    return <p className="text-bl-muted">{lang === "en" ? "No posts yet." : "暂无文章。"}</p>;
  }

  if (!byYear) return <Rows posts={list} />;

  const groups = new Map<string, Post[]>();
  for (const post of list) {
    const year = post.date ? formatDate(post.date).slice(0, 4) : "—";
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(post);
  }

  return (
    <div className="space-y-12 md:space-y-16">
      {[...groups].map(([year, yearPosts]) => (
        <section key={year}>
          <SectionLabel zh={year} en={year} />
          <Rows posts={yearPosts} shortDate />
        </section>
      ))}
    </div>
  );
}
