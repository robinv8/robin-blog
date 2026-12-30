"use client";

import Image from "next/image";
import { useState } from "react";
import { useLang } from "../components/LangProvider";
import original from "@/content/prints/bridge_lake_before.jpg";
import print from "@/content/prints/bridge_lake_after.jpg";
import tianmu from "./art/hero-linan-tianmu-1876.webp";
import linan from "./art/map-linan-xingsheng-1759.webp";
import styles from "./Samples.module.css";

const sizes = "(max-width: 760px) 86vw, (max-width: 1340px) 40vw, 540px";

// The portrait original and landscape print have different proportions.
export function Prints() {
  const en = useLang().lang === "en";
  const [portrait, setPortrait] = useState(false);
  return (
    <button type="button" className={styles.sample} aria-pressed={portrait}
      aria-label={en ? "Chupian · See original / See print" : "出片 · 看原片 / 看成片"}
      onClick={() => setPortrait(!portrait)}>
      <span className={styles.photoStack} aria-hidden>
        <span className={styles.original}>
          <Image src={original} alt="" sizes="(max-width: 760px) 31vw, 180px" loading="eager" />
        </span>
        <span className={styles.print}>
          <Image src={print} alt="" sizes={sizes} loading="eager" />
        </span>
      </span>
      <span className={styles.caption} aria-live="polite">
        <span>{portrait ? (en ? "Original · 9:16" : "原片 · 9:16") : (en ? "Print · 16:9" : "成片 · 16:9")}</span>
        <span className={styles.action}>
          <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2 6h14l-4-4m4 10H2l4 4" />
          </svg>
          {portrait ? (en ? "See print" : "看成片") : (en ? "See original" : "看原片")}
        </span>
      </span>
    </button>
  );
}

// The right and left halves of the same scans meet at the spine.
export function Gazetteer() {
  const en = useLang().lang === "en";
  const [turned, setTurned] = useState(false);
  const first = <Image src={tianmu} alt="" sizes={sizes} loading="eager" />;
  const second = <Image src={linan} alt="" sizes={sizes} loading="eager" />;
  return (
    <button type="button" className={styles.sample} aria-pressed={turned}
      aria-label={en ? "Lin’an · Next page / Previous" : "九州志临安卷 · 翻一页 / 翻回去"}
      onClick={() => setTurned(!turned)}>
      <span className={styles.book} aria-hidden>
        <span className={styles.ribbon} />
        <span className={styles.page}>{second}</span>
        <span className={styles.page} data-right>{first}</span>
        <span className={styles.leaf}>
          <span className={styles.page}>{first}</span>
          <span className={styles.page} data-right>{second}</span>
        </span>
        <span className={styles.slip}>九州志<span>臨安</span></span>
      </span>
      <span className={styles.caption} aria-live="polite">
        <span>{turned ? (en ? "Lin’an · 1759" : "临安形胜图 · 1759") : (en ? "West Tianmu · 1876" : "西天目山图 · 1876")}</span>
        <span className={styles.action}>
          {turned ? (en ? "Previous" : "翻回去") : (en ? "Next page" : "翻一页")}
          <svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
            <path d="M3 2h12v9l-5 5H3zM10 16v-5h5" />
          </svg>
        </span>
      </span>
    </button>
  );
}
