/**
 * 把源插画压缩成网页可用的背景图。
 * 用法：node scripts/make-background.mjs
 */
import sharp from "sharp";
import { stat } from "node:fs/promises";

const SRC = "background.png";
const OUT_DIR = "public";

const targets = [
  { name: "bg-1920.jpg", width: 1920, quality: 76 },
  { name: "bg-1280.jpg", width: 1280, quality: 74 },
  { name: "bg-768.jpg", width: 768, quality: 72 },
];

for (const target of targets) {
  await sharp(SRC)
    .resize({ width: target.width, withoutEnlargement: true })
    .jpeg({ quality: target.quality, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toFile(`${OUT_DIR}/${target.name}`);
  const info = await stat(`${OUT_DIR}/${target.name}`);
  console.log(
    `${target.name.padEnd(14)} ${(info.size / 1024).toFixed(0).padStart(5)} KB`
  );
}

// 生成一张极小尺寸的模糊占位图，用作渐进加载的底图
await sharp(SRC)
  .resize({ width: 32, withoutEnlargement: true })
  .blur(1.2)
  .jpeg({ quality: 40 })
  .toFile(`${OUT_DIR}/bg-placeholder.jpg`);

const meta = await sharp(SRC).metadata();
console.log(`\n源图 ${meta.width}x${meta.height}`);
console.log(
  `占位图 ${((await stat(`${OUT_DIR}/bg-placeholder.jpg`)).size / 1024).toFixed(
    0
  )} KB`
);
