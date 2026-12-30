import type { Bi } from "./profile";

export const pageTitles = {
  "/posts": { zh: "写作", en: "Writing" },
  "/projects": { zh: "作品", en: "Work" },
  "/photography": { zh: "出片", en: "Prints" },
  "/about": { zh: "关于我", en: "About me" },
  "/books": { zh: "书架", en: "Bookshelf" },
  "/friends": { zh: "友链", en: "Friends" },
  "/search": { zh: "搜索", en: "Search" },
  "/tags": { zh: "标签", en: "Tags" },
} satisfies Record<string, Bi>;

export function albumTitle(title?: string): Bi {
  return !title || title === "摄影记录"
    ? { zh: "以前的随手拍", en: "Earlier photos" }
    : { zh: title, en: title };
}
