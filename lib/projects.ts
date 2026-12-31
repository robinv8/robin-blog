export const WORK_KIND = {
  photo: { zh: "摄影", en: "Photography" },
  writing: { zh: "在写", en: "In progress" },
  android: { zh: "Android", en: "Android" },
  clock: { zh: "像素时钟", en: "Pixel clock" },
  extension: { zh: "浏览器扩展", en: "Extension" },
  web: { zh: "网页工具", en: "Web app" },
};

export type Work = {
  id: string;
  group: "feature" | "everyday" | "dev";
  zh: string;
  en: string;
  url: `https://${string}`;
  descZh: string;
  descEn: string;
  kind: keyof typeof WORK_KIND;
};

export const WORKS: Work[] = [
  {
    id: "dipian",
    group: "feature",
    zh: "出片",
    en: "Chupian",
    url: "https://chupian.robinren.me",
    descZh: "竖着拍的桥，横着看会怎么样？",
    descEn: "What if I’d turned the camera sideways?",
    kind: "photo",
  },
  {
    id: "jiuzhou",
    group: "feature",
    zh: "九州志",
    en: "Jiuzhou",
    url: "https://jiuzhou.world",
    descZh: "从杭州临安写起的一部地方志。",
    descEn: "A local gazetteer starting in Lin’an, Hangzhou.",
    kind: "writing",
  },
  {
    id: "xiaotonghua",
    group: "everyday",
    zh: "小通话",
    en: "Xiaotonghua",
    url: "https://xiaotonghua.robinren.me/",
    descZh: "让孩子和 AI 朋友小安打电话、聊聊天。",
    descEn: "Kids can call or text Xiao’an, an AI friend.",
    kind: "android",
  },
  {
    id: "mini-time",
    group: "everyday",
    zh: "迷你时光",
    en: "Mini Time",
    url: "https://clock.robinren.me/",
    descZh: "一只 64 × 64 的像素时钟，可以用自己的照片做表盘。",
    descEn: "A 64 × 64 pixel clock that turns your own photos into clock faces.",
    kind: "clock",
  },
  {
    id: "x-history",
    group: "everyday",
    zh: "X History",
    en: "X History",
    url: "https://x-history.robinren.me/",
    descZh: "找回在 X 上看过却忘了收藏的帖子。",
    descEn: "Find posts I forgot to bookmark on X.",
    kind: "extension",
  },
  {
    id: "webshift",
    group: "dev",
    zh: "WebShift",
    en: "WebShift",
    url: "https://webshift.app/",
    descZh: "用一句话或一个旧网址搭个新网站。",
    descEn: "Build a site from a sentence or an existing URL.",
    kind: "web",
  },
];
