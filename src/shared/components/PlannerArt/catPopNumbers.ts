/** Outlined marker glyphs for the numbers that pop out when the cat is clicked. */
export const CAT_GLYPHS: Record<6 | 7, string> = {
  6: "M33 9C21 9 12 19 12 32c0 10 6 16 13 16s13-6 13-13-5-12-12-12c-7 0-12 4-14 9",
  7: "M11 11c9-2 19-2 28 0-8 10-14 23-16 37",
};

/** The box the glyph paths are drawn in, used to centre them on a point. */
export const CAT_GLYPH_BOX = { centerX: 24, centerY: 28, baseSize: 40 };

export interface CatPopNumber {
  digit: 6 | 7;
  x: number;
  y: number;
  /** Approximate height in the illustration's viewBox units. */
  size: number;
  rotate: number;
  color: string;
  /** Stagger in milliseconds so the numbers pop out one after another. */
  delay: number;
}

const COLORS = {
  sky: "#a5d9fc",
  sun: "#ffcc39",
  pink: "#ff9f90",
  green: "#74bc8b",
  indigo: "#627bed",
  coral: "#ff754d",
  amber: "#ffd244",
  orange: "#ff875f",
} as const;

/** Six sixes and seven sevens scattered around the cat. */
export const CAT_POP_NUMBERS: CatPopNumber[] = [
  { digit: 6, x: 180, y: 58, size: 34, rotate: -14, color: COLORS.sun, delay: 0 },
  { digit: 7, x: 122, y: 110, size: 40, rotate: 10, color: COLORS.pink, delay: 30 },
  { digit: 6, x: 96, y: 184, size: 30, rotate: 16, color: COLORS.green, delay: 60 },
  { digit: 7, x: 122, y: 248, size: 30, rotate: -8, color: COLORS.indigo, delay: 90 },
  { digit: 7, x: 244, y: 30, size: 28, rotate: -6, color: COLORS.coral, delay: 120 },
  { digit: 6, x: 310, y: 28, size: 36, rotate: 12, color: COLORS.amber, delay: 150 },
  { digit: 7, x: 382, y: 50, size: 32, rotate: -10, color: COLORS.sky, delay: 180 },
  { digit: 6, x: 442, y: 92, size: 30, rotate: 14, color: COLORS.pink, delay: 210 },
  { digit: 7, x: 472, y: 154, size: 40, rotate: 8, color: COLORS.sun, delay: 240 },
  { digit: 6, x: 452, y: 220, size: 28, rotate: -12, color: COLORS.green, delay: 270 },
  { digit: 7, x: 380, y: 280, size: 32, rotate: 16, color: COLORS.orange, delay: 300 },
  { digit: 6, x: 300, y: 288, size: 26, rotate: -9, color: COLORS.indigo, delay: 330 },
  { digit: 7, x: 218, y: 282, size: 28, rotate: 7, color: COLORS.amber, delay: 360 },
];
