import type { StaticImageData } from "next/image";
import type { Bi } from "../profile";
import bikes from "./bikes_after.jpg";
import bikesOriginal from "./bikes_before.jpg";
import boardwalk from "./boardwalk_after.jpg";
import boardwalkOriginal from "./boardwalk_before.jpg";
import greenway from "./greenway_after.jpg";
import greenwayOriginal from "./greenway_before.jpg";
import forest from "./forest_after.jpg";
import forestOriginal from "./forest_before.jpg";
import canal from "./canal_after.jpg";
import canalOriginal from "./canal_before.jpg";

export type Print = {
  title: Bi;
  caption: Bi;
  alt: Bi;
  original: StaticImageData;
  developed: StaticImageData;
};

// Hand-picked pairs only. The first three prints also appear on the home page.
export const roll: Print[] = [
  {
    title: { zh: "湖边歇脚", en: "A lakeside break" },
    caption: { zh: "车往湖边一停，头盔就挂在车座上。", en: "Bikes by the lake, a helmet hanging from the saddle." },
    alt: { zh: "两辆自行车停在湖边的木平台上，远处是山", en: "Two bikes on a wooden deck with a lake and hills beyond" },
    original: bikesOriginal, developed: bikes,
  },
  {
    title: { zh: "栈道的弯", en: "Around the bend" },
    caption: { zh: "竖着拍的。冲成横幅，才看清这道弯。", en: "I shot this vertically. The wide print brings out the curve." },
    alt: { zh: "太阳落到山边，弧形的木栈道绕过金色的湖面", en: "A curved boardwalk over a lake at sunset" },
    original: boardwalkOriginal, developed: boardwalk,
  },
  {
    title: { zh: "青山湖绿道", en: "Qingshan Lake Greenway" },
    caption: { zh: "十二月，绿道两旁的杉树都红了。", en: "In December the trees along the path turn russet." },
    alt: { zh: "一条笔直的绿道穿过两排高高的杉树", en: "A straight path between two rows of tall trees" },
    original: greenwayOriginal, developed: greenway,
  },
  {
    title: { zh: "水上森林", en: "A forest on water" },
    caption: { zh: "乍一看，还以为树底下是草地。", en: "At first glance the water looks like grass." },
    alt: { zh: "阳光穿过树干，照在铺满浮萍的水面上", en: "Light through tree trunks on water covered in duckweed" },
    original: forestOriginal, developed: forest,
  },
  {
    title: { zh: "暮色里的石拱桥", en: "Blue hour" },
    caption: { zh: "桥上的灯亮了，天还蓝着。", en: "The bridge lights are on and the sky is still blue." },
    alt: { zh: "黄昏时亮起灯的石拱桥，桥下的水面映着楼和树", en: "A lit stone bridge, city buildings and trees reflected at dusk" },
    original: canalOriginal, developed: canal,
  },
];
