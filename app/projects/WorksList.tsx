"use client";

import { SectionLabel } from "../components/Page";
import { useLang } from "../components/LangProvider";
import { WORKS, WORK_STATUS } from "@/lib/projects";
import styles from "./Projects.module.css";

export default function WorksList() {
  const { lang } = useLang();
  return (
    <section id="personal">
      <SectionLabel zh="个人项目" en="Personal projects" />
      <ul className={styles.list}>
        {WORKS.map((work) => {
          const description = lang === "en" ? work.descEn : work.descZh;
          const body = (
            <>
              <h3>
                {work[lang]}
                {work.aka && <span> · {work.aka}</span>}
                {work.url && <span aria-hidden> ↗</span>}
              </h3>
              <p>{description}</p>
              <span className={styles.status}>{WORK_STATUS[work.status][lang].toLowerCase()}</span>
            </>
          );
          return (
            <li key={work.id} id={work.id}>
              {work.url ? (
                <a href={work.url} target="_blank" rel="noopener noreferrer" className={styles.entry}>{body}</a>
              ) : (
                <div className={styles.entry}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
