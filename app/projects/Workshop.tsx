"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "../components/LangProvider";
import styles from "./Projects.module.css";

export default function Workshop({ bridge }: { bridge?: { src: string; href: string } }) {
  const { lang } = useLang();
  const en = lang === "en";
  const [missing, setMissing] = useState(false);
  return (
    <div className={styles.desk}>
      {bridge && !missing && (
        <Link href={bridge.href} className={styles.sketch}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bridge.src} alt={en ? "My photo of the orange footbridge" : "我拍的橙色步行桥"}
            ref={image => { if (image?.complete && !image.naturalWidth) setMissing(true); }}
            onError={() => setMissing(true)} />
          <span>{en ? "My bridge photo" : "我拍的小桥"} <span aria-hidden>↗</span></span>
        </Link>
      )}
      <Link href="/#weekend" className={styles.printer}>
        <Image src="/printer.webp" alt={en ? "A 3D printer making an orange bridge" : "正在打印橙色小桥的 3D 打印机"}
          width={720} height={720} unoptimized preload />
        <span className={styles.knob} aria-hidden />
        <svg viewBox="0 0 42 55" width="42" height="55" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M39 51Q7 47 10 4M2 14L10 4L17 16" stroke="#ffe3c0" strokeWidth="4" />
          <path d="M39 51Q7 47 10 4M2 14L10 4L17 16" stroke="#582808" strokeWidth="1.5" />
        </svg>
        <span className={styles.seeClock}>{en ? "Go for a ride" : "去骑车"}</span>
      </Link>
    </div>
  );
}
