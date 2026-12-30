import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useLang } from "./LangProvider";
import styles from "./PhotoViewer.module.css";

type Photo = { id: string; src: string; alt: string };
type OpenPhoto = (id: string, event: MouseEvent<HTMLElement>) => void;

export default function PhotoViewer({ photos, children }: {
  photos: Photo[];
  children: (open: OpenPhoto) => ReactNode;
}) {
  const en = useLang().lang === "en";
  const viewer = useRef<HTMLDialogElement>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [selected, setSelected] = useState<string>();
  const index = Math.max(0, photos.findIndex(photo => photo.id === selected));
  const current = trigger ? photos[index] : null;

  useEffect(() => {
    if (trigger) viewer.current?.showModal();
  }, [trigger]);

  const open: OpenPhoto = (id, event) => {
    if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
    event.preventDefault();
    setTrigger(event.currentTarget);
    setSelected(id);
  };

  function step(by: number) {
    setSelected(photos[(index + by + photos.length) % photos.length].id);
  }

  return (
    <>
      {children(open)}
      <dialog
        className={styles.viewer}
        ref={viewer}
        aria-label={en ? "Photo viewer" : "浏览大图"}
        onClose={() => {
          trigger?.focus({ preventScroll: true });
          setTrigger(null);
        }}
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        onTouchStart={e => {
          const touch = e.touches[0];
          swipe.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={e => {
          if (!swipe.current) return;
          const dx = e.changedTouches[0].clientX - swipe.current.x;
          const dy = e.changedTouches[0].clientY - swipe.current.y;
          swipe.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx > 0 ? -1 : 1);
        }}
      >
        <button type="button" className={styles.close} aria-label={en ? "Close" : "关闭"} onClick={() => viewer.current?.close()}>×</button>
        {current && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={current.id} src={current.src} alt={current.alt} />
            <div className={styles.controls}>
              {photos.length > 1 && (
                <button type="button" aria-label={en ? "Previous photo" : "上一张"} onClick={() => step(-1)}>←</button>
              )}
              <div aria-live="polite" aria-atomic="true">
                <p>{current.alt}</p>
                <span>{index + 1} / {photos.length}</span>
              </div>
              {photos.length > 1 && (
                <button type="button" aria-label={en ? "Next photo" : "下一张"} onClick={() => step(1)}>→</button>
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
