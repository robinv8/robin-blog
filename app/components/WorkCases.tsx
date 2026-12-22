"use client";

import { works } from "@/content/profile";
import { useLang } from "./LangProvider";
import styles from "../projects/Projects.module.css";

export default function WorkCases() {
  const { lang } = useLang();
  const en = lang === "en";
  return works.map((work) => {
    const links = work.links ?? [{ label: new URL(work.href).host, href: work.href }];
    return (
      <article key={work.slug} id={work.slug} className={styles.project}>
        <header>
          <h2>{work.name[lang]}</h2>
          {work.period && <p className={styles.period}>{work.period[lang]}</p>}
          <div className={styles.links}>
            {links.map(({ href, label }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                {label} <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        </header>
        <div>
          <p>{work.desc[lang]}</p>
          <details>
            <summary>
              {en ? "Project details" : "项目详情"}
              <span className="sr-only"> {work.name[lang]}</span>
            </summary>
            <div className={styles.story}>
              <p className={styles.credit}>{work.org[lang]} · {work.status[lang]}</p>
              <p>{work.case.background[lang]}</p>
              <h3>{en ? "My contribution" : "我做的部分"}</h3>
              <ul>
                {work.case.did.map((item) => <li key={item.en}>{item[lang]}</li>)}
              </ul>
              <h3>{en ? "At the time of writing" : "写下这段记录时"}</h3>
              <ul>
                {work.case.results.map((item) => <li key={item.en}>{item[lang]}</li>)}
              </ul>
            </div>
          </details>
        </div>
      </article>
    );
  });
}
