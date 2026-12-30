"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pageTitles } from "@/content/pageTitles";
import type { Bi } from "@/content/profile";
import { useLang } from "./LangProvider";
import Toggles from "./Toggles";
import styles from "./Site.module.css";

const sections = [
  { href: "/posts", zh: "写作", en: "Writing" },
  { href: "/projects", zh: "作品", en: "Work" },
  { href: "/about", zh: "关于", en: "About" },
];

export default function SiteHeader({ title }: { title?: Bi | string }) {
  const { lang } = useLang();
  const en = lang === "en";
  const path = usePathname();
  const section = path.split("/")[1];
  const active = section === "tags" ? "/posts" : `/${section}`;
  const page = title ?? (Object.hasOwn(pageTitles, path) ? pageTitles[path as keyof typeof pageTitles] : undefined);
  const label = typeof page === "string" ? page : page?.[lang];
  // The language switch doesn't navigate, so Next's static metadata stays in Chinese.
  useEffect(() => {
    if (label) document.title = `${label} | Robin Ren`;
  }, [label]);
  return (
    <header className={styles.header} id="top">
      <Link className={styles.mark} href="/" aria-label={en ? "Robin Ren, home" : "Robin Ren 首页"}>
        R<span>.</span>
      </Link>
      <nav aria-label={en ? "Main" : "主导航"}>
        {sections.map(item => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={path === item.href ? "page" : active === item.href ? "location" : undefined}
          >
            {item[lang]}
          </Link>
        ))}
      </nav>
      <div className={styles.actions}>
        <Link href="/search" aria-current={path === "/search" ? "page" : undefined}
          aria-label={en ? "Search" : "搜索"} title={en ? "Search" : "搜索"}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="10.5" cy="10.5" r="7.5" />
            <path d="m16 16 5 5" strokeLinecap="round" />
          </svg>
        </Link>
        <Toggles />
      </div>
    </header>
  );
}
