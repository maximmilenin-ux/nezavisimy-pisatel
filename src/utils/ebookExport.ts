import JSZip from 'jszip';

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
  return 'Без названия';
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function createFb2Paragraph(node: TipTapNode): string {
  if (!node.content) return '';
  const children = node.content.map((child: TipTapNode) => {
    if (child.type !== 'text') return escapeXml(child.text ?? '');
    const marks = child.marks || [];
    const isBold = marks.some((m) => m.type === 'strong' || m.type === 'bold');
    const isItalic = marks.some((m) => m.type === 'emphasis' || m.type === 'italic');
    let text = escapeXml(child.text ?? '');
    if (isBold) text = `<strong>${text}</strong>`;
    if (isItalic) text = `<emphasis>${text}</emphasis>`;
    return text;
  });
  return `<p>${children.join('')}</p>`;
}

function createFb2Section(node: TipTapNode, level: number): string {
  const title = getTextFromNode(node).trim();
  const children: string[] = [];
  if (title) {
    children.push(`<title>${escapeXml(title)}</title>`);
  }
  (node.content ?? []).forEach((child: TipTapNode) => {
    if (child.type === 'paragraph') {
      children.push(createFb2Paragraph(child));
    } else if (child.type === 'heading') {
      children.push(createFb2Section(child, (child.attrs?.level as number) || level + 1));
    }
  });
  return `<section>${children.join('')}</section>`;
}

function createFb2(doc: TipTapDocument, title: string): string {
  const safeTitle = title.replace(/[\\/:*?"<>|]/g, '_') || 'Без названия';
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);

  const bodyParts: string[] = [];
  (doc.content ?? []).forEach((node: TipTapNode) => {
    if (node.type === 'heading') {
      bodyParts.push(createFb2Section(node, node.attrs?.level as number));
    } else if (node.type === 'paragraph') {
      bodyParts.push(createFb2Paragraph(node));
    }
  });

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<FictionBook xmlns="http://www.gribuser.ru/xml/fictionbook/2.0" xmlns:xlink="http://www.w3.org/1999/xlink">
  <description>
    <title-info>
      <genre>proza</genre>
      <author><first-name></first-name><last-name></last-name></author>
      <book-title>${escapeXml(safeTitle)}</book-title>
      <date value="${dateStr}">${dateStr}</date>
      <lang>ru</lang>
      <src-lang>ru</src-lang>
    </title-info>
    <document-info>
      <author><first-name></first-name><last-name></last-name></author>
      <date value="${dateStr}">${dateStr}</date>
      <version>1.0</version>
      <src-url></src-url>
    </document-info>
  </description>
  <body>
    ${bodyParts.join('\n')}
  </body>
</FictionBook>`;
  return xml;
}

export function exportToFb2(editor: { getJSON: () => string }, title?: string): void {
  const json = editor.getJSON();
  let doc: TipTapDocument;
  try {
    doc = typeof json === 'string' ? JSON.parse(json) : json;
  } catch {
    doc = { type: 'doc', content: [] };
  }
  const docTitle = title || getDocumentTitle(doc);
  const safeTitle = docTitle.replace(/[\\/:*?"<>|]/g, '_') || 'Без названия';
  const xml = createFb2(doc, docTitle);
  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeTitle}.fb2`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}


function epubParagraph(node: TipTapNode): string {
  if (!node.content) return '<p></p>';
  const children = node.content.map((child: TipTapNode) => {
    if (child.type !== 'text') return escapeXml(child.text ?? '');
    const marks = child.marks || [];
    const isBold = marks.some((m) => m.type === 'strong' || m.type === 'bold');
    const isItalic = marks.some((m) => m.type === 'emphasis' || m.type === 'italic');
    let text = escapeXml(child.text ?? '');
    if (isBold) text = `<strong>${text}</strong>`;
    if (isItalic) text = `<em>${text}</em>`;
    return text;
  });
  return `<p>${children.join('')}</p>`;
}

function epubSection(node: TipTapNode, id: number): { id: string; title: string; html: string } {
  const title = getTextFromNode(node).trim() || `Глава ${id}`;
  const idStr = `chapter-${id}`;
  const parts: string[] = [];
  if (title) {
    parts.push(`<h2>${escapeXml(title)}</h2>`);
  }
  (node.content ?? []).forEach((child: TipTapNode) => {
    if (child.type === 'paragraph') {
      parts.push(epubParagraph(child));
    } else if (child.type === 'heading') {
      parts.push(epubParagraph(child));
    }
  });
  return { id: idStr, title, html: parts.join('\n') };
}

async function buildEpub(doc: TipTapDocument, title: string): Promise<Blob> {
  const safeTitle = title.replace(/[\\/:*?"<>|]/g, '_') || 'Без названия';
  const now = new Date();
  const dateStr = now.toISOString();

  const zip = new JSZip();

  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  const containerXml = `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;
  zip.file('META-INF/container.xml', containerXml);

  const chapters: { id: string; title: string; html: string }[] = [];
  let chapterIndex = 1;
  (doc.content ?? []).forEach((node: TipTapNode) => {
    if (node.type === 'heading') {
      chapters.push(epubSection(node, chapterIndex++));
    } else if (node.type === 'paragraph') {
      const text = getTextFromNode(node).trim();
      if (text && chapters.length === 0) {
        chapters.push(epubSection(node, chapterIndex++));
      }
    }
  });
  if (chapters.length === 0) {
    chapters.push({ id: 'chapter-1', title: safeTitle, html: `<p>${escapeXml(doc.content?.[0]?.text ?? '')}</p>` });
  }

  const chapterFiles: string[] = [];
  chapters.forEach((ch, i) => {
    const fileName = `OEBPS/chapter-${i + 1}.xhtml`;
    const xhtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="ru" lang="ru">
<head>
  <title>${escapeXml(ch.title)}</title>
  <meta charset="UTF-8"/>
</head>
<body>
${ch.html}
</body>
</html>`;
    zip.file(fileName, xhtml);
    chapterFiles.push(fileName);
  });

  const navMap = chapters
    .map(
      (ch, i) =>
        `<navPoint id="navpoint-${i + 1}" playOrder="${i + 1}">
  <navLabel><text>${escapeXml(ch.title)}</text></navLabel>
  <content src="${chapterFiles[i]}"/>
</navPoint>`,
    )
    .join('\n');

  const ncx = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE ncx PUBLIC "-//NISO//DTD ncx 2005-1//EN" "http://www.daisy.org/z3986/2005/ncx-2005-1.dtd">
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="ru">
  <head>
    <meta name="dtb:uid" content="${safeTitle}"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${escapeXml(safeTitle)}</text></docTitle>
  <docAuthor><text></text></docAuthor>
  <navMap>
${navMap}
  </navMap>
</ncx>`;
  zip.file('OEBPS/toc.ncx', ncx);

  const manifestItems = chapterFiles
    .map((f, i) => `<item id="ch${i + 1}" href="${f}" media-type="application/xhtml+xml"/>`)
    .join('\n');
  const spineItems = chapterFiles
    .map((_, i) => `<itemref idref="ch${i + 1}"/>`)
    .join('\n');

  const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="2.0" xml:lang="ru">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${escapeXml(safeTitle)}</dc:title>
    <dc:creator opf:role="aut"></dc:creator>
    <dc:language>ru</dc:language>
    <dc:identifier id="bookid">${safeTitle}</dc:identifier>
    <dc:date>${dateStr}</dc:date>
  </metadata>
  <manifest>
    <item id="ncx" href="OEBPS/toc.ncx" media-type="application/x-dtbncx+xml"/>
${manifestItems}
  </manifest>
  <spine toc="ncx">
${spineItems}
  </spine>
</package>`;
  zip.file('OEBPS/content.opf', opf);

  const content = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/epub+zip',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
  return content;
}

export async function exportToEpub(
  editor: { getJSON: () => string },
  title?: string,
): Promise<void> {
  const json = editor.getJSON();
  let doc: TipTapDocument;
  try {
    doc = typeof json === 'string' ? JSON.parse(json) : json;
  } catch {
    doc = { type: 'doc', content: [] };
  }
  const docTitle = title || getDocumentTitle(doc);
  const safeTitle = docTitle.replace(/[\\/:*?"<>|]/g, '_') || 'Без названия';
  const blob = await buildEpub(doc, docTitle);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeTitle}.epub`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

