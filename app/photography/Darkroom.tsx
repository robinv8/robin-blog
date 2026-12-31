"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { roll, type Print } from "@/content/prints";
import { useLang } from "../components/LangProvider";
import styles from "./Darkroom.module.css";

const number = (i: number) => String(i).padStart(2, "0");

function Exposure({ photo, original, large = false }: { photo: Print; original: boolean; large?: boolean }) {
  const { lang } = useLang();
  return (
    <span className={styles.exposure}>
      {[photo.developed, photo.original].map((image, index) => {
        const active = Number(original) === index;
        return (
          <span className={styles.paper} key={image.src} aria-hidden={!active}>
            <Image src={image} alt={photo.alt[lang]} placeholder="blur" draggable={false}
              loading="eager" fetchPriority={index ? "auto" : "high"}
              sizes={large ? "100vw" : "(max-width: 760px) 92vw, (max-width: 1350px) 66vw, 855px"} />
          </span>
        );
      })}
    </span>
  );
}

export default function Darkroom() {
  const { lang } = useLang();
  const en = lang === "en";
  const [index, setIndex] = useState(0);
  const [original, setOriginal] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const photo = roll[index];
  const hint = original ? (en ? "Release for print" : "松开看成片") : (en ? "Hold for original" : "按住看原片");

  const release = useCallback(() => {
    window.clearTimeout(timer.current);
    gesture.current = null;
    setOriginal(false);
  }, []);

  const choose = useCallback((position: number) => {
    release();
    const next = (position + roll.length) % roll.length;
    setIndex(next);
    window.history.replaceState(null, "", `#frame-${next + 1}`);
  }, [release]);

  const step = useCallback((delta: number) => choose(index + delta), [choose, index]);

  useEffect(() => {
    function readFrame() {
      const frame = Number(/^#frame-(\d+)$/.exec(window.location.hash)?.[1]);
      setIndex(frame > 0 && frame <= roll.length ? frame - 1 : 0);
    }
    readFrame();
    window.addEventListener("hashchange", readFrame);
    return () => window.removeEventListener("hashchange", readFrame);
  }, []);

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "Escape") release();
    }
    window.addEventListener("keydown", key);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", release);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", release);
    };
  }, [release, step]);

  // A short delay on touch allows a vertical scroll or a horizontal swipe
  // without flashing the original. Pointer capture also handles release outside.
  const compare: React.ButtonHTMLAttributes<HTMLButtonElement> = {
    "aria-pressed": original,
    onPointerDown(e) {
      if (e.button !== 0 || !e.isPrimary) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      if (e.currentTarget.hasAttribute("data-swipe") && e.pointerType === "touch") {
        timer.current = window.setTimeout(() => setOriginal(true), 140);
      } else setOriginal(true);
    },
    onPointerMove(e) {
      const start = gesture.current;
      if (start?.id === e.pointerId && Math.abs(e.clientX - start.x) > 12) {
        window.clearTimeout(timer.current);
      }
    },
    onPointerUp(e) {
      const start = gesture.current;
      if (start?.id !== e.pointerId) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      release();
      if (!original && e.pointerType === "touch" && e.currentTarget.hasAttribute("data-swipe")
        && Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        step(dx < 0 ? 1 : -1);
      }
    },
    onLostPointerCapture: release,
    onPointerCancel: release,
    onBlur: release,
    onContextMenu: e => e.preventDefault(),
    onKeyDown(e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) setOriginal(true);
      }
    },
    onKeyUp(e) {
      if (e.key === " " || e.key === "Enter") release();
    },
  };

  const paging = (
    <div className={styles.paging}>
      <button type="button" aria-label={en ? "Previous photo" : "上一张"} onClick={() => step(-1)}>
        <svg viewBox="0 0 30 20" aria-hidden><path d="M28 10H2m8-8-8 8 8 8" /></svg>
      </button>
      <span>{number(index + 1)} <i>/</i> {number(roll.length)}</span>
      <button type="button" aria-label={en ? "Next photo" : "下一张"} onClick={() => step(1)}>
        <svg viewBox="0 0 30 20" aria-hidden><path d="M2 10h26m-8-8 8 8-8 8" /></svg>
      </button>
    </div>
  );
  const label = [photo.title[lang], hint].join(" · ");
  return (
    <div className={styles.darkroom}>
      <h1>{en ? "Prints" : "出片"}</h1>
      <button type="button" className={styles.camera} {...compare}>
        <Image src="/darkroom-camera.webp" alt="" unoptimized width={600} height={400} draggable={false} preload />
        <span>
          <svg aria-hidden viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="8" /><circle cx="10" cy="10" r="4.5" fill="currentColor" stroke="none" />
          </svg>
          {hint}
        </span>
      </button>
      {paging}
      <figure className={styles.mainPrint}>
        <button className={styles.stage} type="button" aria-label={label} data-swipe {...compare}>
          <Exposure photo={photo} original={original} />
        </button>
        <figcaption className={styles.caption}>
          <div aria-live="polite" aria-atomic="true">
            <h2>{photo.title[lang]}</h2>
            <p>{photo.caption[lang]}</p>
          </div>
          <button type="button" aria-haspopup="dialog" onClick={() => {
            release();
            dialog.current?.showModal();
            setExpanded(true);
          }}>
            <svg viewBox="0 0 20 20" aria-hidden><path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" /></svg>
            {en ? "Enlarge" : "放大"}
          </button>
        </figcaption>
      </figure>
      <div className={styles.strip} role="group" aria-label={en ? "Film strip" : "选择照片"}>
        {roll.map((item, i) => (
          <button type="button" id={`frame-${i + 1}`} key={item.developed.src} aria-current={i === index ? "true" : undefined}
            aria-label={number(i + 1) + " " + item.title[lang]}
            title={item.caption[lang]}
            onClick={() => choose(i)}>
            <Image src={item.developed} alt={item.alt[lang]} draggable={false}
              sizes="(max-width: 760px) 18vw, (max-width: 1340px) 16vw, 210px" />
            <span aria-hidden>{number(i + 1)}</span>
          </button>
        ))}
      </div>
      <dialog className={styles.viewer} ref={dialog} aria-label={en ? "Enlarged print" : "出片大图"}
        onClose={() => { release(); setExpanded(false); }}>
        <div className={styles.tools}>
          <span aria-live="polite">{photo.title[lang]}</span>
          <button type="button" onClick={() => dialog.current?.close()} aria-label={en ? "Close" : "关闭"}>
            <svg viewBox="0 0 20 20" aria-hidden><path d="m3 3 14 14M17 3 3 17" /></svg>
          </button>
        </div>
        <button type="button" className={styles.large} aria-label={label} data-swipe {...compare}>
          {expanded && <Exposure photo={photo} original={original} large />}
        </button>
        <div className={styles.tools}>
          <button type="button" className={styles.hold} {...compare}>{hint}</button>
          {paging}
        </div>
      </dialog>
    </div>
  );
}
