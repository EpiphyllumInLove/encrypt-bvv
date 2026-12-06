/**
 * 由 ico.png 生成网站图标（PNG 各尺寸 + 多尺寸 favicon.ico）
 * 用法：node scripts/make-icons.mjs
 */
import sharp from 'sharp';
import { writeFile, stat, mkdir } from 'node:fs/promises';

const SRC = 'ico.png';
const OUT = 'public';

await mkdir(OUT, { recursive: true });

/** 需要输出的 PNG 尺寸 */
const pngTargets = [
  { name: 'icon-32.png', size: 32 },
  { name: 'icon-180.png', size: 180 }, // apple-touch-icon
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
];

for (const { name, size } of pngTargets) {
  await sharp(SRC)
    .resize(size, size, { fit: 'cover' })
    .png({ compressionLevel: 9, palette: true })
    .toFile(`${OUT}/${name}`);
  const s = await stat(`${OUT}/${name}`);
  console.log(`${name.padEnd(18)} ${(s.size / 1024).toFixed(1).padStart(6)} KB`);
}

/**
 * 组装多尺寸 ICO（Vista 起支持内嵌 PNG）。
 */
const icoSizes = [16, 32, 48, 64, 128, 256];
const pngBuffers = [];
for (const size of icoSizes) {
  pngBuffers.push(
    await sharp(SRC).resize(size, size, { fit: 'cover' }).png({ compressionLevel: 9 }).toBuffer()
  );
}

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type = icon
header.writeUInt16LE(icoSizes.length, 4); // image count

const entries = [];
let offset = 6 + 16 * icoSizes.length;
icoSizes.forEach((size, i) => {
  const data = pngBuffers[i];
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width（0 表示 256）
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // 调色板数
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(data.length, 8);
  entry.writeUInt32LE(offset, 12);
  entries.push(entry);
  offset += data.length;
});

const ico = Buffer.concat([header, ...entries, ...pngBuffers]);
await writeFile(`${OUT}/favicon.ico`, ico);
const icoStat = await stat(`${OUT}/favicon.ico`);
console.log(`${'favicon.ico'.padEnd(18)} ${(icoStat.size / 1024).toFixed(1).padStart(6)} KB  (${icoSizes.join('/')})`);
