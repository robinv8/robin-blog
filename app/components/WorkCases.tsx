"use client";

import { useEffect } from "react";
import { career, works } from "@/content/profile";
import { useLang } from "./LangProvider";
import { SectionLabel } from "./Page";
import styles from "../projects/Cases.module.css";

export default function WorkCases() {
  const { lang } = useLang();
  const en = lang === "en";

  useEffect(() => {
    // Next.js can scroll to a fragment without setting :target. Keep the next
    // Tab stop on the first project link even when arriving from the homepage.
    function focusProject() {
      const slug = window.location.hash.slice(1);
      if (works.some(work => work.slug === slug)) {
        document.getElementById(slug)?.focus({ preventScroll: true });
      }
    }
    focusProject();
    window.addEventListener("hashchange", focusProject);
    return () => window.removeEventListener("hashchange", focusProject);
  }, []);

  return (
    <section id="cases" className={styles.cases}>
      <SectionLabel zh="工作与开源" en="Work & open source" />
      {works.map(work => {
        const role = career.find(item => item.project === work.slug);
        const period = role?.period ?? work.period;
        const links = work.links ?? [{ label: new URL(work.href).host, href: work.href }];
        return (
          <article key={work.slug} id={work.slug} className={styles.project} tabIndex={-1}>
            <header>
              <h3>{work.name[lang]}</h3>
              <p>{(role?.title ?? work.org)[lang]}</p>
              {period && <p>{period[lang]}</p>}
            </header>
            <div className={styles.body}>
              <p>{work.desc[lang]}</p>
              <div className={styles.links}>
                {links.map(({ href, label }) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                    {label} <span aria-hidden>↗</span>
                  </a>
                ))}
              </div>
              <details>
                <summary>
                  <span className={styles.more}>{en ? "Project details" : "项目详情"}</span>
                  <span className={styles.less}>{en ? "Close details" : "收起详情"}</span>
                  <span className="sr-only"> {work.name[lang]}</span>
                </summary>
                <div className={styles.story}>
                  <p>{work.case.background[lang]}</p>
                  <h4>{en ? "My contribution" : "我做的部分"}</h4>
                  <ul>
                    {work.case.did.map(item => <li key={item.en}>{item[lang]}</li>)}
                  </ul>
                  <h4>{en ? "At the time of writing" : "写下这段记录时"}</h4>
                  <ul>
                    {work.case.results.map(item => <li key={item.en}>{item[lang]}</li>)}
                  </ul>
                </div>
              </details>
            </div>
          </article>
        );
      })}
    </section>
  );
}
