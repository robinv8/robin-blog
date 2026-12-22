"use client";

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

export function PageHero({
  zh, en, desc, descEn, aside, id,
}: HeadingProps & { desc?: string; descEn?: string }) {
  const { lang } = useLang();
  const description = lang === "en" ? descEn ?? desc : desc;
  return (
    <div className={styles.hero} id={id}>
      <div>
        <h1>{lang === "en" ? en : zh}</h1>
        {description && <p>{description}</p>}
      </div>
      {aside}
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
