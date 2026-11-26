/** Slices the five-expression sticker sheet into one image per mood (1 rough ... 5 radiant). Run: node scripts/moods.mjs */
import sharp from "sharp";
import { cutout } from "./cutout.mjs";

const sheet = await (await cutout("scripts/assets/mood-her-source.png")).png().toBuffer();
const { width, height } = await sharp(sheet).metadata();
const edges = [0, 0.21, 0.4075, 0.5985, 0.794, 1].map((f) => Math.round(f * width));
const centres = [0.106, 0.305, 0.5075, 0.6985, 0.8935].map((f) => Math.round(f * width));
// Same box around every head, so the face doesn't jump in size between moods.
const top = Math.round(height * 0.14), tall = Math.round(height * 0.72), wide = Math.round(width * 0.2);

for (let i = 0; i < 5; i++) {
  const left = Math.max(edges[i], centres[i] - wide / 2) | 0;
  const right = Math.min(edges[i + 1], centres[i] + wide / 2) | 0;
  const face = await sharp(sheet).extract({ left, top, width: right - left, height: tall }).toBuffer();
  const padLeft = Math.max(0, left - (centres[i] - wide / 2)) | 0;
  const framed = await sharp(face).extend({ left: padLeft, right: Math.max(0, wide - padLeft - (right - left)), background: "#0000" }).toBuffer();
  await sharp(framed).resize({ width: 520 }).png({ compressionLevel: 9 }).toFile(`public/icon-mood-her-${i + 1}.png`);
}
