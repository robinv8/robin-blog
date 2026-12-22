"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { Post } from "@/schema/post";
import { getTags } from "@/lib/tags";
import { postsForLang } from "@/lib/i18n";
import { useLang } from "../components/LangProvider";
import PostRow from "../components/PostRow";

export default function SearchClient({ posts }: { posts: Post[] }) {
  const [keyword, setKeyword] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { lang } = useLang();
  const isEn = lang === "en";
  const langPosts = useMemo(() => postsForLang(posts, lang), [posts, lang]);
  const query = keyword.trim().toLowerCase();

  const results = query
    ? langPosts.filter((post) =>
        [post.title, post.summary, ...getTags(post)].some((text) => text?.toLowerCase().includes(query))
      )
    : langPosts;

  function clear() {
    setKeyword("");
    input.current?.focus();
  }

  return (
    <>
      <div role="search" className="flex items-center gap-3 border-b border-bl-muted pb-2 text-bl-muted focus-within:border-bl-acc">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="m16 16 5 5" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) clear();
          }}
          placeholder={isEn ? "Title, summary or tag" : "输入标题、摘要或标签"}
          aria-label={isEn ? "Search posts" : "搜索文章"}
          autoFocus
          className="h-11 min-w-0 flex-1 bg-transparent text-lg text-bl-fg placeholder:text-bl-muted focus-visible:outline-none! md:text-xl [&::-webkit-search-cancel-button]:hidden"
        />
        {keyword && (
          <button type="button" className="py-2 text-sm hover:text-bl-acc" onClick={clear}>
            {isEn ? "Clear" : "清空"}
          </button>
        )}
      </div>
      <div className="mt-5 mb-4 flex items-baseline justify-between gap-4 text-sm text-bl-muted">
        <p role="status">
          {isEn
            ? `${results.length} ${results.length === 1 ? "post" : "posts"}`
            : `${results.length} 篇文章`}
        </p>
        <Link href="/tags" className="hover:text-bl-acc">
          {isEn ? "Browse by tag" : "按标签浏览"} <span aria-hidden>→</span>
        </Link>
      </div>
      {results.length ? (
        <ul>
          {results.map((post) => (
            <li key={post.id}>
              <PostRow post={post} showSummary={!!query} />
            </li>
          ))}
        </ul>
      ) : query ? (
        <p className="py-10 text-bl-soft [overflow-wrap:anywhere]">
          {isEn ? `No posts found for “${keyword}”.` : `没有找到与「${keyword}」相关的文章。`}
        </p>
      ) : (
        <p className="py-10 text-bl-soft">{isEn ? "No posts yet." : "暂无文章。"}</p>
      )}
    </>
  );
}
