"use client";

import Image from "next/image";
import Link from "next/link";
import type { Print } from "@/content/prints";
import { useLang } from "./LangProvider";
import { SectionLabel } from "./Page";
import styles from "./PhotoEssay.module.css";

export type Photo = Pick<Print, "developed" | "alt">;

export default function PhotoEssay({ photos }: { photos: Photo[] }) {
  const { lang } = useLang();
  const en = lang === "en";
  if (!photos.length) return null;

  return (
    <section id="photographs" className={styles.photos}>
      <SectionLabel
        zh="出片"
        en="Prints"
        aside={<Link href="/photography">{en ? "View full roll" : "看整卷"} <span aria-hidden>→</span></Link>}
      />
      <div className={styles.strip}>
        {photos.map(({ developed, alt }, index) => (
          <Link key={developed.src} href={`/photography#frame-${index + 1}`}>
            <Image
              src={developed}
              alt={alt[lang]}
              placeholder="blur"
              sizes={index === 2
                ? "(max-width: 540px) 47vw, (max-width: 1340px) 20vw, 250px"
                : "(max-width: 540px) 42vw, (max-width: 1340px) 35vw, 445px"}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
