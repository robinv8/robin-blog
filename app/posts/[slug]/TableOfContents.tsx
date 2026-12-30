"use client";

import { useEffect, useId, useState } from "react";
import { useLang } from "../../components/LangProvider";
import type { Heading } from "./postMeta";

function anchor(id: string) {
  return id.replaceAll("-", "");
}

export default function TableOfContents({ headings, articleId }: { headings: Heading[]; articleId: string }) {
  const { lang } = useLang();
  const [activeId, setActiveId] = useState<string>();
  const [progress, setProgress] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const menuId = useId();
  const title = lang === "en" ? "Contents" : "目录";
  const topLevel = Math.min(...headings.map((h) => h.level));

  useEffect(() => {
    const article = document.getElementById(articleId);
    if (!article) return;
    const ids = headings.map(({ id }) => anchor(id));

    const update = () => {
      let current;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 60) current = el.id;
      }
      setActiveId(current);
      const rect = article.getBoundingClientRect();
      const readable = rect.height - window.innerHeight * 0.6;
      const ratio = readable > 0 ? (window.innerHeight * 0.4 - rect.top) / readable : 1;
      setProgress(Math.round(Math.min(1, Math.max(0, ratio)) * 100));
    };

    const observer = new ResizeObserver(update);
    observer.observe(article);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings, articleId]);

  return (
    <nav aria-label={title} className="mb-6 text-sm text-bl-muted lg:sticky lg:top-12 lg:col-start-2 lg:row-start-2 lg:mb-0 lg:self-start">
      <div className="relative flex items-baseline justify-between gap-2 border-b border-bl-line pb-3">
        <span className="hidden font-medium text-bl-soft lg:block">{title}</span>
        <button
          type="button"
          className="-my-2 flex w-full items-center justify-between py-2 text-bl-soft lg:hidden"
          aria-expanded={expanded}
          aria-controls={menuId}
          onClick={() => setExpanded(!expanded)}
        >
          {title} <span aria-hidden>{expanded ? "−" : "+"}</span>
        </button>
        <span aria-hidden className="absolute -bottom-px left-0 hidden h-px bg-bl-acc lg:block" style={{ width: `${progress}%` }} />
        <span className="hidden tabular-nums lg:inline">
          <span className="sr-only">{lang === "en" ? "Reading progress" : "阅读进度"}</span> {progress}%
        </span>
      </div>
      <ol id={menuId} className={`max-h-[65vh] overflow-y-auto pt-3 [overflow-wrap:anywhere] lg:block ${expanded ? "block" : "hidden"}`}>
        {headings.map((h) => {
          const id = anchor(h.id);
          return (
            <li key={id} style={{ paddingInlineStart: `${h.level - topLevel}em` }}>
              <a
                href={`#${id}`}
                aria-current={activeId === id ? "location" : undefined}
                className="block py-2 leading-snug hover:text-bl-acc focus-visible:-outline-offset-2! aria-[current=location]:text-bl-acc lg:py-1.5"
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
