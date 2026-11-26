/** Regenerates the logo and app icons from scripts/assets/logo-source.png. Run: node scripts/logo.mjs */
import sharp from "sharp";
import { cutout } from "./cutout.mjs";

const logo = await sharp(await (await cutout("scripts/assets/logo-source.png")).png().toBuffer()).trim().toBuffer();
await sharp(logo).resize({ width: 800 }).png({ compressionLevel: 9 }).toFile("public/icon-logo.png");

async function icon(file, size, scale) {
  const art = await sharp(logo).resize(Math.round(size * scale), Math.round(size * scale), { fit: "inside" }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#ffe9de" } })
    .composite([{ input: art, gravity: "centre" }]).png().toFile(file);
}
await icon("app/icon.png", 256, 0.96);
await icon("app/apple-icon.png", 180, 0.92);
await icon("public/icon-192.png", 192, 0.92);
await icon("public/icon-512.png", 512, 0.92);
await icon("public/icon-maskable-512.png", 512, 0.74); // keeps both faces inside the safe zone

// One face each for the "Who's here?" picker. The gap between the two heads is just right of centre.
const meta = await sharp(logo).metadata();
const split = Math.round(meta.width * 0.506);
for (const [name, left, w] of [["her", 0, split], ["him", split, meta.width - split]]) {
  const half = await sharp(logo).extract({ left, top: 0, width: w, height: meta.height }).toBuffer();
  const face = await sharp(half).trim().toBuffer();
  await sharp(face).resize(360, 420, { fit: "contain", position: "bottom", background: "#0000" }).png({ compressionLevel: 9 }).toFile(`public/icon-face-${name}.png`);
}
