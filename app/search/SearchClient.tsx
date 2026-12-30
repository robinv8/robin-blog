"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { Post } from "@/schema/post";
import { getAllTagsFromPosts, getTags } from "@/lib/tags";
import { postsForLang } from "@/lib/i18n";
import { useLang } from "../components/LangProvider";
import PostRow from "../components/PostRow";
import styles from "../components/PostList.module.css";

export default function SearchClient({ posts }: { posts: Post[] }) {
  const [keyword, setKeyword] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { lang } = useLang();
  const en = lang === "en";
  const langPosts = useMemo(() => postsForLang(posts, lang), [posts, lang]);
  const suggestions = useMemo(() => Object.entries(getAllTagsFromPosts(langPosts))
    .sort(([, a], [, b]) => b - a).slice(0, 4), [langPosts]);
  const query = keyword.trim().toLowerCase();

  const results = query
    ? langPosts.filter((post) =>
        [post.title, post.summary, ...getTags(post)].some((text) => text?.toLowerCase().includes(query))
      )
    : langPosts;

  function fill(text: string) {
    setKeyword(text);
    input.current?.focus();
  }

  return (
    <>
      <div role="search" className="flex items-center gap-3 border-b border-bl-muted pb-2 text-bl-muted focus-within:border-bl-acc focus-within:text-bl-acc sm:gap-5">
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) fill("");
          }}
          placeholder={en ? "Title, summary or tag" : "输入标题、摘要或标签"}
          aria-label={en ? "Search posts" : "搜索文章"}
          autoFocus
          className="h-12 min-w-0 flex-1 bg-transparent text-lg text-bl-fg caret-bl-acc placeholder:text-bl-muted focus-visible:outline-none! sm:h-16 sm:text-2xl [&::-webkit-search-cancel-button]:hidden"
        />
        {keyword && (
          <button type="button" className="py-3 text-sm text-bl-soft hover:text-bl-acc" onClick={() => fill("")}>
            {en ? "Clear" : "清空"}
          </button>
        )}
      </div>
      <div className="mt-4 mb-5 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 text-sm text-bl-muted">
        <div className="flex flex-wrap items-baseline gap-x-5">
          <p role="status">
            {en
              ? `${results.length} ${results.length === 1 ? "post" : "posts"}`
              : `${results.length} 篇文章`}
          </p>
          {(!query || !results.length) && suggestions.length > 0 && (
            <div className="flex flex-wrap items-baseline gap-x-4">
              <span>{en ? "Try" : "试试"}</span>
              {suggestions.map(([tag]) => (
                <button className="py-2 text-bl-soft hover:text-bl-acc" type="button" key={tag} onClick={() => fill(tag)}>
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
        <Link href="/tags" className="py-2 hover:text-bl-acc">
          {en ? "Browse by tag" : "按标签浏览"} <span aria-hidden>→</span>
        </Link>
      </div>
      {results.length ? (
        <ul className={styles.rows}>
          {results.map((post) => (
            <li key={post.id}>
              <PostRow post={post} showSummary={!!query} showTags={!!query} query={query} />
            </li>
          ))}
        </ul>
      ) : query ? (
        <p className="py-10 text-bl-soft [overflow-wrap:anywhere]">
          {en ? `No posts found for “${keyword}”.` : `没有找到与「${keyword}」相关的文章。`}
        </p>
      ) : (
        <p className="py-10 text-bl-soft">{en ? "No posts yet." : "暂无文章。"}</p>
      )}
    </>
  );
}
