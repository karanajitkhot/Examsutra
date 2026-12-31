import { createRequire } from 'module';
import { isGeminiConfigured, performGeminiOcr } from './geminiService.js';
import {
  findUniversityPattern,
  detectUniversityFromText
} from '../src/data/universityPatterns.js';

const require = createRequire(import.meta.url);
const PDFParser = require('pdf2json');

/**
 * Safely decode pdf2json URL-encoded text tokens (handles raw '%' chars).
 */
function safeDecode(raw = '') {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw.replace(/%([0-9A-Fa-f]{2})/g, (m, hex) => {
      try {
        return String.fromCharCode(parseInt(hex, 16));
      } catch {
        return m;
      }
    });
  }
}

/**
 * Parse a single PDF buffer into pdf2json structured pages.
 */
function parsePdfBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser();
    parser.on('pdfParser_dataError', (errData) => {
      reject(new Error(errData?.parserError || 'Failed to parse PDF file.'));
    });
    parser.on('pdfParser_dataReady', (pdfData) => {
      resolve(pdfData);
    });
    try {
      parser.parseBuffer(buffer);
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Reconstruct top-to-bottom text lines with column awareness.
 */
function reconstructPageLines(page) {
  const texts = (page.Texts || [])
    .map((t) => {
      const joined = (t.R || []).map((r) => safeDecode(r.T || '')).join('');
      return {
        x: t.x || 0,
        y: t.y || 0,
        w: t.w || 0,
        text: joined.trim()
      };
    })
    .filter((t) => t.text.length > 0);

  if (texts.length === 0) return [];

  const pageWidth = page.Width || 37; // pdf2json A4 width ~37.18

  // Detect genuine two-column prose layout (exclude single marks column on the far right!)
  const leftBody = texts.filter((t) => t.x < pageWidth * 0.45 && t.text.length > 6);
  const midRightBody = texts.filter(
    (t) => t.x >= pageWidth * 0.50 && t.x < pageWidth * 0.80 && t.text.length > 10
  );
  const spansMiddle = texts.some(
    (t) => t.x < pageWidth * 0.35 && t.x + t.w * 0.06 > pageWidth * 0.55
  );
  const hasTwoColumns =
    leftBody.length >= 6 && midRightBody.length >= 6 && !spansMiddle;

  const lineBuckets = [];
  texts.forEach((item) => {
    const col = hasTwoColumns ? (item.x >= pageWidth * 0.48 ? 1 : 0) : 0;
    let bucket = lineBuckets.find(
      (b) => b.col === col && Math.abs(b.y - item.y) < 0.52
    );
    if (bucket) {
      bucket.items.push(item);
    } else {
      lineBuckets.push({ col, y: item.y, items: [item] });
    }
  });

  lineBuckets.sort((a, b) => {
    if (a.col !== b.col) return a.col - b.col;
    return a.y - b.y;
  });

  return lineBuckets.map((bucket) => {
    bucket.items.sort((a, b) => a.x - b.x);
    const fullLine = bucket.items
      .map((i) => i.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Detect right-edge marks column (common in DBATU, SPPU, Shivaji, MU, RTMNU)
    const lastItem = bucket.items[bucket.items.length - 1];
    const rightEdgeMarks =
      lastItem &&
      lastItem.x >= pageWidth * 0.72 &&
      /^(?:\[\s*)?(\d{1,2})(?:\s*M(?:arks?)?)?(?:\s*\])?$/i.test(lastItem.text)
        ? parseInt(lastItem.text.match(/\d{1,2}/)[0], 10)
        : null;

    return {
      text: fullLine,
      items: bucket.items,
      rightEdgeMarks:
        rightEdgeMarks && rightEdgeMarks > 0 && rightEdgeMarks <= 30
          ? rightEdgeMarks
          : null,
      pageWidth
    };
  });
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Extract Exam Year and Session from filename or header text.
 * Returns null if not verifiable (never invents missing years!).
 */
function extractYearAndSession(filename, headerText = '') {
  const regex =
    /\b(20\d{2}|19\d{2})(?:[\s_\-\/]+(Winter|Summer|Spring|Fall|Annual|May\/June|May|June|Nov\/Dec|Nov|Dec|Oct\/Nov|Mar\/Apr|Apr\/May|In[\s-]?Sem|End[\s-]?Sem))?\b/i;
  const sessionFirst =
    /\b(Winter|Summer|Spring|Fall|Annual|May\/June|May|June|Nov\/Dec|Nov|Dec|Oct\/Nov|Mar\/Apr|Apr\/May)[\s_\-\/]+(20\d{2}|19\d{2})\b/i;

  for (const src of [filename, headerText]) {
    if (!src) continue;
    const m1 = src.match(regex);
    if (m1) {
      const yr = m1[1];
      const sess = m1[2] ? capitalize(m1[2].replace(/_/g, ' ')) : '';
      return sess ? `${yr} ${sess}` : yr;
    }
    const m2 = src.match(sessionFirst);
    if (m2) {
      return `${m2[2]} ${capitalize(m2[1])}`;
    }
  }

  return null;
}

/**
 * Extract optional syllabus units & keywords from an uploaded Syllabus PDF.
 */
export async function parseSyllabusPdf(syllabusFile) {
  if (!syllabusFile?.buffer) return [];
  try {
    const pdfData = await parsePdfBuffer(syllabusFile.buffer);
    const units = [];
    let current = null;

    pdfData.Pages.forEach((page) => {
      const lines = reconstructPageLines(page);
      lines.forEach(({ text }) => {
        const unitMatch = text.match(
          /^(?:UNIT|MODULE|CHAPTER)[\s\-_.:]*([IVXLCDM\d]+)(?:\s*[:\-–—]\s*(.*))?$/i
        );
        if (unitMatch && text.length < 120) {
          if (current) units.push(current);
          const idNum = unitMatch[1].toUpperCase();
          current = {
            unitId: `unit-${idNum.toLowerCase()}`,
            unitNumber: `Unit ${idNum}`,
            title: (unitMatch[2] || '').trim(),
            rawText: (unitMatch[2] || '').trim()
          };
        } else if (current && text.length > 3) {
          current.rawText += ' ' + text;
        }
      });
    });

    if (current) units.push(current);

    return units.map((u) => {
      const tokens = u.rawText
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 3 && !GENERIC_SYLLABUS_WORDS.has(w));
      return {
        unitId: u.unitId,
        unitNumber: u.unitNumber,
        name: u.title || u.unitNumber,
        keywords: [...new Set(tokens)].slice(0, 60)
      };
    });
  } catch (err) {
    console.warn('[ExamSutra Syllabus] Could not parse syllabus PDF:', err.message);
    return [];
  }
}

const GENERIC_SYLLABUS_WORDS = new Set([
  'unit', 'module', 'hours', 'introduction', 'overview', 'concepts', 'basic',
  'basics', 'types', 'applications', 'study', 'using', 'with', 'from', 'their',
  'that', 'this', 'course', 'outcome', 'outcomes', 'hours', 'total', 'marks',
  'lecture', 'lectures', 'credit', 'credits', 'syllabus', 'semester'
]);

/**
 * Match a question to the student's uploaded syllabus units (if provided).
 */
function matchSyllabusUnit(questionText, syllabusUnits = []) {
  if (!syllabusUnits || syllabusUnits.length === 0) return null;
  const qTokens = new Set(
    questionText
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3)
  );
  let best = null;
  let bestHits = 0;

  for (const unit of syllabusUnits) {
    let hits = 0;
    for (const kw of unit.keywords) {
      if (qTokens.has(kw)) hits += 1;
    }
    if (hits > bestHits) {
      bestHits = hits;
      best = unit;
    }
  }

  return bestHits >= 2 ? `${best.unitNumber}: ${best.name}` : null;
}

/**
 * Infer a clean topic label from question text (generic-first, domain-neutral).
 * Uses recognized technical phrases when present; otherwise extracts a clean
 * subject-agnostic noun phrase without fabricating domain labels.
 */
function inferTopic(text) {
  const lower = text.toLowerCase();

  // Optional crisp concept names for frequently uploaded CS/Law topics
  const conceptMatchers = [
    [/banker|deadlock\s+avoidance|safe\s+state/, "Banker's Algorithm & Deadlock Avoidance"],
    [/deadlock\s+prevention|coffman/, 'Deadlock Prevention & Conditions'],
    [/critical\s+section|peterson|semaphore|mutex/, 'Process Synchronization & Critical Section'],
    [/round\s+robin|\bsjf\b|\bfcfs\b|srtf|cpu\s+scheduling|gantt/, 'CPU Scheduling Algorithms'],
    [/paging|segmentation|page\s+table|\bptbr\b/, 'Paging & Segmentation'],
    [/page\s+replacement|\bfifo\b|\blru\b|belady|optimal\s+replacement/, 'Page Replacement Algorithms'],
    [/thrashing|working\s+set/, 'Virtual Memory & Thrashing'],
    [/dual\s+mode|system\s+call|microkernel|monolithic/, 'OS Architecture & System Calls'],
    [/disk\s+scheduling|\bsstf\b|c-scan/, 'Disk Scheduling'],
    [/avl\s+tree|balance\s+factor|rotation/, 'AVL Trees & Rotations'],
    [/dijkstra|shortest\s+path/, "Dijkstra's Shortest Path"],
    [/spanning\s+tree|prim'?s|kruskal/, 'Minimum Spanning Trees'],
    [/linked\s+list/, 'Linked Lists'],
    [/circular\s+queue|\bqueue\b/, 'Queues'],
    [/infix|postfix|prefix|\bstack\b/, 'Stacks & Expressions'],
    [/quick\s*sort|merge\s*sort|heap\s*sort|bubble\s*sort/, 'Sorting Algorithms'],
    [/hash(?:ing)?|collision\s+resolution|chaining/, 'Hashing & Collision Resolution'],
    [/normaliz|1nf|2nf|3nf|bcnf|functional\s+dependenc/, 'Database Normalization'],
    [/serializab|precedence\s+graph/, 'Transaction Serializability'],
    [/2pl|two[\s-]phase\s+locking/, 'Two-Phase Locking'],
    [/er\s+model|entity[\s-]relationship/, 'ER Modeling'],
    [/relational\s+algebra|\bsql\b/, 'Relational Algebra & SQL'],
    [/blockchain|distributed\s+ledger/, 'Blockchain & Distributed Ledger'],
    [/consensus|proof\s+of\s+work|proof\s+of\s+stake|\bpow\b|\bpos\b|pbft|byzantine/, 'Consensus Mechanisms'],
    [/smart\s+contract|solidity|ethereum|\bevm\b/, 'Smart Contracts & Ethereum'],
    [/merkle\s+tree|merkle\s+root/, 'Merkle Trees'],
    [/cryptograph|hash\s+function|sha[\s-]?256|public\s+key|digital\s+signature|ecdsa/, 'Cryptography & Digital Signatures'],
    [/hyperledger|fabric|permissioned|permissionless/, 'Permissioned Blockchains & Hyperledger'],
    [/defi|nft|tokenization|dao|web3/, 'Blockchain Applications & Web3'],
    [/kesavananda|basic\s+structure/, 'Basic Structure Doctrine'],
    [/article\s+21|right\s+to\s+life|maneka\s+gandhi/, 'Article 21 Jurisprudence'],
    [/article\s+14|right\s+to\s+equality/, 'Article 14 & Equality'],
    [/writ\s+jurisdiction|habeas\s+corpus|mandamus|certiorari/, 'Writ Jurisdiction']
  ];

  for (const [pattern, label] of conceptMatchers) {
    if (pattern.test(lower)) return label;
  }

  // Generic, subject-agnostic topic extraction
  const cleaned = text
    .replace(
      /^(?:explain|describe|what\s+(?:is|are)|discuss|compare|differentiate\s+between|distinguish\s+between|calculate|solve|derive|state|define|illustrate|write\s+(?:a\s+)?short\s+notes?\s+on|with\s+(?:a\s+)?neat\s+diagram,?\s*explain|list\s+(?:and\s+explain)?|elaborate(?:\s+on)?|enumerate|justify|comment\s+on|prove\s+that|give\s+the)\s+/i,
      ''
    )
    .replace(/[^a-zA-Z0-9\s\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const stop = new Set([
    'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'for', 'with', 'to', 'by',
    'from', 'about', 'its', 'their', 'neat', 'diagram', 'example', 'suitable',
    'detail', 'details', 'brief', 'following', 'various', 'different', 'between'
  ]);
  const meaningful = cleaned
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w.toLowerCase()))
    .slice(0, 4)
    .join(' ');

  return meaningful
    ? meaningful.charAt(0).toUpperCase() + meaningful.slice(1)
    : 'General Topic';
}

/**
 * Filter out non-question administrative/boilerplate lines commonly seen in
 * DBATU, SPPU, Shivaji, Mumbai, RTMNU, Dr. BAMU, SGBAU, and other papers.
 */
function isBoilerplateLine(line, uniPattern) {
  const trimmed = line.trim();
  if (!trimmed) return true;

  const commonNoise = [
    /^(?:time(?:\s+allowed)?|duration|max(?:imum)?\s*marks|total\s*marks|note\s*:|instructions?\s*:|n\.?\s*b\.?\s*:)/i,
    /^(?:all\s+questions\s+are|attempt\s+any|solve\s+any|answer\s+any|candidates?\s+are\s+required\s+to|students?\s+are\s+required\s+to|the\s+figures?\s+to\s+the\s+right|figure(?:s)?\s+to\s+the\s+right|assume\s+suitable\s+data|use\s+of\s+(?:non[\s-]programmable|scientific|electronic|pocket)\s+calculator)/i,
    /^(?:neat\s+diagrams?\s+(?:must|should)|draw\s+neat\s+diagrams?|use\s+(?:of\s+)?log(?:arithmic)?\s+tables?|do\s+not\s+write|write\s+(?:your\s+)?(?:seat|roll|prn)|mobile\s+phones?\s+are|black\s+(?:or\s+blue\s+)?ink|use\s+blue\s+or\s+black|answers?\s+to\s+the\s+two\s+sections|should\s+be\s+written\s+in\s+separate|clearly\s+mention\s+the\s+question|misprint\s+or\s+ambiguity|illustrate\s+your\s+answers)/i,
    /^(?:page\s*\d+|p\.?\s*t\.?\s*o\.?|end\s+of\s+paper|[-–—*_\s]{3,}|paper\s*code|qp\s*code|subject\s*code|course\s*code|seat\s*no|roll\s*no|prn\s*no|usn|total\s+no\.?\s+of\s+(?:printed\s+)?pages|\d{7,10}$)/i,
    /^(?:b\.?\s*tech|m\.?\s*tech|b\.?\s*e\.?|m\.?\s*e\.?|b\.?\s*sc|m\.?\s*sc|ll\.?\s*b|b\.?\s*com|bca|mca|ph\.?\s*d)\b/i,
    /^(?:semester|sem[\s\-]*[ivx\d]+)\s+(?:examination|exam)?$/i,
    /^(?:end|mid|in)[\s\-]*semester\s+examination/i,
    /^(?:marks|q\.?\s*no\.?|co|bl|bloom'?s?\s*level|question(?:s)?)(?:\s+(?:marks|co|bl|l|q\.?\s*no\.?))*$/i,
    /^[\u0900-\u097F\s\d.,:;()\-–—\/]+$/ // Pure Devanagari (Marathi/Hindi) banner/instruction line
  ];

  if (commonNoise.some((rx) => rx.test(trimmed))) return true;
  if (uniPattern?.parsingHints?.ignoreNoisePatterns) {
    if (uniPattern.parsingHints.ignoreNoisePatterns.some((rx) => rx.test(trimmed))) {
      return true;
    }
  }
  return false;
}

/**
 * Strip CO/BL OBE tags (DBATU, SPPU 2024, AKTU, VTU) and return structured metadata.
 */
function extractCoBl(text) {
  let cleaned = text;
  let co = null;
  let bl = null;

  const coBlBlock = cleaned.match(/[\[\(]\s*CO\s*\d+\s*[,;/\s]+\s*(?:BL|L)\s*[1-6]\s*[\]\)]/i);
  if (coBlBlock) {
    const inner = coBlBlock[0];
    const cm = inner.match(/CO\s*(\d+)/i);
    const bm = inner.match(/(?:BL|L)\s*([1-6])/i);
    if (cm) co = `CO${cm[1]}`;
    if (bm) bl = `BL${bm[1]}`;
    cleaned = cleaned.replace(coBlBlock[0], ' ');
  }

  const coMatch = !co && cleaned.match(/[\[\(]?\b(CO\s*[1-9])\b[\]\)]?/i);
  if (coMatch) {
    co = coMatch[1].replace(/\s+/g, '').toUpperCase();
    cleaned = cleaned.replace(coMatch[0], ' ');
  }

  const blMatch = !bl && cleaned.match(/[\[\(]?\b(BL\s*[1-6]|L[1-6])\b[\]\)]?/i);
  if (blMatch && /(?:BL|L)[1-6]/i.test(blMatch[1])) {
    if (co || /[\[\(]/.test(blMatch[0]) || /^BL/i.test(blMatch[1])) {
      bl = blMatch[1].replace(/\s+/g, '').toUpperCase();
      cleaned = cleaned.replace(blMatch[0], ' ');
    }
  }

  return {
    text: cleaned
      .replace(/\[\s*,?\s*\]|\(\s*,?\s*\)/g, ' ')
      .replace(/\s*[,;]\s*$/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
    co,
    bl
  };
}

/**
 * Extract questions from reconstructed pdf2json pages with university pattern awareness.
 */
function extractQuestionsFromPdfData(pdfData, filename, universityMeta = {}, syllabusUnits = []) {
  const extractedQuestions = [];
  let headerLines = [];

  if (pdfData.Pages.length > 0) {
    const p1Lines = reconstructPageLines(pdfData.Pages[0]);
    headerLines = p1Lines.slice(0, 12).map((l) => l.text);
  }
  const headerCombined = headerLines.join(' ');

  // Detect university from user metadata OR PDF header
  const userUniPattern = findUniversityPattern(universityMeta.university || '');
  const detectedUniPattern =
    userUniPattern || detectUniversityFromText(headerCombined, filename);

  const paperYear = extractYearAndSession(filename, headerCombined);

  let currentUnit = null;
  let currentMainQNum = null;
  let currentSubQTag = null;
  let currentQuestionObj = null;
  let inInstructionsBlock = false;
  const scannedPages = [];

  const flushCurrent = () => {
    if (!currentQuestionObj) return;
    const finalized = finalizeExtractedQuestion(currentQuestionObj, syllabusUnits);
    if (finalized) {
      extractedQuestions.push(finalized);
    }
    currentQuestionObj = null;
  };

  pdfData.Pages.forEach((page, pageIdx) => {
    const pageNum = pageIdx + 1;
    const lines = reconstructPageLines(page);

    // Track pages that have almost no selectable digital text (likely scanned image page)
    const pageCharCount = lines.reduce((sum, l) => sum + l.text.length, 0);
    if (pageCharCount < 15) {
      scannedPages.push(pageNum);
      return;
    }

    lines.forEach((lineObj) => {
      const lineText = lineObj.text;
      if (!lineText) return;

      // 0. Enter instructions block when header like "Instructions:" or "N.B.:" is encountered before Q.1
      if (
        !currentMainQNum &&
        /^(?:instructions?|general\s+instructions?|note|n\.?\s*b\.?)\s*[:\-–]?$/i.test(lineText)
      ) {
        inInstructionsBlock = true;
        return;
      }

      // 1. Detect explicit Unit / Module / Section headers
      const unitHeadingMatch = lineText.match(
        /^(?:UNIT|MODULE|SECTION|PART)[\s\-_.:]*([IVXLCDM]+|\d+|[A-C])(?:\s*[:\-–—]\s*(.*))?$/i
      );
      if (unitHeadingMatch && lineText.length < 75) {
        flushCurrent();
        inInstructionsBlock = false;
        const label = unitHeadingMatch[1].toUpperCase();
        const suffix = unitHeadingMatch[2] ? `: ${unitHeadingMatch[2].trim()}` : '';
        if (/^(?:SECTION|PART)/i.test(lineText)) {
          currentUnit = currentUnit || `${lineText.match(/^(SECTION|PART)/i)[1]} ${label}${suffix}`;
        } else {
          currentUnit = `Unit ${label}${suffix}`;
        }
        return;
      }

      // 2. Standalone "OR" separator between university choices (SPPU, RTMNU, SGBAU, VTU)
      if (/^[\-\s]*OR[\-\s.:]*$/i.test(lineText)) {
        flushCurrent();
        return;
      }

      // 3. Skip administrative boilerplate lines
      if (isBoilerplateLine(lineText, detectedUniPattern)) {
        return;
      }

      // 4. Match MAIN question headers: Q.1, Q1., Q 1), Question 1, OR numbered 1. .. 15.
      // Avoid matching years (2023.), subject codes (304.), or decimals (1.5).
      const explicitQPrefix = /^Q(?:uestion)?\.?\s*\d{1,2}/i.test(lineText);
      const mainQMatch = lineText.match(
        /^(?:Q(?:uestion)?\.?\s*(\d{1,2})\s*(?:[\.\):\-–]|\s+([A-Da-d])[\.\)])?|(\d{1,2})[\.\)]\s+)(.*)$/i
      );

      if (mainQMatch) {
        // Ignore bare numbered instructions (1. ..., 2. ...) while still inside Instructions block
        if (inInstructionsBlock && !explicitQPrefix) {
          return;
        }
        if (explicitQPrefix) {
          inInstructionsBlock = false;
        }

        const qNumInt = parseInt(mainQMatch[1] || mainQMatch[3], 10);
        // Only treat realistic question indices (1–20) as main question headers
        if (qNumInt >= 1 && qNumInt <= 20) {
          const explicitSub = mainQMatch[2] ? `(${mainQMatch[2].toLowerCase()})` : '';
          let rest = (mainQMatch[4] || '').trim();

          // Ignore lines like "1. All questions are compulsory" or "2. Figures to the right..."
          if (isBoilerplateLine(rest, detectedUniPattern)) {
            return;
          }

          // Check if the main line itself is only a choice header like "Q.4 Attempt any two of the following:"
          if (
            /^(?:attempt|solve|answer|write\s+(?:short\s+)?notes?\s+on)\s+(?:any|the)/i.test(rest) &&
            rest.length < 80
          ) {
            flushCurrent();
            currentMainQNum = `Q${qNumInt}`;
            currentSubQTag = null;
            return;
          }

          flushCurrent();
          currentMainQNum = `Q${qNumInt}`;
          currentSubQTag = mainQMatch[2] ? mainQMatch[2].toLowerCase() : null;

          // Check if inline sub-question starts immediately: e.g. "Q.2 (a) Explain..." or "Q.2 a) Explain..."
          const inlineSubMatch = rest.match(/^(?:\(([a-eA-E]|[ivxIVX]{1,3})\)|([A-Ea-e])[\.\)])\s+(.*)/);
          let label = explicitSub ? `${currentMainQNum}${explicitSub}` : currentMainQNum;
          if (!explicitSub && inlineSubMatch) {
            const subTag = (inlineSubMatch[1] || inlineSubMatch[2]).toLowerCase();
            label = `${currentMainQNum}(${subTag})`;
            currentSubQTag = subTag;
            rest = inlineSubMatch[3].trim();
          }

          currentQuestionObj = {
            questionNumber: label,
            lines: rest ? [rest] : [],
            rightEdgeMarks: lineObj.rightEdgeMarks,
            unit: currentUnit,
            sourcePage: pageNum,
            sourceFile: filename,
            year: paperYear,
            universityId: detectedUniPattern?.id || null
          };
          return;
        }
      }

      // 5. Match sub-question labels ONLY when inside an active main question block
      // Supports nested Roman numerals (i)/(ii) under letter sub-questions (a)/(b)
      const subQMatch =
        currentMainQNum &&
        lineText.match(/^(?:\(([a-d]|[iv]{1,3})\)|([A-Da-d])[\.\)])\s+(.*)/);

      if (subQMatch) {
        const subTag = (subQMatch[1] || subQMatch[2]).toLowerCase();
        const rest = (subQMatch[3] || '').trim();
        const isRoman = /^(?:i|ii|iii|iv|v)$/.test(subTag);

        // Distinguish real sub-questions from MCQ answer choices:
        const looksLikeQuestion =
          rest.length >= 28 ||
          lineObj.rightEdgeMarks !== null ||
          /[\[\(]\s*0?\d{1,2}\s*(?:marks?|m)?\s*[\]\)]/i.test(rest) ||
          /\b(?:explain|define|describe|what|why|how|compare|differentiate|distinguish|calculate|solve|derive|write|draw|state|discuss|enumerate|illustrate|list|prove|show|find|design|construct|analyze|evaluate|comment)\b/i.test(
            rest
          );

        if (looksLikeQuestion) {
          flushCurrent();
          let nestedLabel;
          if (isRoman && currentSubQTag && /^[a-d]$/.test(currentSubQTag)) {
            nestedLabel = `${currentMainQNum}(${currentSubQTag})(${subTag})`;
          } else {
            nestedLabel = `${currentMainQNum}(${subTag})`;
            currentSubQTag = subTag;
          }
          currentQuestionObj = {
            questionNumber: nestedLabel,
            lines: [rest],
            rightEdgeMarks: lineObj.rightEdgeMarks,
            unit: currentUnit,
            sourcePage: pageNum,
            sourceFile: filename,
            year: paperYear,
            universityId: detectedUniPattern?.id || null
          };
          return;
        }
        // Short non-interrogative option lines (e.g. MCQ choices "a) Paris") — skip cleanly
        return;
      }

      // 6. Continuation line of the active question
      if (currentQuestionObj) {
        if (/^(?:\[\s*)?(?:0?\d{1,2})(?:\s*M(?:arks?)?)?(?:\s*\])?$/i.test(lineText)) {
          const m = parseInt(lineText.match(/\d{1,2}/)[0], 10);
          if (m > 0 && m <= 30 && !currentQuestionObj.rightEdgeMarks) {
            currentQuestionObj.rightEdgeMarks = m;
          }
          return;
        }

        // Prevent runaway absorption of giant paragraphs (> 750 chars)
        const currentLen = currentQuestionObj.lines.join(' ').length;
        if (currentLen < 750) {
          currentQuestionObj.lines.push(lineText);
          if (lineObj.rightEdgeMarks && !currentQuestionObj.rightEdgeMarks) {
            currentQuestionObj.rightEdgeMarks = lineObj.rightEdgeMarks;
          }
        }
      }
    });
  });

  flushCurrent();

  return {
    questions: extractedQuestions,
    scannedPages,
    detectedUniversity: detectedUniPattern
      ? {
          id: detectedUniPattern.id,
          name: detectedUniPattern.name,
          shortName: detectedUniPattern.shortName
        }
      : null,
    detectedYear: paperYear
  };
}

/**
 * Clean question text, strip CO/BL tags, extract marks WITHOUT inventing missing data.
 */
function finalizeExtractedQuestion(qObj, syllabusUnits = []) {
  let rawText = qObj.lines.join(' ').replace(/\s+/g, ' ').trim();
  rawText = rawText.replace(/^[\.\:\-\–\—\s]+/, '').trim();

  // Strip embedded 7–10 digit university watermark / barcode stamps (e.g. DBATU "51649158")
  rawText = rawText.replace(/\b\d{7,10}\b/g, ' ').replace(/\s+/g, ' ').trim();

  // Strip CO / BL tags cleanly
  const { text: withoutCoBl, co, bl } = extractCoBl(rawText);
  let text = withoutCoBl;

  // Reject tiny non-question fragments or header instructions
  if (text.length < 16) return null;
  if (/^(?:candidates?\s+are\s+required\s+to|objective\s+type\s+questions?)/i.test(text)) {
    return null;
  }

  // Extract explicit marks (never fabricate if absent!)
  let marks = null;
  const marksPatterns = [
    /[\[\(]\s*(\d{1,2})\s*(?:Marks?|M)\s*[\]\)]\s*$/i,
    /\[\s*(\d{1,2})\s*(?:Marks?|M)?\s*\]\s*$/i,
    /\(\s*(\d{1,2})\s*(?:Marks?|M)\s*\)\s*$/i,
    /[\[\(]\s*(\d{1,2})\s*(?:Marks?|M)\s*[\]\)]/i,
    /\s[\-–—]\s*(\d{1,2})\s*(?:Marks?|M)\s*$/i,
    /\(\s*(\d{1,2})\s*\)\s*$/
  ];

  for (const rx of marksPatterns) {
    const match = text.match(rx);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > 0 && parsed <= 30) {
        marks = parsed;
        text = text.replace(match[0], ' ').replace(/\s+/g, ' ').trim();
        break;
      }
    }
  }

  // Fallback to right-edge marks column detected from PDF coordinates
  if (marks === null && qObj.rightEdgeMarks) {
    marks = qObj.rightEdgeMarks;
    // Also strip trailing identical bare integer if it got merged into the line
    const trailingNum = text.match(new RegExp(`\\s+${marks}$`));
    if (trailingNum) {
      text = text.slice(0, -trailingNum[0].length).trim();
    }
  }

  // Strip trailing punctuation from text
  text = text.replace(/[\s\-_,;]+$/, '').trim();
  if (text.length < 15) return null;
  if (/^(?:solve|attempt|answer)\s+(?:the\s+following|any\s+(?:one|two|three|four|five)(?:\s+(?:of|from)\s+the\s+following)?)\.?$/i.test(text)) {
    return null;
  }

  // Reject lines that look purely like university headers or instruction echoes
  if (/^(?:max(?:imum)?\s*marks|time\s*allowed|instructions|note|seat\s*no)/i.test(text)) {
    return null;
  }

  const syllabusUnit = matchSyllabusUnit(text, syllabusUnits);
  const resolvedUnit = syllabusUnit || qObj.unit || null;
  const topic = inferTopic(text);

  // Compute honest extraction confidence
  let confidence = 0.72;
  if (qObj.questionNumber) confidence += 0.10;
  if (marks !== null) confidence += 0.08;
  if (text.length >= 30 && /[\?\.]/.test(text)) confidence += 0.05;
  if (confidence > 0.96) confidence = 0.96;

  return {
    questionNumber: qObj.questionNumber,
    questionText: text,
    year: qObj.year || null,
    marks, // null if not explicitly present in the paper
    unit: resolvedUnit,
    topic,
    co,
    bl,
    sourceFile: qObj.sourceFile,
    sourcePage: qObj.sourcePage,
    extractionConfidence: Number(confidence.toFixed(2))
  };
}

/**
 * Process multiple uploaded PDF question papers + optional syllabus PDF.
 */
export async function processUploadedPapers(files, universityMeta = {}, syllabusFile = null) {
  const allExtractedQuestions = [];
  const extractionReports = [];
  const unreadableFiles = [];
  let detectedUniversity = null;

  // Optional syllabus parsing first for accurate unit mapping
  let syllabusUnits = [];
  if (syllabusFile) {
    syllabusUnits = await parseSyllabusPdf(syllabusFile);
    if (syllabusUnits.length > 0) {
      console.log(
        `[ExamSutra] Parsed ${syllabusUnits.length} unit(s) from syllabus PDF "${syllabusFile.originalname}".`
      );
    }
  }

  for (const file of files) {
    const filename = file.originalname || 'question_paper.pdf';
    try {
      const pdfData = await parsePdfBuffer(file.buffer);

      // Count digital text chars
      let totalTextChars = 0;
      pdfData.Pages.forEach((p) => {
        (p.Texts || []).forEach((t) => {
          const chunk = (t.R || []).map((r) => safeDecode(r.T || '')).join('');
          totalTextChars += chunk.trim().length;
        });
      });

      if (totalTextChars < 40) {
        if (isGeminiConfigured()) {
          const ocrResult = await performGeminiOcr(file.buffer, filename);
          if (ocrResult.success && ocrResult.questions?.length > 0) {
            const yearFromName = extractYearAndSession(filename, '');
            allExtractedQuestions.push(
              ...ocrResult.questions.map((q) => ({
                ...q,
                year: q.year || yearFromName || null,
                unit: matchSyllabusUnit(q.questionText, syllabusUnits) || q.unit || null,
                co: null,
                bl: null
              }))
            );
            extractionReports.push({
              file: filename,
              status: 'SUCCESS_OCR',
              questionCount: ocrResult.questions.length,
              pages: pdfData.Pages.length,
              note: 'Scanned paper parsed via Gemini Vision OCR'
            });
            continue;
          }
        }

        unreadableFiles.push({
          file: filename,
          reason:
            'Scanned image PDF detected with no readable text layer. Add GEMINI_API_KEY in server .env to enable Vision OCR, or upload a digital text PDF.'
        });
        continue;
      }

      const {
        questions,
        scannedPages,
        detectedUniversity: fileUni,
        detectedYear
      } = extractQuestionsFromPdfData(pdfData, filename, universityMeta, syllabusUnits);

      if (fileUni && !detectedUniversity) {
        detectedUniversity = fileUni;
      }

      if (questions.length === 0) {
        unreadableFiles.push({
          file: filename,
          reason:
            scannedPages.length > 0
              ? `Low/no readable text on page(s) ${scannedPages.join(', ')}. Ensure PDF has selectable text or configure GEMINI_API_KEY for OCR.`
              : 'Text was readable, but no clear question numbering pattern (Q1, Q2, 1., 2., etc.) could be detected.'
        });
      } else {
        allExtractedQuestions.push(...questions);
        extractionReports.push({
          file: filename,
          status: scannedPages.length > 0 ? 'PARTIAL_SCANNED' : 'SUCCESS',
          questionCount: questions.length,
          pages: pdfData.Pages.length,
          scannedPages,
          detectedYear: detectedYear || null,
          detectedUniversity: fileUni?.shortName || null
        });
      }
    } catch (err) {
      console.error(`[ExamSutra PDF] Error parsing ${filename}:`, err.message);
      unreadableFiles.push({
        file: filename,
        reason: `Corrupted or unreadable PDF: ${err.message}`
      });
    }
  }

  return {
    questions: allExtractedQuestions,
    reports: extractionReports,
    unreadableFiles,
    syllabusUnits,
    detectedUniversity,
    totalFilesProcessed: files.length,
    successfulFilesCount: extractionReports.length
  };
}
