"use client";

import type { ReactNode } from "react";
import { prints } from "@/content/photography";
import { useLang } from "../../components/LangProvider";
import PhotoViewer from "../../components/PhotoViewer";
import styles from "../Album.module.css";

export type AlbumPhoto = { id: string; src: string; alt: string };

export default function AlbumGallery({ photos, children }: { photos: AlbumPhoto[]; children: ReactNode }) {
  const { lang } = useLang();
  const en = lang === "en";
  if (!photos.length) return children;

  const frames = photos.map((photo, index) => {
    const print = prints.find(p => photo.src.includes(p.file));
    return {
      ...photo, print,
      alt: photo.alt || print?.alt[lang] || (en ? `Photo ${index + 1}` : `照片 ${index + 1}`),
    };
  });
  const triptych = frames.length === 3 && frames.every(frame => frame.print);

  return (
    <PhotoViewer photos={frames}>
      {open => children ? (
        <>
          <button type="button" className={styles.browse} aria-haspopup="dialog" onClick={e => open(frames[0].id, e)}>
            {en ? "View photos" : "放大看图"} <span aria-hidden>↗</span>
          </button>
          {children}
        </>
      ) : (
        <ol className={styles.frames} data-triptych={triptych}>
          {frames.map(({ id, src, alt, print }, i) => (
            <li key={id} style={print ? { flexGrow: print.width / print.height } : undefined}>
              <button id={print?.anchor} type="button" aria-haspopup="dialog" onClick={e => open(id, e)}
                aria-label={en ? `Enlarge ${alt}` : `查看大图，${alt}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} width={print?.width} height={print?.height} loading={i && !triptych ? "lazy" : "eager"} />
                <span className={styles.caption}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {alt}
                  <span aria-hidden>↗</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </PhotoViewer>
  );
}
