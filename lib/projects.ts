export type WorkStatus = "live-charging" | "live" | "writing" | "shipped-quiet" | "local";

export type Work = {
  id: string;
  zh: string;
  en: string;
  /** Optional mono tag shown in both languages, e.g. a short alias */
  aka?: string;
  url?: string;
  descZh: string;
  descEn: string;
  status: WorkStatus;
};

export const WORK_STATUS: Record<WorkStatus, { zh: string; en: string }> = {
  "live-charging": { zh: "在线 · 收费", en: "LIVE · CHARGING" },
  live: { zh: "在线", en: "LIVE" },
  writing: { zh: "在写", en: "WRITING" },
  "shipped-quiet": { zh: "已上线 · 安静", en: "SHIPPED · QUIET" },
  local: { zh: "本地", en: "LOCAL" },
};

/** Current public works. */
export const WORKS: Work[] = [
  {
    id: "dipian",
    zh: "底片",
    en: "DIPIAN",
    url: "https://dipian.robinren.me",
    descZh: "给拍好的照片换个构图。",
    descEn: "Reframe a photo after taking it.",
    status: "live-charging",
  },
  {
    id: "aura",
    zh: "Aura",
    en: "Aura",
    url: "https://aura.robinren.me",
    descZh: "每天整理一份阅读简报。",
    descEn: "A daily reading digest.",
    status: "live",
  },
  {
    id: "jiuzhou",
    zh: "九州志",
    en: "JIUZHOU",
    url: "https://jiuzhou.world",
    descZh: "写地方志，从杭州临安写起。",
    descEn: "A local gazetteer starting in Lin’an, Hangzhou.",
    status: "writing",
  },
  {
    id: "huixin",
    zh: "会心",
    en: "HUIXIN",
    url: "https://huixin.robinren.me",
    descZh: "想不好怎么回微信时，看看有哪些回法。",
    descEn: "Suggestions for replying to a WeChat message.",
    status: "shipped-quiet",
  },
  {
    id: "md-converter",
    zh: "md-converter",
    en: "md-converter",
    url: "https://md.robinren.me",
    descZh: "把大文件和扫描件转成 Markdown。",
    descEn: "Convert large documents and scans to Markdown.",
    status: "live",
  },
  {
    id: "project-prompt",
    zh: "Project Prompt",
    en: "Project Prompt",
    url: "https://project-prompt.com",
    descZh: "把想法写成编程助手能执行的任务。",
    descEn: "Turn an idea into a task for a coding agent.",
    status: "live",
  },
];
