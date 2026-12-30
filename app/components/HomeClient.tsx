"use client";

import Link from "next/link";
import PhotoEssay, { type Photo } from "./PhotoEssay";
import { career, profile } from "@/content/profile";
import { siteConfig } from "@/site.config";
import { useLang } from "./LangProvider";
import WeekendClock from "./WeekendClock";
import SiteHeader from "./Header";
import Footer from "./Footer";
import { SectionLabel } from "./Page";
import styles from "./Home.module.css";

type Article = { href: string; title: string; date: string; summary?: string };

function Introduction() {
  const { lang } = useLang();
  const en = lang === "en";
  const [first, last] = profile.name[lang].split(" ");
  return (
    <div className={styles.bio}>
      <h1>{first} <i>{last}</i></h1>
      {en ? (
        <>
          <p>I live in Hangzhou and have been writing code for over a decade. These days I work on MindMux and <Link href="/projects#brain-md">brain.md</Link> at MindFly Lab.</p>
          <p>I turned <Link href="/posts/macbook-pro-fnos-nas-setup">an old MacBook into a NAS</Link>. Lately I’ve been tinkering with 3D prints and electronics.</p>
          <p>I love making coffee and riding bikes with a friend. Our families often take the kids out together.</p>
        </>
      ) : (
        <>
          <p>我住在杭州，写了十多年代码。现在在 MindFly&nbsp;Lab 做 MindMux 和 <Link href="/projects#brain-md">brain.md</Link>。</p>
          <p>家里的 <Link href="/posts/macbook-pro-fnos-nas-setup">NAS</Link> 是用旧电脑改的。最近在玩 3D 打印，想给打印出来的小玩意儿通上电。</p>
          <p>喜欢做咖啡，跟搭子骑车，两家人一起遛娃。</p>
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
    <div className={styles.page}>
      <div className={styles.column}><SiteHeader /></div>
      <main className={styles.column}>
        <div className={styles.hero} id="weekend">
          <Introduction />
          <WeekendClock />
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
            <div className={styles.writing}>
              <Link className={styles.lead} href={latest[0].href}>
                <time dateTime={latest[0].date}>{latest[0].date.replaceAll("-", ".")}</time>
                <h3>{latest[0].title}</h3>
                {latest[0].summary && <p>{latest[0].summary}</p>}
              </Link>
              {latest.length > 1 && (
                <ul className={styles.posts}>
                  {latest.slice(1).map(post => (
                    <li key={post.href}>
                      <Link href={post.href}>
                        <span>{post.title}</span>
                        <time dateTime={post.date}>{post.date.replaceAll("-", ".")}</time>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : <p className={styles.empty}>{en ? "No posts yet." : "暂无文章。"}</p>}
        </section>

        <PhotoEssay photos={photos} />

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
              <li key={role.period.en} data-current={role.current}>
                <span className={styles.period}>{role.period[lang]}</span>
                {role.project ? (
                  <Link href={`/projects#${role.project}`}>{role.title[lang]} <span aria-hidden>→</span></Link>
                ) : <span>{role.title[lang]}</span>}
                <p>{role.note[lang]}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <div className={styles.column}><Footer /></div>
    </div>
  );
}
