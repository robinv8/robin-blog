"use client";

import Image from "next/image";
import { useState } from "react";
import { useLang } from "@/app/components/LangProvider";
import before from "@/content/prints/greenway_before.jpg";
import after from "@/content/prints/greenway_after.jpg";
import styles from "./Story.module.css";

export default function Greenway() {
  const en = useLang().lang === "en";
  const [original, setOriginal] = useState(false);
  const action = original ? (en ? "See print" : "看成片") : (en ? "See original" : "看原片");
  return (
    <figure className={styles.greenway}>
      <button type="button" onClick={() => setOriginal(!original)} aria-label={action}>
        {[after, before].map((src, i) => (
          <Image key={src.src} src={src} sizes="(max-width: 760px) 90vw, 440px"
            aria-hidden={original !== Boolean(i)}
            alt={en ? "Qingshan Lake Greenway lined with tall trees in December" : "青山湖绿道两旁的杉树，路面上有彩色标线和白色地名"} />
        ))}
        <span>{action} ⇄</span>
      </button>
      <figcaption aria-live="polite">
        {original ? (en ? "Original" : "原片") : (en ? "Chupian · AI" : "出片 · AI 成片")}
        <span>{en ? "Qingshan Lake Greenway" : "青山湖绿道"}</span>
      </figcaption>
    </figure>
  );
}
