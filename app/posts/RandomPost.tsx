"use client";

import { useRouter } from "next/navigation";
import { T } from "../components/LangProvider";

export default function RandomPost({ slugs }: { slugs: string[] }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 py-2 text-bl-acc hover:underline underline-offset-4"
      onClick={() => router.push(`/posts/${encodeURIComponent(slugs[Math.floor(Math.random() * slugs.length)])}`)}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9.5C16 7 17 6 19 6h2m-3-3 3 3-3 3"/>
      </svg>
      <T zh="随机读一篇" en="Random post" />
    </button>
  );
}
