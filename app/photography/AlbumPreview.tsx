"use client";

import Link from "next/link";
import { useState } from "react";
import { prints } from "@/content/photography";
import { useLang } from "../components/LangProvider";
import styles from "./Album.module.css";

export default function AlbumPreview({ href, title, date, images }: {
  href: string;
  title: string;
  date: string;
  images: string[];
}) {
  const { lang } = useLang();
  const [missing, setMissing] = useState<string[]>([]);
  const photos = images.filter(src => !missing.includes(src));
  const skip = (src: string) => setMissing(prev => prev.includes(src) ? prev : [...prev, src]);
  return (
    <Link href={href} className={styles.album}>
      {photos.length > 0 && (
        <div className={styles.sheet} data-count={photos.length}>
          {photos.map(src => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={prints.find(p => src.includes(p.file))?.alt[lang] ?? ""}
              ref={img => { if (img?.complete && !img.naturalWidth) skip(src); }}
              onError={() => skip(src)}
            />
          ))}
        </div>
      )}
      <div className={styles.caption}>
        <h2>{title} <span aria-hidden>→</span></h2>
        <time dateTime={date}>{date.replaceAll("-", ".")}</time>
      </div>
    </Link>
  );
}
