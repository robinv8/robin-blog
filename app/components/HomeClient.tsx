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
          <p>I’m a founding engineer at MindFly Lab in Hangzhou. After a decade of writing code, I spend more of my time on product design.</p>
          <p>I built <Link href="/photography">Chupian</Link> to improve the photos I take of my wife. I also made a <a href="https://clock.robinren.me/">pixel clock</a> that turns photos into clock faces.</p>
          <p>I like making coffee, cycling with a friend and taking my son out.</p>
        </>
      ) : (
        <>
          <p>住在杭州，写了十多年代码。现在是 MindFly&nbsp;Lab 的创始工程师，把更多时间花在了产品设计上。</p>
          <p>为了给太太拍好照片，我做了<Link href="/photography">「出片」</Link>。还做了一只<a href="https://clock.robinren.me/">像素时钟</a>，能用自己的照片做表盘。</p>
          <p>喜欢做咖啡，跟搭子骑车，遛娃。</p>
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
