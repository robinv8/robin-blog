"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { siteConfig } from "@/site.config";
import { useLang } from "../components/LangProvider";
import styles from "./Contact.module.css";

export default function Contact() {
  const en = useLang().lang === "en";
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);
  const copyLabel = en ? "Copy email address" : "复制邮箱地址";

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), feedback === "copied" ? 2000 : 4500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyEmail() {
    setFeedback(null);
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setFeedback("copied");
    } catch {
      setFeedback("manual");
    }
  }

  return (
    <div className={styles.contact}>
      <div className={styles.email}>
        <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        <button type="button" onClick={copyEmail} aria-label={copyLabel} title={copyLabel}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
            strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {feedback === "copied" ? (
              <path d="m3 10 4.5 4.5L17 5" className={styles.check} />
            ) : (
              <>
                <rect x="7" y="7" width="10" height="11" rx="2" />
                <path d="M4 13a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2" />
              </>
            )}
          </svg>
        </button>
        <span className={styles.feedback} role="status" aria-live="polite">
          {feedback === "copied" && (en ? "Copied" : "已复制")}
          {feedback === "manual" && (en ? "Please copy manually" : "请手动复制邮箱地址")}
        </span>
      </div>
      <div className={styles.social}>
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden>↗</span></a>
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden>↗</span></a>
      </div>
    </div>
  );
}
