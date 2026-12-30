"use client";

import type { Post } from "@/schema/post";
import { postsForLang } from "@/lib/i18n";
import { formatDate } from "@/lib/date";
import { useLang } from "./LangProvider";
import PostRow from "./PostRow";
import styles from "./PostList.module.css";

function Rows({ posts, archive = false }: { posts: Post[]; archive?: boolean }) {
  return (
    <ul className={styles.rows}>
      {posts.map((post) => (
        <li key={post.id}>
          <PostRow post={post} shortDate={archive} showTags={archive} />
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
  const en = lang === "en";
  return (
    <div className={styles.archive}>
      <div className={styles.index}>
        <span>{en ? `${list.length} ${list.length === 1 ? "post" : "posts"}` : `${list.length} 篇文章`}</span>
        {groups.size > 1 && (
          <nav className={styles.yearLinks} aria-label={en ? "Jump to year" : "按年份跳转"}>
            {Array.from(groups.keys(), year => <a key={year} href={`#year-${year}`}>{year}</a>)}
          </nav>
        )}
      </div>
      {[...groups].map(([year, yearPosts]) => (
        <section key={year} id={`year-${year}`} className={styles.group}>
          <h2>{year}</h2>
          <Rows posts={yearPosts} archive />
        </section>
      ))}
    </div>
  );
}
