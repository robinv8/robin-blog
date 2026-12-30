// A tiny animated 64 by 16 LED panel. Coordinates are measured in bulbs.
const width = 64;
const height = 16;
const pitch = 8;
type Pixel = (x: number, y: number, color: string) => void;

export const digits = [
  "0111110/1100011/1100011/1100011/1100011/1100011/1100011/1100011/1100011/0111110",
  "0001100/0011100/0111100/0001100/0001100/0001100/0001100/0001100/0001100/0111110",
  "0111110/1100011/0000011/0000011/0000110/0001100/0011000/0110000/1100000/1111111",
  "0111110/1100011/0000011/0000011/0011110/0000011/0000011/0000011/1100011/0111110",
  "0000110/0001110/0011110/0110110/1100110/1100110/1111111/0000110/0000110/0000110",
  "1111111/1100000/1100000/1111110/0000011/0000011/0000011/0000011/1100011/0111110",
  "0011110/0110000/1100000/1100000/1111110/1100011/1100011/1100011/1100011/0111110",
  "1111111/0000011/0000011/0000110/0000110/0001100/0001100/0011000/0011000/0011000",
  "0111110/1100011/1100011/1100011/0111110/1100011/1100011/1100011/1100011/0111110",
  "0111110/1100011/1100011/1100011/1100011/0111111/0000011/0000011/0000110/0111100",
].map(glyph => glyph.split("/"));

const orange = "#ff932f";
const cream = "#ffe7ae";
const coffee = [
  "  ##########   ",
  "  #........### ",
  "  ########## # ",
  "  ########## # ",
  "   ##########  ",
  "    ######     ",
  "               ",
  " ############# ",
];

function clock(pixel: Pixel, time: string, frame: number) {
  coffee.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== " ") pixel(x + 2, y + 6, c === "#" ? cream : "#bc5423");
  }));
  for (let i = 0; i < 3; i++) {
    for (let y = 1; y <= 4; y++) {
      const offset = Math.round(Math.sin(frame * .8 + y + i) * .7);
      pixel(6 + 3 * i + offset, y, y === 1 ? "#9f552c" : orange);
    }
  }
  [...time].forEach((char, i) => {
    if (char === ":") {
      for (const y of [5, 6, 9, 10]) {
        for (const x of [40, 41]) pixel(x, y, frame % 4 < 2 ? orange : "#a54614");
      }
      return;
    }
    const start = [21, 31, 0, 44, 54][i];
    digits[Number(char)].forEach((row, y) => [...row].forEach((bit, x) => {
      if (bit === "1") pixel(start + x, 3 + y, orange);
    }));
  });
}

const bicycle = [
  "   PP    FBB  ",
  "    BPP   B   ",
  "  oo B   Boo  ",
  " o  o BBB o o ",
  "o  BBoooo  B o",
  "o    o  o    o",
  " o  o    o  o ",
  "  oo      oo  ",
];

const riders = [
  [
    "       HH     ",
    "    YYHHHH    ",
    "   YYJJ FF    ",
    "  YYJJJJ      ",
    "   JJJ  J     ",
    ...bicycle,
  ],
  [
    "       HH     ",
    "   TT HHHH    ",
    "  TT TT FF    ",
    " T   JJJ      ",
    "T   JJ  J     ",
    ...bicycle,
  ],
];

// The wheels follow the arch. Pedals turn as the riders cross the river.
function ride(pixel: Pixel, frame: number) {
  const road = (x: number) => Math.round(14 - 1.85 * Math.sin(Math.PI * x / width));
  for (let x = 0; x < width; x++) {
    const y = road(x);
    pixel(x, y + 1, "#ff6321");
    if (x % 6 === 0) pixel(x, y + 2, "#ac4219");
    if ((x + Math.floor(frame / 4)) % 9 < 4) pixel(x, 15, "#358e9a");
  }
  for (const x of [3, 60]) {
    for (let y = 5; y < 14; y++) pixel(x, y, "#876043");
    for (let y = 3; y <= 4; y++) {
      for (let j = -1; j <= 1; j++) pixel(x + j, y, cream);
    }
    pixel(x, 2, orange);
  }
  for (const [index, rider] of riders.entries()) {
    const start = Math.floor((frame % 168) * .6) - 33 + index * 18;
    const bottom = road(start + 7);
    const palette: Record<string, string> = {
      H: index ? "#ffffff" : "#8ac9fb", F: "#ffb265", J: index ? "#ff6622" : "#33e2d0",
      Y: "#ffda28", T: "#d68750",
      P: "#b8a8ff", B: "#efae47", o: "#c3e0ef",
    };
    rider.forEach((row, y) => [...row].forEach((c, x) => {
      const lift = c === "T" && x < 2 && frame % 10 < 5 ? 1 : 0;
      if (palette[c]) pixel(start + x, bottom - 12 + y - lift, palette[c]);
    }));
    const angle = frame * .32 + index * Math.PI;
    pixel(start + 6, bottom - 5, palette.P);
    pixel(start + 6 + Math.round(Math.cos(angle)), bottom - 4 + Math.round(Math.sin(angle)), cream);
  }
}

export function paintDisplay(ctx: CanvasRenderingContext2D, riding: boolean, time: string, frame: number) {
  ctx.clearRect(0, 0, width * pitch, height * pitch);
  function pixel(x: number, y: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc((x + .5) * pitch, (y + .5) * pitch, 3.35, 0, Math.PI * 2);
    ctx.fill();
  }
  if (riding) ride(pixel, frame);
  else clock(pixel, time, frame);
}
