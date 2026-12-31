"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useLang } from "./LangProvider";

const noopSubscribe = () => () => {};

type SwitchProps = { translation?: string | null };

function LangSwitch({ translation }: SwitchProps) {
  const { lang, setLang } = useLang();
  if (translation === null) return null;
  const label = lang === "zh" ? "Switch to English" : "切换到中文";
  const content = lang === "zh" ? "EN" : "中";
  if (translation) {
    return <Link href={translation} hrefLang={lang === "zh" ? "en" : "zh-CN"} title={label} aria-label={label}>{content}</Link>;
  }
  return (
    <button onClick={() => setLang(lang === "zh" ? "en" : "zh")} title={label} aria-label={label}>
      {content}
    </button>
  );
}

function ThemeSwitch() {
  const { lang } = useLang();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? (lang === "en" ? "light" : "浅色") : lang === "en" ? "dark" : "深色";

  return (
    <button onClick={() => setTheme(isDark ? "light" : "dark")} title={label}
      aria-label={lang === "en" ? `Switch to ${label} mode` : `切换到${label}模式`}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <g className="hidden dark:block">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        </g>
        <path className="dark:hidden" d="M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z" />
      </svg>
    </button>
  );
}

export default function Toggles({ translation }: SwitchProps) {
  return (
    <>
      <LangSwitch translation={translation} />
      <ThemeSwitch />
    </>
  );
}
