"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { paintDisplay } from "./weekendDisplay";
import styles from "./WeekendClock.module.css";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export default function WeekendClock() {
  const { lang } = useLang();
  const en = lang === "en";
  const panel = useRef<HTMLCanvasElement>(null);
  const [riding, setRiding] = useState(false);
  const [time, setTime] = useState("");

  useEffect(() => {
    const canvas = panel.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let visible = false;
    let frame = riding ? 28 : 0;

    const render = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden) return;
      const now = riding ? "" : localTime.format(new Date());
      if (!riding) setTime(now);
      const still = motion.matches;
      paintDisplay(ctx, riding, now, still ? (riding ? 83 : 0) : frame++);
      if (still && riding) return;
      const delay = still ? 60000 - Date.now() % 60000 : riding ? 65 : 250;
      timer = window.setTimeout(render, delay);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      render();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", render);
    motion.addEventListener("change", render);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", render);
      motion.removeEventListener("change", render);
    };
  }, [riding]);

  return (
    <figure className={styles.figure}>
      <div className={styles.model}>
        <Image
          src="/weekend-couple.webp" width={1260} height={840} unoptimized preload
          alt={en ? "My wife looks back at me as we cycle over the orange bridge. Two families stop by a coffee cart." : "我和太太骑车过橙色拱桥，她回头看着我。两家人在树下的咖啡摊前歇脚。"}
        />
        <canvas
          width={512} height={128} ref={panel} className={styles.display}
          role="img" aria-label={riding ? (en ? "Cycling over the bridge with my wife" : "和太太骑车过桥") : (en ? "Hangzhou time " : "杭州时间 ") + time}
        />
        <span className={styles.lamp} aria-hidden />
      </div>
      <figcaption>
        <span>{riding ? (en ? "Cycling with my wife" : "和太太去骑车") : (en ? "Hangzhou time" : "杭州时间")}</span>
        <button type="button" aria-pressed={riding} onClick={() => setRiding(value => !value)}>
          <span className={styles.dial} aria-hidden />
          <span className={styles.hint}>
            {en ? (riding ? "Show the time" : "Press for a ride") : (riding ? "再按一下看时间" : "按一下，去骑车")}
          </span>
          <svg className={styles.arrow} viewBox="0 0 56 62" aria-hidden fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M53 60Q9 53 9 3M1 15Q8 5 9 2L18 14" stroke="#ffe3c0" strokeWidth="4" />
            <path d="M53 60Q9 53 9 3M1 15Q8 5 9 2L18 14" stroke="#582808" strokeWidth="1.6" />
          </svg>
        </button>
      </figcaption>
    </figure>
  );
}
