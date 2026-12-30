"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Bi } from "@/content/profile";
import { useLang } from "../components/LangProvider";
import styles from "./About.module.css";

export type Snapshot = { src: string | StaticImageData; alt: Bi; title: Bi; href: string };

export default function PhotoStack({ photos }: { photos: Snapshot[] }) {
  const { lang } = useLang();
  const en = lang === "en";
  const [position, setPosition] = useState<number | null>(null);
  const index = position ?? 0;
  const start = useRef<{ x: number; y: number } | null>(null);
  const current = photos[index];

  function step(by: number) {
    setPosition(i => ((i ?? 0) + by + photos.length) % photos.length);
  }

  return (
    <section
      className={styles.still}
      aria-label={en ? "Snapshots" : "生活照片"}
      onKeyDown={e => {
        if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <Link
        className={styles.stack}
        href={current.href}
        data-turned={position === null ? undefined : true}
        prefetch={false}
        aria-label={en ? `View in album – ${current.alt.en}` : `在相册里看，${current.alt.zh}`}
        onTouchStart={e => {
          const touch = e.touches[0];
          start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={e => {
          if (!start.current) return;
          const dx = e.changedTouches[0].clientX - start.current.x;
          const dy = e.changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
            if (e.cancelable) e.preventDefault();
            step(dx > 0 ? -1 : 1);
          }
        }}
      >
        {photos.map(({ src, alt, title, href }, i) => (
          <span
            key={href} className={styles.print} aria-hidden={i !== index}
            data-depth={(i - index + photos.length) % photos.length}
          >
            {typeof src === "string" ? (
              // The bridge is hosted in the original public album.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={alt[lang]} width={1024} height={768} draggable={false} />
            ) : (
              <Image src={src} alt={alt[lang]} draggable={false} placeholder="blur"
                sizes="(max-width: 570px) 65vw, (max-width: 780px) 345px, (max-width: 1340px) 31vw, 400px" />
            )}
            <span className={styles.caption}>{title[lang]} <span aria-hidden>↗</span></span>
          </span>
        ))}
      </Link>
      <div className={styles.coffee}>
        <Image src="/coffee.webp" width={900} height={600} alt="" unoptimized draggable={false} />
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => step(-1)} aria-label={en ? "Previous photo" : "上一张"}>←</button>
        <span aria-live="polite" aria-atomic="true">
          <span className="sr-only">{current.title[lang]} </span>
          {index + 1} / {photos.length}
        </span>
        <button type="button" onClick={() => step(1)} aria-label={en ? "Next photo" : "下一张"}>→</button>
      </div>
    </section>
  );
}
