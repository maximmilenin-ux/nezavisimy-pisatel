import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = await readFile(path.join(root, 'public', 'icon.svg'));

async function renderPng(size) {
  return sharp(svg, { density: 192 })
    .resize(size, size)
    .png()
    .toBuffer();
}

async function writeIco(destination, sizes) {
  const images = await Promise.all(sizes.map(async (size) => ({
    size,
    data: await renderPng(size),
  })));
  const directorySize = 6 + images.length * 16;
  let imageOffset = directorySize;
  const header = Buffer.alloc(directorySize);

  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  for (const [index, image] of images.entries()) {
    const entryOffset = 6 + index * 16;
    header.writeUInt8(image.size === 256 ? 0 : image.size, entryOffset);
    header.writeUInt8(image.size === 256 ? 0 : image.size, entryOffset + 1);
    header.writeUInt8(0, entryOffset + 2);
    header.writeUInt8(0, entryOffset + 3);
    header.writeUInt16LE(1, entryOffset + 4);
    header.writeUInt16LE(32, entryOffset + 6);
    header.writeUInt32LE(image.data.length, entryOffset + 8);
    header.writeUInt32LE(imageOffset, entryOffset + 12);
    imageOffset += image.data.length;
  }

  await writeFile(destination, Buffer.concat([header, ...images.map(({ data }) => data)]));
}

await mkdir(path.join(root, 'build'), { recursive: true });
await mkdir(path.join(root, 'public'), { recursive: true });
await Promise.all([
  writeFile(path.join(root, 'build', 'icon.png'), await renderPng(512)),
  writeFile(path.join(root, 'public', 'apple-touch-icon.png'), await renderPng(180)),
  writeIco(path.join(root, 'build', 'icon.ico'), [16, 32, 48, 256]),
  writeIco(path.join(root, 'public', 'favicon.ico'), [16, 32, 48, 256]),
]);
