"use client";

import Link from "next/link";
import { WORK_KIND, WORKS, type Work } from "@/lib/projects";
import { useLang } from "../components/LangProvider";
import { Prints, Gazetteer } from "./Samples";
import styles from "./Projects.module.css";

const features = WORKS.filter(work => work.group === "feature");
const picks = WORKS.filter(work => work.group !== "feature");

function WorkTitle({ work }: { work: Work }) {
  const { lang } = useLang();
  return (
    <a href={work.url} target="_blank" rel="noopener noreferrer">
      {work[lang]}<span className={styles.arrow} aria-hidden>&nbsp;↗</span>
    </a>
  );
}

export default function WorksList() {
  const { lang } = useLang();
  const en = lang === "en";

  return (
    <section id="personal" className={styles.personal}>
      <h2 className="sr-only">{en ? "Personal projects" : "个人项目"}</h2>
      <ul className={styles.list}>
        {features.map(work => (
          <li key={work.id} id={work.id} className={styles.feature}>
            <h3><WorkTitle work={work} /></h3>
            <span className={styles.status}>{WORK_KIND[work.kind][lang]}</span>
            <p>
              {en ? work.descEn : work.descZh}
              {work.id === "dipian" && (
                <>
                  <Link href="/photography" className={styles.roll}>
                    {en ? "My prints" : "看照片"} <span aria-hidden>→</span>
                  </Link>
                  <Link href="/projects/chupian" className={styles.roll}>
                    {en ? "Making Chupian" : "创作记录"} <span aria-hidden>→</span>
                  </Link>
                </>
              )}
            </p>
            {work.id === "dipian" && <Prints />}
            {work.id === "jiuzhou" && <Gazetteer />}
          </li>
        ))}
      </ul>
      <ul className={styles.picks}>
        {picks.map(work => (
          <li key={work.id} id={work.id}>
            <h3><WorkTitle work={work} /></h3>
            <p>{en ? work.descEn : work.descZh}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
