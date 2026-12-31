// Lazy-loaded pdf-lib module so initial page load stays small & fast on mobile
let pdfLibPromise = null;
async function getPdfLib() {
  if (!pdfLibPromise) {
    pdfLibPromise = import('pdf-lib');
  }
  return pdfLibPromise;
}

// ExamSutra Editorial Palette (raw 0..1 RGB tuples converted when pdf-lib loads)
const RGB_RAW = {
  forest: [49 / 255, 84 / 255, 71 / 255],
  terracotta: [190 / 255, 104 / 255, 77 / 255],
  mustard: [213 / 255, 166 / 255, 78 / 255],
  ink: [41 / 255, 51 / 255, 47 / 255],
  muted: [108 / 255, 118 / 255, 113 / 255],
  line: [222 / 255, 213 / 255, 198 / 255],
  cardBg: [250 / 255, 247 / 255, 242 / 255],
  sageBg: [231 / 255, 238 / 255, 227 / 255],
  white: [1, 1, 1]
};
let COLORS = null;

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const MARGIN_X = 44;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_Y = PAGE_H - 44;
const BOTTOM_Y = 50;

/**
 * Convert Unicode text into WinAnsi-safe text for pdf-lib StandardFonts.
 * Prevents encode crashes on quotes, arrows, dashes, math symbols, or emojis.
 */
export function toPdfSafeText(input = '') {
  return String(input)
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2248/g, '~')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00B1/g, '+/-')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u2260/g, '!=')
    .replace(/\u2713|\u2714/g, '[OK]')
    .replace(/\u2022|\u00B7/g, ' - ')
    .replace(/\u00A0/g, ' ')
    .replace(/\t/g, '  ')
    // Strip markdown bold/code markers gently for cleaner print output
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    // Remove anything outside printable ASCII + basic Latin-1 supplement (WinAnsi safe)
    .replace(/[^\x20-\x7E\xA1-\xFF\n]/g, '')
    .replace(/[ ]{2,}/g, ' ')
    .trim();
}

function safeFileName(name = 'ExamSutra_Document') {
  return String(name)
    .replace(/[^a-zA-Z0-9\-_\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 80) || 'ExamSutra_Document';
}

/**
 * Word-wrap a single paragraph string to fit within maxWidth using pdf-lib font metrics.
 */
function wrapText(text, font, size, maxWidth) {
  const safe = toPdfSafeText(text);
  if (!safe) return [''];

  const words = safe.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break extremely long unbroken tokens (URLs, formulas)
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Stateful A4 editorial page writer with automatic page breaks & page footers.
 */
async function createWriter(docTitle = 'ExamSutra') {
  const { PDFDocument, StandardFonts, rgb } = await getPdfLib();
  if (!COLORS) {
    COLORS = Object.fromEntries(
      Object.entries(RGB_RAW).map(([k, [r, g, b]]) => [k, rgb(r, g, b)])
    );
  }
  const doc = await PDFDocument.create();
  doc.setTitle(toPdfSafeText(docTitle));
  doc.setAuthor('ExamSutra');
  doc.setCreator('ExamSutra PDF Engine');

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);

  const pages = [];
  let page = doc.addPage([PAGE_W, PAGE_H]);
  pages.push(page);
  let y = TOP_Y;

  const newPage = () => {
    page = doc.addPage([PAGE_W, PAGE_H]);
    pages.push(page);
    y = TOP_Y;
    // Subtle top accent rule on continuation pages
    page.drawLine({
      start: { x: MARGIN_X, y: PAGE_H - 30 },
      end: { x: PAGE_W - MARGIN_X, y: PAGE_H - 30 },
      thickness: 0.75,
      color: COLORS.line
    });
  };

  const ensureSpace = (needed) => {
    if (y - needed < BOTTOM_Y) {
      newPage();
    }
  };

  const drawHeaderBand = (kicker, title, subtitle, metaLine) => {
    const titleLines = wrapText(title, bold, 16, CONTENT_W - 24);
    const subLines = subtitle ? wrapText(subtitle, regular, 9.5, CONTENT_W - 24) : [];
    const bandH = 38 + titleLines.length * 20 + subLines.length * 13 + (metaLine ? 16 : 0);

    ensureSpace(bandH + 14);
    page.drawRectangle({
      x: MARGIN_X,
      y: y - bandH,
      width: CONTENT_W,
      height: bandH,
      color: COLORS.cardBg,
      borderColor: COLORS.line,
      borderWidth: 1
    });
    // Left forest green spine accent
    page.drawRectangle({
      x: MARGIN_X,
      y: y - bandH,
      width: 4,
      height: bandH,
      color: COLORS.forest
    });

    let ty = y - 18;
    page.drawText(toPdfSafeText(kicker).toUpperCase(), {
      x: MARGIN_X + 14,
      y: ty,
      size: 7.5,
      font: bold,
      color: COLORS.terracotta
    });
    ty -= 18;

    for (const ln of titleLines) {
      page.drawText(ln, { x: MARGIN_X + 14, y: ty, size: 16, font: bold, color: COLORS.ink });
      ty -= 20;
    }

    for (const ln of subLines) {
      page.drawText(ln, { x: MARGIN_X + 14, y: ty, size: 9.5, font: regular, color: COLORS.muted });
      ty -= 13;
    }

    if (metaLine) {
      ty -= 3;
      const ml = wrapText(metaLine, bold, 8.2, CONTENT_W - 24)[0] || '';
      page.drawText(ml, { x: MARGIN_X + 14, y: ty, size: 8.2, font: bold, color: COLORS.forest });
    }

    y -= bandH + 16;
  };

  const drawParagraph = (text, opts = {}) => {
    const { font = regular, size = 9.5, color = COLORS.ink, indent = 0, lineGap = 13.5, spaceAfter = 5 } = opts;
    const rawParas = String(text || '').split('\n');
    for (const raw of rawParas) {
      if (!raw.trim()) {
        y -= lineGap * 0.55;
        continue;
      }
      const lines = wrapText(raw, font, size, CONTENT_W - indent);
      for (const ln of lines) {
        ensureSpace(lineGap + 2);
        page.drawText(ln, { x: MARGIN_X + indent, y, size, font, color });
        y -= lineGap;
      }
    }
    y -= spaceAfter;
  };

  const drawSectionHeading = (title, rightMeta = '') => {
    ensureSpace(28);
    y -= 6;
    page.drawText(toPdfSafeText(title), {
      x: MARGIN_X,
      y,
      size: 11.5,
      font: bold,
      color: COLORS.forest
    });
    if (rightMeta) {
      const rm = toPdfSafeText(rightMeta);
      const w = bold.widthOfTextAtSize(rm, 8.5);
      page.drawText(rm, {
        x: PAGE_W - MARGIN_X - w,
        y: y + 1,
        size: 8.5,
        font: bold,
        color: COLORS.terracotta
      });
    }
    y -= 6;
    page.drawLine({
      start: { x: MARGIN_X, y },
      end: { x: PAGE_W - MARGIN_X, y },
      thickness: 0.9,
      color: COLORS.forest
    });
    y -= 13;
  };

  const drawNoteBox = (label, body) => {
    const textLines = wrapText(body, italic, 8.5, CONTENT_W - 24);
    const boxH = 22 + textLines.length * 12;
    ensureSpace(boxH + 10);
    page.drawRectangle({
      x: MARGIN_X,
      y: y - boxH,
      width: CONTENT_W,
      height: boxH,
      color: COLORS.sageBg,
      borderColor: COLORS.line,
      borderWidth: 0.7
    });
    page.drawText(toPdfSafeText(label).toUpperCase(), {
      x: MARGIN_X + 12,
      y: y - 14,
      size: 7.5,
      font: bold,
      color: COLORS.forest
    });
    let ty = y - 27;
    for (const ln of textLines) {
      page.drawText(ln, { x: MARGIN_X + 12, y: ty, size: 8.5, font: italic, color: COLORS.ink });
      ty -= 12;
    }
    y -= boxH + 12;
  };

  const drawMarkdownContent = (content) => {
    const lines = String(content || '').split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        y -= 6;
        continue;
      }
      if (line.startsWith('### ')) {
        drawSectionHeading(line.replace(/^###\s+/, ''));
      } else if (line.startsWith('## ')) {
        drawSectionHeading(line.replace(/^##\s+/, ''));
      } else if (line.startsWith('#### ')) {
        drawParagraph(line.replace(/^####\s+/, ''), { font: bold, size: 9.8, color: COLORS.ink, spaceAfter: 3 });
      } else if (/^[-*]\s+/.test(line)) {
        drawParagraph(`- ${line.replace(/^[-*]\s+/, '')}`, { size: 9.3, indent: 10, spaceAfter: 2.5 });
      } else if (/^\d+\.\s+/.test(line)) {
        drawParagraph(line, { size: 9.3, indent: 8, spaceAfter: 2.5 });
      } else {
        drawParagraph(line, { size: 9.4, spaceAfter: 3.5 });
      }
    }
  };

  const finalize = async () => {
    const total = pages.length;
    pages.forEach((p, idx) => {
      p.drawLine({
        start: { x: MARGIN_X, y: 34 },
        end: { x: PAGE_W - MARGIN_X, y: 34 },
        thickness: 0.5,
        color: COLORS.line
      });
      p.drawText('Generated by ExamSutra - Free University Exam Prep (no login required)', {
        x: MARGIN_X,
        y: 22,
        size: 7.2,
        font: regular,
        color: COLORS.muted
      });
      const pgLabel = `Page ${idx + 1} of ${total}`;
      const w = regular.widthOfTextAtSize(pgLabel, 7.2);
      p.drawText(pgLabel, {
        x: PAGE_W - MARGIN_X - w,
        y: 22,
        size: 7.2,
        font: regular,
        color: COLORS.muted
      });
    });
    return doc.save();
  };

  return {
    getPage: () => page,
    getY: () => y,
    setY: (v) => { y = v; },
    regular,
    bold,
    italic,
    ensureSpace,
    drawHeaderBand,
    drawParagraph,
    drawSectionHeading,
    drawNoteBox,
    drawMarkdownContent,
    finalize
  };
}

/**
 * Trigger a safe browser file download from Uint8Array PDF bytes.
 */
function triggerBrowserDownload(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * 1. Build Important Questions PDF bytes
 */
export async function buildImportantQuestionsPdfBytes(analysisData, questions) {
  const list = Array.isArray(questions) ? questions : analysisData?.questions || [];
  const w = await createWriter(`${analysisData?.name || 'Subject'} - Important Questions`);

  w.drawHeaderBand(
    'ExamSutra - Ranked Important Questions',
    analysisData?.name || 'Subject Question Archive',
    `${analysisData?.university || 'University'}${analysisData?.course ? ` | ${analysisData.course}` : ''}${analysisData?.semester ? ` | ${analysisData.semester}` : ''}`,
    `Papers Analyzed: ${analysisData?.papersAnalyzedCount || 0}  |  Questions Listed: ${list.length}`
  );

  w.drawNoteBox(
    'Academic Note',
    'Priority tiers reflect historical evidence observed in the uploaded question papers (frequency, marks, recency) - never a guarantee of upcoming exam questions.'
  );

  list.forEach((q, idx) => {
    const marksLabel = q.marks !== null && q.marks !== undefined ? `${q.marks} Marks` : 'Marks N/A';
    const yearsLabel = q.years?.length ? ` | Years: ${q.years.join(', ')}` : '';
    const coBl = [q.co, q.bl].filter(Boolean).join(', ');
    const header = `${q.number || `Q${idx + 1}`}  [${q.priority || 'Ranked'}${q.priorityScore ? ` / Score ${q.priorityScore}` : ''}]  -  ${marksLabel}  -  ${q.appearancesCount || 1}x${yearsLabel}${coBl ? `  [${coBl}]` : ''}`;

    const qLines = wrapText(q.text || '', w.regular, 9.6, CONTENT_W - 18);
    const reasonText = q.priorityReason || '';
    const reasonLines = reasonText ? wrapText(reasonText, w.italic, 8, CONTENT_W - 18) : [];
    const blockH = 26 + qLines.length * 13 + (reasonLines.length ? reasonLines.length * 10.5 + 4 : 0) + 14;

    w.ensureSpace(Math.min(blockH, 160));
    const page = w.getPage();
    let curY = w.getY();

    // Accent strip colored by tier
    const stripColor =
      q.priority === 'Tier 1' ? COLORS.terracotta : q.priority === 'Tier 2' ? COLORS.mustard : COLORS.forest;
    page.drawRectangle({
      x: MARGIN_X,
      y: curY - 12,
      width: 3,
      height: 11,
      color: stripColor
    });

    page.drawText(toPdfSafeText(header), {
      x: MARGIN_X + 8,
      y: curY - 10,
      size: 8.2,
      font: w.bold,
      color: stripColor
    });
    curY -= 24;
    w.setY(curY);

    w.drawParagraph(q.text || '', { font: w.regular, size: 9.6, indent: 8, lineGap: 13.2, spaceAfter: 2 });

    const meta = `Unit/Topic: ${q.unitName || 'General'}  |  Source: ${q.sourceFile || 'N/A'} (p.${q.sourcePage || 1})`;
    w.drawParagraph(meta, { font: w.italic, size: 7.8, color: COLORS.muted, indent: 8, lineGap: 10.5, spaceAfter: reasonText ? 1 : 6 });

    if (reasonText) {
      w.drawParagraph(reasonText, { font: w.italic, size: 7.8, color: COLORS.forest, indent: 8, lineGap: 10.2, spaceAfter: 6 });
    }

    const lineY = w.getY() + 2;
    w.getPage().drawLine({
      start: { x: MARGIN_X, y: lineY },
      end: { x: PAGE_W - MARGIN_X, y: lineY },
      thickness: 0.4,
      color: COLORS.line
    });
    w.setY(lineY - 9);
  });

  return w.finalize();
}

export async function downloadImportantQuestionsPdf(analysisData, questions) {
  const bytes = await buildImportantQuestionsPdfBytes(analysisData, questions);
  triggerBrowserDownload(bytes, `${safeFileName(analysisData?.name)}_Important_Questions.pdf`);
}

/**
 * 2. Build Mock Examination Paper PDF bytes
 */
export async function buildMockPaperPdfBytes(mockPaper, analysisData) {
  const w = await createWriter(mockPaper?.title || 'Mock Examination Paper');

  w.drawHeaderBand(
    `${mockPaper?.code || 'EXAM'} - Practice Mock Examination Paper`,
    mockPaper?.university || analysisData?.university || 'University Examination',
    mockPaper?.title || `${analysisData?.name || 'Subject'} - Model Paper`,
    `Time Allowed: ${mockPaper?.duration || '3 Hours'}   |   Maximum Marks: ${mockPaper?.totalMarks || 100}`
  );

  if (mockPaper?.instructions?.length) {
    w.drawSectionHeading('General Instructions');
    mockPaper.instructions.forEach((inst, i) => {
      w.drawParagraph(`${i + 1}. ${inst}`, { size: 9.0, indent: 8, lineGap: 12.5, spaceAfter: 2 });
    });
    w.setY(w.getY() - 6);
  }

  let qGlobal = 1;
  (mockPaper?.sections || []).forEach((sec) => {
    w.drawSectionHeading(sec.name || 'Section', `[${sec.totalSectionMarks || ''} Marks]`);
    (sec.questions || []).forEach((qText) => {
      const prefix = `Q.${qGlobal}  `;
      const markStr = `[${sec.marksPerQuestion || ''} Marks]`;
      const qLines = wrapText(prefix + qText, w.regular, 9.6, CONTENT_W - 72);
      w.ensureSpace(qLines.length * 13.5 + 10);
      const startY = w.getY();
      w.getPage().drawText(markStr, {
        x: PAGE_W - MARGIN_X - w.bold.widthOfTextAtSize(markStr, 8.8),
        y: startY,
        size: 8.8,
        font: w.bold,
        color: COLORS.muted
      });
      qLines.forEach((ln) => {
        w.ensureSpace(14);
        w.getPage().drawText(ln, { x: MARGIN_X + 6, y: w.getY(), size: 9.6, font: w.regular, color: COLORS.ink });
        w.setY(w.getY() - 13.5);
      });
      w.setY(w.getY() - 7);
      qGlobal += 1;
    });
  });

  w.ensureSpace(30);
  w.setY(w.getY() - 12);
  const endText = '-- END OF PRACTICE EXAMINATION PAPER --';
  const ew = w.bold.widthOfTextAtSize(endText, 9);
  w.getPage().drawText(endText, {
    x: (PAGE_W - ew) / 2,
    y: w.getY(),
    size: 9,
    font: w.bold,
    color: COLORS.muted
  });

  return w.finalize();
}

export async function downloadMockPaperPdf(mockPaper, analysisData) {
  const bytes = await buildMockPaperPdfBytes(mockPaper, analysisData);
  triggerBrowserDownload(bytes, `${safeFileName(analysisData?.name || mockPaper?.title)}_Mock_Paper.pdf`);
}

/**
 * 3. Build Revision Notes PDF bytes
 */
export async function buildRevisionNotePdfBytes(note, analysisData) {
  const w = await createWriter(note?.title || 'Revision Notes');
  w.drawHeaderBand(
    `${note?.unit || 'Revision'} - ${note?.category || 'Study Digest'}`,
    note?.title || 'Revision Notes',
    `${analysisData?.name || 'Subject'}${analysisData?.university ? ` | ${analysisData.university}` : ''}`,
    note?.summary || ''
  );
  w.drawMarkdownContent(note?.content || '');
  return w.finalize();
}

export async function downloadRevisionNotePdf(note, analysisData) {
  const bytes = await buildRevisionNotePdfBytes(note, analysisData);
  triggerBrowserDownload(bytes, `${safeFileName(note?.title || 'Revision_Notes')}.pdf`);
}

/**
 * 4. Build Model Answer Sheet PDF bytes
 */
export async function buildModelAnswerPdfBytes(question, model, analysisData, isAiGenerated = false) {
  const w = await createWriter(`${question?.number || 'Q'} Model Answer`);
  const marksLabel =
    question?.marks !== null && question?.marks !== undefined ? `${question.marks} Marks` : 'Marks N/A';

  w.drawHeaderBand(
    isAiGenerated ? 'AI-Generated Model Answer Sheet' : 'Academic Answer Blueprint (Non-AI)',
    `${question?.number || 'Q'}: ${question?.text || 'Examination Question'}`,
    `${analysisData?.name || 'Subject'}${analysisData?.university ? ` | ${analysisData.university}` : ''}`,
    `Marks: ${marksLabel}  |  Unit: ${question?.unitName || 'General'}  |  Appearances: ${question?.appearancesCount || 1}x`
  );

  w.drawSectionHeading('1. Short Answer (2 - 3 Marks)');
  w.drawMarkdownContent(model?.shortAnswer || 'Not available.');

  w.drawSectionHeading('2. Standard Descriptive Answer (5 - 8 Marks)');
  w.drawMarkdownContent(model?.mediumAnswer || 'Not available.');

  w.drawSectionHeading('3. Comprehensive Blueprint (10 - 15 Marks)');
  w.drawMarkdownContent(model?.detailedAnswer || 'Not available.');

  if (model?.keywords?.length) {
    w.drawSectionHeading('4. Important Keywords');
    w.drawParagraph(model.keywords.join('  |  '), { size: 9.2, color: COLORS.forest, spaceAfter: 6 });
  }

  if (model?.examinerChecklist?.length) {
    w.drawSectionHeading('5. Examiner Evaluation Checklist');
    model.examinerChecklist.forEach((item) => {
      w.drawParagraph(`- ${item}`, { size: 9.2, indent: 8, spaceAfter: 2.5 });
    });
  }

  if (model?.diagramSuggestion) {
    w.drawNoteBox('Recommended Exam Diagram / Schematic', model.diagramSuggestion);
  }

  return w.finalize();
}

export async function downloadModelAnswerPdf(question, model, analysisData, isAiGenerated = false) {
  const bytes = await buildModelAnswerPdfBytes(question, model, analysisData, isAiGenerated);
  triggerBrowserDownload(
    bytes,
    `${safeFileName(question?.number || 'Q')}_${safeFileName(analysisData?.name || 'Exam')}_Answer.pdf`
  );
}

