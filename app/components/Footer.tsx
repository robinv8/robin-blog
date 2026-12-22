"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./LangProvider";
import styles from "./Site.module.css";

export default function Footer() {
  const { lang } = useLang();
  const en = lang === "en";
  const path = usePathname();
  return (
    <footer className={styles.footer}>
      <div>
        <span>© {new Date().getFullYear()} Robin Ren</span>
        <nav aria-label={en ? "Elsewhere" : "更多"}>
          <Link href="/books" aria-current={path === "/books" ? "page" : undefined}>{en ? "Books" : "书架"}</Link>
          <Link href="/friends" aria-current={path === "/friends" ? "page" : undefined}>{en ? "Friends" : "友链"}</Link>
          <Link href="/feed" prefetch={false}>RSS</Link>
          <a href="/sitemap.xml">{en ? "Sitemap" : "站点地图"}</a>
        </nav>
      </div>
    </footer>
  );
}
