"use client";

import Link from "next/link";
import { useState } from "react";
import { type Bi, career, profile } from "@/content/profile";
import { siteConfig } from "@/site.config";
import { useLang } from "./LangProvider";
import SiteHeader from "./Header";
import Footer from "./Footer";
import { PageShell, SectionLabel } from "./Page";
import styles from "./Home.module.css";

export type Photo = { src: string; href: string; alt: Bi };
type Article = { href: string; title: string; date: string };

function PhotoStack({ photos }: { photos: Photo[] }) {
  const { lang } = useLang();
  const [failed, setFailed] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>();
  const visible = photos.filter(p => !failed.includes(p.src));
  if (!visible.length) return null;

  const index = Math.max(0, visible.findIndex(p => p.src === selected));
  const current = visible[index];
  const next = visible[(index + 1) % visible.length];
  const skip = (src: string) => setFailed(prev => prev.includes(src) ? prev : [...prev, src]);
  const prints = visible.map(({ src, alt }, i) => (
    <span className={styles.print} key={src} data-position={(i - index + visible.length) % visible.length}>
      {/* Notion serves each image through its own attachment proxy. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={i === index ? alt[lang] : ""}
        ref={img => {
          // An unavailable attachment can fail before React attaches onError.
          if (img?.complete && !img.naturalWidth) skip(src);
        }}
        onError={() => skip(src)}
      />
    </span>
  ));
  if (visible.length === 1) {
    return <Link className={styles.stack} href={current.href}>{prints}</Link>;
  }

  return (
    <div>
      <button type="button" className={styles.stack} aria-label={lang === "en" ? "Next photo" : "翻一张"} onClick={() => setSelected(next.src)}>
        {prints}
        <span className={styles.flip}>
          {lang === "en" ? "Next photo" : "翻一张"}
          <svg width="40" height="26" viewBox="0 0 40 26" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden>
            <path d="M2 20Q30 24 35 3M26 9Q32 6 35 3L38 13" />
          </svg>
        </span>
      </button>
      <span className="sr-only" aria-live="polite">{current.alt[lang]} {index + 1} / {visible.length}</span>
    </div>
  );
}

function Introduction() {
  const { lang } = useLang();
  const en = lang === "en";
  return (
    <div className={styles.bio}>
      <h1>{profile.name[lang]}</h1>
      {en ? (
        <>
          <p>I’m a programmer in Hangzhou. I used to work on the frontend at SegmentFault. Now I work on MindMux and <Link href="/projects#brain-md">brain.md</Link> at MindFly Lab.</p>
          <p>I like tinkering. I turned an old MacBook Pro into <Link href="/posts/macbook-pro-fnos-nas-setup">a home NAS</Link>.</p>
        </>
      ) : (
        <>
          <p>我住在杭州，写了十多年代码。以前在思否做前端，如今在 MindFly Lab 做 MindMux 和 <Link href="/projects#brain-md">brain.md</Link>。</p>
          <p>闲下来喜欢修修补补，家里的 <Link href="/posts/macbook-pro-fnos-nas-setup">NAS</Link> 就是用旧电脑改的。</p>
        </>
      )}
      <div className={styles.contact}>
        <a href={`mailto:${siteConfig.email}`}>
          <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" fill="none" aria-hidden>
            <rect x="2" y="4.5" width="20" height="15" rx="2" />
            <path d="m3 6 9 7 9-7" />
          </svg>
          {en ? "Email me" : "给我写信"}
        </a>
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden>↗</span></a>
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden>↗</span></a>
      </div>
    </div>
  );
}

export default function HomeClient({ posts, photos }: { posts: Record<"zh" | "en", Article[]>; photos: Photo[] }) {
  const { lang } = useLang();
  const en = lang === "en";
  const latest = posts[lang];
  return (
    <PageShell>
      <SiteHeader />
      <main>
        <div className={styles.intro}>
          <Introduction />
          <PhotoStack photos={photos} />
        </div>

        <section>
          <SectionLabel
            zh="最近写的"
            en="Recent writing"
            aside={
              <Link href="/posts">{en ? "All posts" : "全部文章"} <span aria-hidden>→</span></Link>
            }
          />
          {latest.length ? (
            <ul className={styles.posts}>
              {latest.map(post => (
                <li key={post.href}>
                  <Link href={post.href}>
                    <span>{post.title}</span>
                    <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className={styles.empty}>{en ? "No posts yet." : "暂无文章。"}</p>}
        </section>

        <section id="log" className={styles.history}>
          <SectionLabel
            id="work"
            zh="工作经历"
            en="Work"
            aside={
              <Link href="/projects">{en ? "All projects" : "全部作品"} <span aria-hidden>→</span></Link>
            }
          />
          <ul>
            {career.map(role => (
              <li key={role.period.en}>
                {role.project ? (
                  <Link href={`/projects#${role.project}`}>{role.title[lang]} <span aria-hidden>↗</span></Link>
                ) : <span>{role.title[lang]}</span>}
                <span className={styles.period}>{role.period[lang]}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </PageShell>
  );
}
