import { isImageMarkerLine } from './imageMarkers';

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

/* ---------------------------------------------------------------------------
 * Chapter 3 questionnaire → Word table
 * The AI writes the instrument as plain lines under a "QUESTIONNAIRE ITEMS"
 * marker (see backend/services/surveyService.js):
 *   Section A: Demographics
 *   1. Question text
 *   Options: First choice | Second choice
 * A Word document reads much better with those items in a table, so the
 * exporter below detects that block, parses it, and emits a real Word table
 * instead of paragraphs.
 * ------------------------------------------------------------------------- */

const QUESTIONNAIRE_MARKER = /^[*_#\s]*QUESTIONNAIRE\s+ITEMS[*_:#\s]*$/i;
const QUESTIONNAIRE_STOP = /^[*_#\s]*(?:REFERENCES|BIBLIOGRAPHY|APPENDIX|VALIDITY\b|RELIABILITY\b|METHOD\s+OF\s+DATA|3\.\d+[\s.):-])/i;

const stripInlineMarks = (value) =>
  String(value || '')
    .replace(/^\s*[*_#]+/, '')
    .replace(/[*_#]+\s*$/, '')
    .replace(/\*\*/g, '')
    .trim();

const htmlToPlainText = (value) =>
  String(value || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr|table|section|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');

const splitOptions = (raw) => {
  const text = stripInlineMarks(raw);
  if (!text) return [];
  if (/^(open|open[- ]ended|text|free response|none|n\/a|not applicable)\b/i.test(text)) return [];

  let parts = text.split(/\s*(?:\||;)\s*/).map(stripInlineMarks).filter(Boolean);
  if (parts.length < 2 && text.includes(',')) {
    const commaParts = text.split(/\s*,\s*/).map(stripInlineMarks).filter(Boolean);
    if (commaParts.length >= 2 && commaParts.length <= 8) parts = commaParts;
  }
  return parts.slice(0, 8);
};

/**
 * Parse the questionnaire items out of chapter text lines.
 * Returns { sections, endIndex, hasQuestions } where endIndex points at the
 * first line after the questionnaire block.
 */
export const parseChapterQuestionnaire = (lines, markerIndex = 0) => {
  const sections = [];
  let currentSection = null;
  let currentQuestion = null;

  const ensureSection = (heading = '') => {
    if (!currentSection || (heading && currentSection.heading !== heading)) {
      currentSection = { heading, questions: [] };
      sections.push(currentSection);
      currentQuestion = null;
    }
    return currentSection;
  };

  let index = markerIndex + 1;
  for (; index < lines.length; index += 1) {
    const line = stripInlineMarks(lines[index]);
    if (!line) continue;
    if (QUESTIONNAIRE_STOP.test(line)) break;

    const sectionMatch = line.match(/^section\s+([a-z0-9]{1,3})\b\s*[:.\-–]?\s*(.*)$/i);
    if (sectionMatch) {
      const label = `Section ${sectionMatch[1].toUpperCase()}`;
      const title = stripInlineMarks(sectionMatch[2]);
      ensureSection(title ? `${label}: ${title}` : label);
      continue;
    }

    const questionMatch = line.match(/^(\d{1,2})\s*[.)]\s+(.+)$/);
    if (questionMatch) {
      const section = ensureSection('');
      currentQuestion = {
        number: Number(questionMatch[1]),
        text: stripInlineMarks(questionMatch[2]),
        options: []
      };
      section.questions.push(currentQuestion);
      continue;
    }

    const optionsMatch = line.match(/^options?\s*[:\-]\s*(.*)$/i);
    if (optionsMatch && currentQuestion) {
      currentQuestion.options = splitOptions(optionsMatch[1]);
      continue;
    }

    const letterOption = line.match(/^\(?([a-h])\)\s+(.+)$/i);
    if (letterOption && currentQuestion) {
      currentQuestion.options.push(stripInlineMarks(letterOption[2]));
      currentQuestion.options = currentQuestion.options.slice(0, 8);
    }
  }

  const hasQuestions = sections.some((section) => section.questions.length > 0);
  return { sections, endIndex: index, hasQuestions };
};

const buildQuestionnaireTable = (sections, docx) => {
  const {
    Paragraph,
    Table,
    TableCell,
    TableRow,
    TableLayoutType,
    TextRun,
    WidthType
  } = docx;

  const COLUMN_WIDTHS = [700, 4200, 4100];
  const cell = ({ text, bold = false, span = 1, fill, width, children }) =>
    new TableCell({
      ...(span > 1 ? { columnSpan: span } : {}),
      ...(width ? { width: { size: width, type: WidthType.DXA } } : {}),
      ...(fill ? { shading: { fill } } : {}),
      children: children || [
        new Paragraph({
          children: [new TextRun({ text: String(text ?? ''), bold })]
        })
      ]
    });

  const rows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell({ text: 'S/N', bold: true, fill: 'E7E5E4', width: COLUMN_WIDTHS[0] }),
        cell({ text: 'Question', bold: true, fill: 'E7E5E4', width: COLUMN_WIDTHS[1] }),
        cell({ text: 'Response Options', bold: true, fill: 'E7E5E4', width: COLUMN_WIDTHS[2] })
      ]
    })
  ];

  sections.forEach((section) => {
    if (section.heading) {
      rows.push(
        new TableRow({
          children: [
            cell({ text: section.heading, bold: true, span: 3, fill: 'F5F5F4' })
          ]
        })
      );
    }
    section.questions.forEach((question) => {
      const options = question.options.length ? question.options : ['Open-ended response'];
      rows.push(
        new TableRow({
          children: [
            cell({ text: question.number, width: COLUMN_WIDTHS[0] }),
            cell({ text: question.text, width: COLUMN_WIDTHS[1] }),
            cell({
              width: COLUMN_WIDTHS[2],
              children: options.map((option) => new Paragraph(
                question.options.length
                  ? { children: [new TextRun({ text: option })] }
                  : { children: [new TextRun({ text: option, italics: true })] }
              ))
            })
          ]
        })
      );
    });
  });

  return new Table({
    columnWidths: COLUMN_WIDTHS,
    layout: TableLayoutType.FIXED,
    width: { size: COLUMN_WIDTHS.reduce((sum, width) => sum + width, 0), type: WidthType.DXA },
    rows
  });
};

export const handleDownloadDocx = async (content, filenameBase = 'finalyearng-content') => {
  try {
    const docx = await import('docx');
    const { Document, Packer, Paragraph, TextRun } = docx;

    const raw = content || '';
    // Some replies arrive as HTML; convert those to text once so the
    // questionnaire marker can be found and no tags leak into the document.
    const asText = /<\/p>|<br\s*\/?>|<p[\s>]/i.test(raw) ? htmlToPlainText(raw) : raw;
    const lines = asText.split('\n');

    const paragraphs = [];
    let index = 0;

    while (index < lines.length) {
      const text = lines[index].trim();

      // Chapter 3 questionnaire: render as a Word table.
      if (QUESTIONNAIRE_MARKER.test(stripInlineMarks(text))) {
        const parsed = parseChapterQuestionnaire(lines, index);
        if (parsed.hasQuestions) {
          paragraphs.push(
            new Paragraph({
              children: [new TextRun({ text: 'QUESTIONNAIRE ITEMS', bold: true })],
              spacing: { after: 120 }
            })
          );
          paragraphs.push(buildQuestionnaireTable(parsed.sections, docx));
          paragraphs.push(new Paragraph(''));
          index = parsed.endIndex;
          continue;
        }
      }

      // Treat first line as a bold title/heading
      if (index === 0) {
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text,
                bold: true
              })
            ]
          })
        );
        index += 1;
        continue;
      }

      // Preserve blank lines as spacing paragraphs
      if (text === '') {
        paragraphs.push(new Paragraph(''));
      } else {
        // A picture that was skipped on import stays marked, in bold, so nobody
        // mistakes the gap for finished work.
        const marker = isImageMarkerLine(text);
        paragraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text,
                bold: marker,
                italics: marker
              })
            ]
          })
        );
      }
      index += 1;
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

/**
 * Download several pages as one Word file with a page break between them.
 * Used for the whole preliminary-pages set (title page, certification, ...).
 */
export const handleDownloadDocxPages = async (pages, filenameBase = 'finalyearng-content') => {
  try {
    const { Document, Packer, Paragraph, TextRun } = await import('docx');

    const blocks = (Array.isArray(pages) ? pages : [])
      .map((page) => String(typeof page === 'string' ? page : page?.content || '').trim())
      .filter(Boolean);
    if (!blocks.length) return;

    const children = [];
    blocks.forEach((block, pageIndex) => {
      block.split('\n').forEach((line, lineIndex) => {
        const text = line.trim();
        if (!text) {
          children.push(new Paragraph(''));
          return;
        }
        children.push(new Paragraph({
          pageBreakBefore: pageIndex > 0 && lineIndex === 0,
          children: [new TextRun({
            text,
            bold: lineIndex === 0 || isImageMarkerLine(text),
            italics: isImageMarkerLine(text)
          })]
        }));
      });
    });

    const doc = new Document({
      sections: [{ properties: {}, children }]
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
    console.error('Failed to generate DOCX pages:', error);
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
