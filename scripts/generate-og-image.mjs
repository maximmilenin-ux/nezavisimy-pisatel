import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const fs = await import('node:fs');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fontsDir = path.join(root, 'public', 'fonts');

const WIDTH = 1200;
const HEIGHT = 630;

const BG_COLOR = '#FAF9F6';
const BORDER_COLOR = '#E4E4E7';
const INK_COLOR = '#18181B';
const TEXT_COLOR = '#52525B';
const SUBTITLE_COLOR = '#52525B';
const FOOTER_COLOR = '#71717A';

const serifRegularB64 = fs.readFileSync(path.join(fontsDir, 'DejaVuSerif.ttf')).toString('base64');
const serifBoldB64 = fs.readFileSync(path.join(fontsDir, 'DejaVuSerif-Bold.ttf')).toString('base64');

const nodeModulesDir = path.join(root, 'node_modules', 'dejavu-fonts-ttf', 'ttf');
const sansRegularB64 = fs.readFileSync(path.join(nodeModulesDir, 'DejaVuSans.ttf')).toString('base64');

function buildSvg() {
  return `
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      @font-face {
        font-family: 'DejaVuSerif';
        src: url('data:font/ttf;base64,${serifRegularB64}') format('truetype');
        font-weight: 400;
        font-style: normal;
      }
      @font-face {
        font-family: 'DejaVuSerif';
        src: url('data:font/ttf;base64,${serifBoldB64}') format('truetype');
        font-weight: 700;
        font-style: normal;
      }
      @font-face {
        font-family: 'DejaVuSans';
        src: url('data:font/ttf;base64,${sansRegularB64}') format('truetype');
        font-weight: 400;
        font-style: normal;
      }
    </style>
  </defs>

  <!-- Фон -->
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${BG_COLOR}" />

  <!-- Внутренняя рамка (отступ 32px) -->
  <rect x="32" y="32" width="${WIDTH - 64}" height="${HEIGHT - 64}" fill="none" stroke="${BORDER_COLOR}" stroke-width="1" />

  <!-- Логотип: тёмный скруглённый квадрат 48×48 -->
  <rect x="80" y="75" width="48" height="48" rx="10" fill="${INK_COLOR}" />
  <text x="104" y="107" font-family="DejaVuSerif" font-size="32" font-weight="700" fill="#FFFFFF" text-anchor="middle" dominant-baseline="central">Н</text>

  <!-- Фирменное название -->
  <text x="144" y="107" font-family="DejaVuSerif" font-size="24" fill="${TEXT_COLOR}" dominant-baseline="central">Независимый писатель</text>

  <!-- Главный заголовок -->
  <text x="80" y="265" font-family="DejaVuSerif" font-size="64" font-weight="700" fill="${INK_COLOR}">Текст и ничего лишнего.</text>

  <!-- Подзаголовок строка 1 -->
  <text x="80" y="335" font-family="DejaVuSerif" font-size="28" fill="${SUBTITLE_COLOR}">Минималистичный редактор для писателей, сценаристов</text>

  <!-- Подзаголовок строка 2 -->
  <text x="80" y="375" font-family="DejaVuSerif" font-size="28" fill="${SUBTITLE_COLOR}">и тех, кто работает со словом.</text>

  <!-- Разделительная линия -->
  <line x1="80" y1="495" x2="${WIDTH - 80}" y2="495" stroke="${BORDER_COLOR}" stroke-width="1" />

  <!-- Подпись снизу -->
  <text x="80" y="545" font-family="DejaVuSans" font-size="24" fill="${TEXT_COLOR}">независимыйписатель.рф  •  Онлайн и для Windows</text>
</svg>
  `;
}

async function main() {
  const svg = buildSvg();

  const image = await sharp(Buffer.from(svg), { density: 72 })
    .resize(WIDTH, HEIGHT)
    .png()
    .toFile(path.join(root, 'public', 'og-image.png'));

  console.log('OG image generated: public/og-image.png', image.width, 'x', image.height);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
