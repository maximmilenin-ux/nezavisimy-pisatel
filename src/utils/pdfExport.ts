import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import saveAs from 'file-saver';

// Импортируем .ttf шрифты через Vite ?url — Vite скопирует их в dist/assets/
// и вернёт публичный URL, который работает и по http://, и по file:// (Electron)
import DejaVuSerifRegular from '../fonts/DejaVuSerif.ttf?url';
import DejaVuSerifBold from '../fonts/DejaVuSerif-Bold.ttf?url';
import DejaVuSerifItalic from '../fonts/DejaVuSerif-Italic.ttf?url';
import DejaVuSerifBoldItalic from '../fonts/DejaVuSerif-BoldItalic.ttf?url';
import DejaVuSansMonoRegular from '../fonts/DejaVuSansMono.ttf?url';
import DejaVuSansMonoBold from '../fonts/DejaVuSansMono-Bold.ttf?url';
import DejaVuSansMonoOblique from '../fonts/DejaVuSansMono-Oblique.ttf?url';
import DejaVuSansMonoBoldOblique from '../fonts/DejaVuSansMono-BoldOblique.ttf?url';

// Встроенные шрифты Roboto (используются для Гротеска и как fallback)
const ROBOTO_FONTS = {
  Roboto: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf',
  },
};

// Имена файлов для ключей vfs (pdfmake ищет шрифты по этим именам в vfs)
const FONT_FILES: Record<'serif' | 'sans' | 'mono', Record<string, string>> = {
  serif: {
    normal: 'DejaVuSerif.ttf',
    bold: 'DejaVuSerif-Bold.ttf',
    italics: 'DejaVuSerif-Italic.ttf',
    bolditalics: 'DejaVuSerif-BoldItalic.ttf',
  },
  sans: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf',
  },
  mono: {
    normal: 'DejaVuSansMono.ttf',
    bold: 'DejaVuSansMono-Bold.ttf',
    italics: 'DejaVuSansMono-Oblique.ttf',
    bolditalics: 'DejaVuSansMono-BoldOblique.ttf',
  },
};

// URL шрифтов для загрузки через fetch (импортированы через Vite ?url, работают в http:// и file://)
const FONT_URLS: Record<'serif' | 'sans' | 'mono', Record<string, string>> = {
  serif: {
    normal: DejaVuSerifRegular,
    bold: DejaVuSerifBold,
    italics: DejaVuSerifItalic,
    bolditalics: DejaVuSerifBoldItalic,
  },
  sans: {
    normal: 'Roboto-Regular.ttf',
    bold: 'Roboto-Medium.ttf',
    italics: 'Roboto-Italic.ttf',
    bolditalics: 'Roboto-MediumItalic.ttf',
  },
  mono: {
    normal: DejaVuSansMonoRegular,
    bold: DejaVuSansMonoBold,
    italics: DejaVuSansMonoOblique,
    bolditalics: DejaVuSansMonoBoldOblique,
  },
};

// Имя шрифта, используемое в определении документа pdfmake
const FONT_NAMES: Record<'serif' | 'sans' | 'mono', string> = {
  serif: 'DejaVuSerif',
  sans: 'Roboto',
  mono: 'DejaVuSansMono',
};

function initPdfFonts() {
  const fonts = (pdfFonts as any)?.pdfMake?.vfs
    || (pdfFonts as any)?.vfs
    || (pdfFonts as any)?.default?.pdfMake?.vfs
    || (pdfFonts as any)?.default?.vfs
    || (pdfFonts as any);

  if (fonts) {
    (pdfMake as any).vfs = fonts;
    (pdfMake as any).fonts = ROBOTO_FONTS;
  }
}

/**
 * Загружает .ttf файл по URL (из импорта Vite ?url) и возвращает его содержимое в base64.
 * Проверяет размер файла — если меньше 10 КБ, считает загрузку неудачной.
 * Возвращает null при любой ошибке — вызывающий код должен сделать fallback.
 */
async function fetchFontBase64(fontUrl: string): Promise<string | null> {
  try {
    const response = await fetch(fontUrl);
    if (!response.ok) {
      console.warn(`Не удалось загрузить шрифт ${fontUrl}: ${response.statusText}`);
      return null;
    }
    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength < 10 * 1024) {
      console.warn(
        `Шрифт ${fontUrl} слишком маленький (${arrayBuffer.byteLength} байт), вероятно это не .ttf`,
      );
      return null;
    }
    const bytes = new Uint8Array(arrayBuffer);

    // Проверка сигнатуры TrueType-шрифта: первые 4 байта должны быть 0x00, 0x01, 0x00, 0x00
    if (
      bytes[0] !== 0x00 ||
      bytes[1] !== 0x01 ||
      bytes[2] !== 0x00 ||
      bytes[3] !== 0x00
    ) {
      console.warn(
        `Файл ${fontUrl} не начинается с сигнатуры TrueType-шрифта (0x00010000), вероятно это HTML-страница`,
      );
      return null;
    }

    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  } catch (err) {
    console.warn(`Ошибка загрузки шрифта ${fontUrl}:`, err);
    return null;
  }
}

/**
 * Регистрирует шрифты для выбранной гарнитуры в pdfmake.
 * Загружает .ttf файлы через fetch, конвертирует в чистый base64 и
 * регистрирует их в виртуальной файловой системе pdfmake (vfs).
 * В объекте fonts указываются только имена файлов (ключи vfs).
 * При любой ошибке загрузки делает безопасный откат на встроенный Roboto.
 */
async function registerFonts(fontFamily: 'serif' | 'sans' | 'mono' | null): Promise<void> {
  initPdfFonts();

  // Гротеск — используем встроенный Roboto, дополнительная загрузка не нужна
  if (fontFamily === null || fontFamily === 'sans') {
    (pdfMake as any).fonts = ROBOTO_FONTS;
    return;
  }

  const files = FONT_FILES[fontFamily];
  const urls = FONT_URLS[fontFamily];
  const fontName = FONT_NAMES[fontFamily];

  // Загружаем все четыре начертания параллельно
  const results = await Promise.allSettled([
    fetchFontBase64(urls.normal),
    fetchFontBase64(urls.bold),
    fetchFontBase64(urls.italics),
    fetchFontBase64(urls.bolditalics),
  ]);

  const values = results.map((r) =>
    r.status === 'fulfilled' ? r.value : null,
  );

  // Если любой файл не загрузился — откат на Roboto
  if (values.some((v) => v === null)) {
    console.warn(
      `Не все файлы шрифта ${fontName} загрузились. Откат на Roboto.`,
    );
    (pdfMake as any).fonts = ROBOTO_FONTS;
    return;
  }

  const [normalB64, boldB64, italicB64, boldItalicB64] = values as string[];

  // Базовый vfs из встроенных шрифтов pdfmake (там уже есть Roboto)
  const baseVfs = (pdfMake as any).vfs || {};

  // Собираем кастомный vfs: базовый + новые шрифты в чистом base64 (без data: префикса)
  const customVfs: Record<string, string> = { ...baseVfs };
  customVfs[files.normal] = normalB64;
  customVfs[files.bold] = boldB64;
  customVfs[files.italics] = italicB64;
  customVfs[files.bolditalics] = boldItalicB64;

  // В объекте fonts указываем только имена файлов (ключи vfs), а не data URL
  const fonts = {
    [fontName]: {
      normal: files.normal,
      bold: files.bold,
      italics: files.italics,
      bolditalics: files.bolditalics,
    },
  };

  // Регистрируем vfs и fonts в pdfmake по его правилам
  if (typeof (pdfMake as any).addVirtualFileSystem === 'function') {
    (pdfMake as any).addVirtualFileSystem(customVfs);
  }
  (pdfMake as any).vfs = customVfs;

  if (typeof (pdfMake as any).addFonts === 'function') {
    (pdfMake as any).addFonts(fonts);
  }
  (pdfMake as any).fonts = fonts;
}

interface TipTapMark {
  type: string;
}

interface TipTapNode {
  type: string;
  attrs?: Record<string, any>;
  content?: TipTapNode[];
  text?: string;
  marks?: TipTapMark[];
}

interface TipTapDocument {
  type: string;
  content: TipTapNode[];
}

function getTextFromNode(node: TipTapNode): string {
  if (node.text) return node.text;
  if (!node.content) return '';
  return node.content.map(getTextFromNode).join('');
}

function getDocumentTitle(doc: TipTapDocument): string {
  for (const node of doc.content ?? []) {
    if (node.type === 'heading' && node.attrs?.level === 1 && node.content) {
      const title = getTextFromNode(node).trim();
      if (title) return title;
    }
  }
  return 'document';
}

function createTextRuns(node: TipTapNode): any[] {
  if (!node.content) return [];

  return node.content.map((child: TipTapNode) => {
    if (child.type !== 'text') {
      return { text: '' };
    }

    const marks = child.marks || [];
    const isBold = marks.some((m) => m.type === 'bold');
    const isItalic = marks.some((m) => m.type === 'italic');

    return {
      text: child.text,
      bold: isBold,
      italics: isItalic,
    };
  });
}

function getAlignment(attrs?: Record<string, any>): string {
  const align = attrs?.textAlign;
  switch (align) {
    case 'center':
      return 'center';
    case 'right':
      return 'right';
    case 'justify':
      return 'justify';
    default:
      return 'left';
  }
}

function createParagraph(node: TipTapNode, paragraphSpacing: 'tight' | 'normal' | 'airy'): any {
  const spaceAfter =
    paragraphSpacing === 'tight'
      ? 6
      : paragraphSpacing === 'normal'
        ? 12
        : 20;

  return {
    columns: [
      {
        width: '*',
        stack: [
          {
            text: createTextRuns(node),
            alignment: getAlignment(node.attrs),
            margin: [0, 0, 0, spaceAfter],
          },
        ],
      },
    ],
  };
}

function createBlockquote(node: TipTapNode, paragraphSpacing: 'tight' | 'normal' | 'airy'): any {
  const spaceAfter =
    paragraphSpacing === 'tight'
      ? 6
      : paragraphSpacing === 'normal'
        ? 12
        : 20;

  return {
    columns: [
      {
        width: '*',
        stack: [
          {
            text: createTextRuns(node),
            alignment: getAlignment(node.attrs),
            italics: true,
            margin: [40, 0, 0, spaceAfter],
          },
        ],
      },
    ],
  };
}

function createHeading(node: TipTapNode, level: 1 | 2 | 3): any {
  const fontSizes: Record<1 | 2 | 3, number> = { 1: 20, 2: 16, 3: 13 };
  return {
    text: createTextRuns(node),
    alignment: getAlignment(node.attrs),
    fontSize: fontSizes[level],
    bold: true,
    margin: [0, 12, 0, 6],
  };
}

/**
 * Сохраняет Blob как файл. Пробует file-saver, при ошибке — fallback через
 * временную ссылку <a> (надёжнее в Electron с file:// протоколом).
 */
function savePdfBlob(blob: Blob, fileName: string): void {
  try {
    saveAs(blob, fileName);
  } catch {
    // Fallback: создаём временную ссылку и имитируем клик
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export async function exportToPdf(
  docJson: TipTapDocument | string,
  paragraphSpacing: 'tight' | 'normal' | 'airy',
  filename?: string,
  fontFamily: 'serif' | 'sans' | 'mono' | null = null,
): Promise<void> {
  await registerFonts(fontFamily);

  let doc: TipTapDocument;

  if (typeof docJson === 'string') {
    try {
      doc = JSON.parse(docJson);
    } catch {
      doc = { type: 'doc', content: [] };
    }
  } else {
    doc = docJson;
  }

  const title = filename || getDocumentTitle(doc);
  const safeTitle = title.replace(/[\\/:*?"<>|]/g, '_') || 'document';
  const fileName = `${safeTitle}.pdf`;

  const content = (doc.content ?? []).map((node: TipTapNode) => {
    switch (node.type) {
      case 'heading': {
        const level = node.attrs?.level;
        if (level === 1 || level === 2 || level === 3) {
          return createHeading(node, level);
        }
        return createParagraph(node, paragraphSpacing);
      }
      case 'blockquote':
        return createBlockquote(node, paragraphSpacing);
      case 'paragraph':
      default:
        return createParagraph(node, paragraphSpacing);
    }
  });

  // Определяем имя шрифта для документа: по гарнитуре пользователя или Roboto по умолчанию
  const pdfFontName = fontFamily ? FONT_NAMES[fontFamily] : 'Roboto';

  const documentDefinition = {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    defaultStyle: {
      font: pdfFontName,
      fontSize: 12,
      lineHeight: 1.5,
    },
    content,
  };

  try {
    const fonts = (pdfMake as any).fonts || ROBOTO_FONTS;
    const vfs = (pdfMake as any).vfs || {};

    // Дублируем на экземпляр pdfMake, чтобы createPdf видел актуальные данные
    (pdfMake as any).vfs = vfs;
    (pdfMake as any).fonts = fonts;

    const pdfDoc = pdfMake.createPdf(documentDefinition, undefined, fonts, vfs);
    const result = pdfDoc.getBlob();

    // Если getBlob возвращает Promise (современные версии pdfmake)
    if (result && typeof result.then === 'function') {
      result
        .then((blob: Blob) => {
          savePdfBlob(blob, fileName);
        })
        .catch((err: unknown) => {
          console.error('Ошибка получения Blob из PDF:', err);
          alert('Не удалось сохранить PDF. См. консоль для деталей.');
        });
    } else {
      // Старый вариант с коллбэком
      pdfDoc.getBlob((blob: Blob) => {
        savePdfBlob(blob, fileName);
      });
    }
  } catch (err: unknown) {
    console.error('Ошибка создания PDF:', err);
    alert('Не удалось сохранить PDF. См. консоль для деталей.');
  }
}
