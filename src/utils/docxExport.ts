import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
} from 'docx';
import saveAs from 'file-saver';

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

function createTextRuns(node: TipTapNode): TextRun[] {
  if (!node.content) return [];

  return node.content.map((child: TipTapNode) => {
    if (child.type !== 'text') {
      return new TextRun({ text: '' });
    }

    const marks = child.marks || [];
    const isBold = marks.some((m) => m.type === 'bold');
    const isItalic = marks.some((m) => m.type === 'italic');

    return new TextRun({
      text: child.text,
      bold: isBold,
      italics: isItalic,
    });
  });
}

function getAlignment(
  attrs?: Record<string, any>,
): (typeof AlignmentType)[keyof typeof AlignmentType] {
  const align = attrs?.textAlign;
  switch (align) {
    case 'center':
      return AlignmentType.CENTER;
    case 'right':
      return AlignmentType.RIGHT;
    case 'justify':
      return AlignmentType.JUSTIFIED;
    default:
      return AlignmentType.LEFT;
  }
}

function createParagraph(node: TipTapNode): Paragraph {
  return new Paragraph({
    alignment: getAlignment(node.attrs),
    children: createTextRuns(node),
  });
}

function createBlockquote(node: TipTapNode): Paragraph {
  return new Paragraph({
    alignment: getAlignment(node.attrs),
    indent: 1,
    children: createTextRuns(node),
  });
}

function createHeading(node: TipTapNode, level: 1 | 2 | 3): Paragraph {
  const heading =
    level === 1
      ? HeadingLevel.HEADING_1
      : level === 2
        ? HeadingLevel.HEADING_2
        : HeadingLevel.HEADING_3;

  return new Paragraph({
    heading,
    alignment: getAlignment(node.attrs),
    children: createTextRuns(node),
  });
}

export function exportToDocx(docJson: TipTapDocument | string, filename?: string): void {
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
  const fileName = `${safeTitle}.docx`;

  const children = (doc.content ?? []).map((node: TipTapNode) => {
    switch (node.type) {
      case 'heading': {
        const level = node.attrs?.level;
        if (level === 1 || level === 2 || level === 3) {
          return createHeading(node, level);
        }
        return createParagraph(node);
      }
      case 'blockquote':
        return createBlockquote(node);
      case 'paragraph':
      default:
        return createParagraph(node);
    }
  });

  const document = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  Packer.toBlob(document).then((blob) => {
    saveAs(blob, fileName);
  });
}
