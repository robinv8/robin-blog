"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useLang } from "./LangProvider";
import styles from "./Site.module.css";

export function PageShell({ children }: { children: ReactNode }) {
  return <div className={styles.content}>{children}</div>;
}

type HeadingProps = {
  zh: string;
  en: string;
  aside?: ReactNode;
  id?: string;
  no?: string;
};

type HeroProps = HeadingProps & {
  desc?: string;
  descEn?: string;
  illustration?: "typewriter" | "printer" | "coffee";
  children?: ReactNode;
};

export function PageHero({ zh, en, desc, descEn, aside, id, illustration, children }: HeroProps) {
  const { lang } = useLang();
  const description = lang === "en" ? descEn ?? desc : desc;
  return (
    <div className={styles.hero} id={id} data-art={illustration}>
      <div>
        <h1>{lang === "en" ? en : zh}</h1>
        {description && <p>{description}</p>}
        {children}
        {illustration && aside && <div className={styles.below}>{aside}</div>}
      </div>
      {illustration ? (
        <div className={styles.model} aria-hidden>
          <Image src={`/${illustration}.webp`} alt="" width={illustration === "printer" ? 720 : 900}
            height={illustration === "printer" ? 720 : 600} unoptimized preload />
        </div>
      ) : aside}
    </div>
  );
}

export function SectionLabel({ zh, en, aside, id }: HeadingProps) {
  const { lang } = useLang();
  return (
    <div className={styles.heading} id={id}>
      <h2>{lang === "en" ? en : zh}</h2>
      {aside}
    </div>
  );
}
