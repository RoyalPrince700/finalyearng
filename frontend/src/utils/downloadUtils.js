const MAX_PROJECT_NAME_LENGTH = 40;
const GENERIC_PROJECT_NAMES = new Set([
  'my-final-year-project',
  'finalyearng-response',
  'finalyearng-content',
  'untitled',
  'new-project',
]);

export const sanitizeFilenamePart = (value) =>
  String(value || '')
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
    .replace(/[^\w\s.-]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

/** Prefer the research topic; skip empty/generic titles. */
export const resolveProjectDownloadName = (...candidates) => {
  for (const candidate of candidates) {
    const cleaned = String(candidate || '').trim();
    if (!cleaned) continue;
    const sanitized = sanitizeFilenamePart(cleaned);
    if (!sanitized) continue;
    if (GENERIC_PROJECT_NAMES.has(sanitized.toLowerCase())) continue;
    return cleaned;
  }
  return '';
};

/**
 * Build a download basename from the project name and chapter.
 * Long project names are truncated before the chapter suffix is added.
 * Example: "Impact-of-Soc...-Chapter-2"
 */
export const buildDownloadBasename = ({
  projectName,
  chapterNumber,
  fallback = 'finalyearng-content',
  maxProjectLength = MAX_PROJECT_NAME_LENGTH,
} = {}) => {
  const chapterNum = Number(chapterNumber);
  const hasChapter = Number.isInteger(chapterNum) && chapterNum >= 1 && chapterNum <= 5;
  const chapterSuffix = hasChapter ? `Chapter-${chapterNum}` : '';

  let projectPart = sanitizeFilenamePart(projectName);
  if (!projectPart) {
    projectPart = sanitizeFilenamePart(fallback) || 'finalyearng-content';
  }

  if (chapterSuffix && projectPart.length > maxProjectLength) {
    projectPart = projectPart.slice(0, maxProjectLength).replace(/-+$/g, '');
  }

  return chapterSuffix ? `${projectPart}-${chapterSuffix}` : projectPart;
};

/** @deprecated Prefer buildDownloadBasename for project/chapter exports */
export const getDefaultFilename = (prefix, timestamp) => {
  const date = new Date(timestamp || Date.now());
  const safe =
    date
      .toISOString()
      .replace(/[:.]/g, '-')
      .slice(0, 19) || 'response';
  const cleanPrefix = sanitizeFilenamePart(prefix) || 'finalyearng-content';
  return `${cleanPrefix}-${safe}`;
};

export const handleDownloadDocx = async (content, filenameBase = 'finalyearng-content') => {
  try {
    const { Document, Packer, Paragraph, TextRun } = await import('docx');

    const raw = content || '';
    const lines = raw.split('\n');

    const paragraphs = [];

    if (lines.length > 0) {
      // Treat first line as a bold title/heading
      paragraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: lines[0].trim(),
              bold: true
            })
          ]
        })
      );

      const rest = lines.slice(1);
      rest.forEach((line) => {
        const text = line.trim();
        // Preserve blank lines as spacing paragraphs
        if (text === '') {
          paragraphs.push(new Paragraph(''));
        } else {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text
                })
              ]
            })
          );
        }
      });
    }

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: paragraphs.length ? paragraphs : [new Paragraph('')]
        }
      ]
    });

    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const base = sanitizeFilenamePart(filenameBase) || 'finalyearng-content';
    link.download = `${base}.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to generate DOCX:', error);
  }
};

export const handleDownloadPdf = async (content, filenameBase = 'finalyearng-content') => {
  try {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();

    const text = content || '';
    const maxWidth = 180;
    const lines = doc.splitTextToSize(text, maxWidth);

    doc.text(lines, 10, 10);
    const base = sanitizeFilenamePart(filenameBase) || 'finalyearng-content';
    doc.save(`${base}.pdf`);
  } catch (error) {
    console.error('Failed to generate PDF:', error);
  }
};
