import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { processUploadedPapers } from './pdfProcessor.js';
import { analyzeQuestionIntelligence } from './questionIntelligence.js';
import {
  isGeminiConfigured,
  classifyQuestionsBatch,
  generateGeminiModelAnswer,
  generateGeminiMockPaper
} from './geminiService.js';
import {
  UNIVERSITY_PATTERNS,
  findUniversityPattern
} from '../src/data/universityPatterns.js';
import {
  searchPublicPyqArchives,
  fetchPublicPdfBuffer
} from './pyqFinder.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Trust first proxy (Render/Railway/Fly) so client IP rate limits work accurately
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json({ limit: '5mb' }));

/**
 * Lightweight zero-dependency sliding-window rate limiter (protects Gemini quota & fetcher)
 */
function createRateLimiter({ windowMs, max, label }) {
  const hits = new Map();

  // Periodically prune expired IP records so memory stays tiny
  const prune = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [ip, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) hits.delete(ip);
      else hits.set(ip, fresh);
    }
  }, Math.max(60000, windowMs));
  prune.unref?.();

  return (req, res, next) => {
    const now = Date.now();
    const cutoff = now - windowMs;
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const fresh = (hits.get(ip) || []).filter((t) => t > cutoff);

    if (fresh.length >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((fresh[0] + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        error: `Too many ${label} requests. Please wait ${retryAfterSec}s and try again.`
      });
    }

    fresh.push(now);
    hits.set(ip, fresh);
    return next();
  };
}

const limitAnalyze = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 15, label: 'analysis' });
const limitAnswer = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 25, label: 'model answer' });
const limitMock = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 12, label: 'mock paper' });
const limitFinder = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 30, label: 'PYQ search' });
const limitFetch = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 30, label: 'PDF fetch' });

// In-memory upload storage with 25MB limit per PDF file
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      file.originalname.toLowerCase().endsWith('.pdf');
    if (isPdf) cb(null, true);
    else cb(new Error(`Invalid file type for "${file.originalname}". Only PDF files are accepted.`));
  }
});

/**
 * Health check
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ExamSutra Academic Engine',
    version: '2.1.0',
    geminiConfigured: isGeminiConfigured(),
    universitiesSupported: UNIVERSITY_PATTERNS.length
  });
});

/**
 * Public configuration status (never exposes secret keys)
 */
app.get('/api/config', (req, res) => {
  res.json({
    geminiConfigured: isGeminiConfigured(),
    features: {
      pdfParsing: true,
      syllabusParsing: true,
      universityPatterns: UNIVERSITY_PATTERNS.length,
      exactDuplicateDetection: true,
      conceptualSimilarity: true,
      priorityRanking: true,
      topicWeightage: true,
      aiModelAnswers: isGeminiConfigured(),
      aiMockGeneration: isGeminiConfigured()
    }
  });
});

/**
 * Public University Patterns Registry (Maharashtra & National)
 */
app.get('/api/universities', (req, res) => {
  res.json({
    success: true,
    universities: UNIVERSITY_PATTERNS
  });
});

/**
 * In-App PYQ Finder: searches verified public open-source PDF archives (DBATU, SPPU)
 */
app.post('/api/find-pyqs', limitFinder, async (req, res) => {
  try {
    const { university, subject, semester, branch } = req.body || {};
    if (!subject || String(subject).trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a subject name (at least 2 characters) to search papers.'
      });
    }
    const result = await searchPublicPyqArchives({
      university,
      subject: String(subject).trim(),
      semester: semester || '',
      branch: branch || ''
    });
    return res.json(result);
  } catch (error) {
    console.error('[ExamSutra] /api/find-pyqs error:', error);
    return res.status(500).json({
      success: false,
      error: 'Could not search public paper archives right now.'
    });
  }
});

/**
 * Safe One-Click Public PDF Loader (SSRF-hardened, in-memory only, checks %PDF- header)
 */
app.post('/api/fetch-paper', limitFetch, async (req, res) => {
  try {
    const { url, preferredName } = req.body || {};
    if (!url) {
      return res.status(400).json({ success: false, error: 'PDF URL is required.' });
    }
    const { buffer, filename, sizeBytes } = await fetchPublicPdfBuffer(url);
    const safeName = (preferredName ? String(preferredName).replace(/[<>:"/\\|?*]/g, '_') : filename);
    const finalName = safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', String(sizeBytes));
    res.setHeader('Content-Disposition', `attachment; filename="${finalName}"`);
    res.setHeader('X-ExamSutra-Filename', encodeURIComponent(finalName));
    return res.send(buffer);
  } catch (error) {
    console.warn('[ExamSutra] /api/fetch-paper rejected:', error.message);
    return res.status(422).json({
      success: false,
      error: error.message || 'Could not load PDF from that URL.'
    });
  }
});

/**
 * Main Analysis Endpoint: Real PDF Extraction + Optional Syllabus Parsing + Intelligence Engine
 */
app.post(
  '/api/analyze',
  limitAnalyze,
  upload.fields([
    { name: 'papers', maxCount: 20 },
    { name: 'syllabus', maxCount: 1 }
  ]),
  async (req, res) => {
    const startTime = Date.now();
    try {
      const { university, course, branch, semester, subject, examPattern } = req.body;
      const paperFiles = req.files?.['papers'] || [];
      const syllabusFile = req.files?.['syllabus']?.[0] || null;

      if (!paperFiles || paperFiles.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No question paper PDFs were uploaded. Please upload at least one PDF file.'
        });
      }

      console.log(
        `[ExamSutra] Analyzing ${paperFiles.length} paper(s) for "${subject || 'Subject'}" (${university || 'Auto-detect'})...`
      );

      // Step 1: Extract text & questions from uploaded PDFs (+ optional syllabus PDF)
      const extractionResult = await processUploadedPapers(
        paperFiles,
        { university, course, branch, semester, subject },
        syllabusFile
      );

      if (extractionResult.questions.length === 0) {
        return res.status(422).json({
          success: false,
          error: 'Could not extract readable questions from the uploaded PDF(s).',
          unreadableFiles: extractionResult.unreadableFiles,
          message:
            'Ensure your PDFs contain selectable text (not scanned photos), or add GEMINI_API_KEY in backend .env to enable Vision OCR.'
        });
      }

      const resolvedUniversity =
        university && university !== 'Auto-detect from PDF'
          ? university
          : extractionResult.detectedUniversity?.name || 'Custom University';

      const syllabusSummary =
        extractionResult.syllabusUnits?.length > 0
          ? extractionResult.syllabusUnits
              .map(
                (u) =>
                  `${u.unitNumber}: ${u.name}${u.keywords?.length ? ` (${u.keywords.slice(0, 8).join(', ')})` : ''}`
              )
              .join('\n')
          : '';

      // Economical optional AI batch classification (single API call when GEMINI_API_KEY is configured)
      let aiClassificationUsed = false;
      if (isGeminiConfigured() && extractionResult.questions.length > 0) {
        const batchRes = await classifyQuestionsBatch(
          extractionResult.questions,
          syllabusSummary,
          subject || ''
        );
        if (batchRes.success && batchRes.classifications.length > 0) {
          aiClassificationUsed = true;
          batchRes.classifications.forEach((cls) => {
            const target = extractionResult.questions[cls.index];
            if (target) {
              if (cls.topic) target.topic = cls.topic;
              if (!target.unit && cls.unit && syllabusSummary) target.unit = cls.unit;
            }
          });
        }
      }

      // Step 2: Question Intelligence & Statistical Priority Ranking
      const dynamicAnalysis = analyzeQuestionIntelligence(extractionResult.questions, {
        university: resolvedUniversity,
        detectedUniversity: extractionResult.detectedUniversity,
        syllabusUnits: extractionResult.syllabusUnits,
        syllabusSummary,
        course: course || '',
        branch: branch || '',
        semester: semester || '',
        subject: subject || 'Uploaded Question Papers',
        examPattern: examPattern || ''
      });
      dynamicAnalysis.aiClassificationUsed = aiClassificationUsed;

      const elapsedMs = Date.now() - startTime;
      console.log(
        `[ExamSutra] Done in ${elapsedMs}ms: ${extractionResult.questions.length} raw → ${dynamicAnalysis.uniqueQuestionsCount} curated questions (${dynamicAnalysis.repeatedClusters.length} repeated clusters).`
      );

      return res.json({
        success: true,
        data: dynamicAnalysis,
        rawQuestions: extractionResult.questions,
        reports: extractionResult.reports,
        unreadableFiles: extractionResult.unreadableFiles,
        processingTimeMs: elapsedMs,
        detectedUniversity: extractionResult.detectedUniversity
      });
    } catch (error) {
      console.error('[ExamSutra] Error during paper analysis:', error);
      return res.status(500).json({
        success: false,
        error: 'An unexpected error occurred during paper analysis.',
        details: error.message
      });
    }
  }
);

/**
 * Re-Analyze Endpoint: Re-runs Question Intelligence after manual student edits/deletions/additions
 */
app.post('/api/reanalyze', (req, res) => {
  const startTime = Date.now();
  try {
    const { questions = [], metadata = {} } = req.body || {};

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one question is required to re-run analysis.'
      });
    }

    const sanitized = questions
      .map((q, idx) => {
        const text = String(q?.questionText || '').trim();
        if (text.length < 5) return null;
        const rawMarks = q?.marks;
        const parsedMarks =
          rawMarks === '' || rawMarks === null || rawMarks === undefined
            ? null
            : Number(rawMarks);
        return {
          questionNumber: String(q?.questionNumber || `Q${idx + 1}`).trim(),
          questionText: text,
          year: q?.year ? String(q.year).trim() : null,
          marks:
            parsedMarks !== null && !Number.isNaN(parsedMarks) && parsedMarks > 0 && parsedMarks <= 100
              ? parsedMarks
              : null,
          unit: q?.unit ? String(q.unit).trim() : null,
          topic: q?.topic ? String(q.topic).trim() : 'General Topic',
          co: q?.co ? String(q.co).trim().toUpperCase() : null,
          bl: q?.bl ? String(q.bl).trim().toUpperCase() : null,
          sourceFile: q?.sourceFile ? String(q.sourceFile).trim() : 'Manual Entry',
          sourcePage: Number(q?.sourcePage) > 0 ? Number(q.sourcePage) : 1,
          extractionConfidence:
            typeof q?.extractionConfidence === 'number' ? q.extractionConfidence : 1.0
        };
      })
      .filter(Boolean);

    if (sanitized.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid questions remained after filtering empty items.'
      });
    }

    const dynamicAnalysis = analyzeQuestionIntelligence(sanitized, {
      university: metadata.university || 'Custom University',
      course: metadata.course || '',
      branch: metadata.branch || '',
      semester: metadata.semester || '',
      subject: metadata.subject || metadata.name || 'Uploaded Question Papers',
      examPattern: metadata.examPattern || '',
      syllabusUnits: metadata.syllabusMapped
        ? Array.from({ length: metadata.syllabusUnitCount || 0 })
        : []
    });

    const elapsedMs = Date.now() - startTime;
    return res.json({
      success: true,
      data: {
        ...dynamicAnalysis,
        syllabusMapped: Boolean(metadata.syllabusMapped),
        syllabusUnitCount: metadata.syllabusUnitCount || 0
      },
      rawQuestions: sanitized,
      processingTimeMs: elapsedMs
    });
  } catch (error) {
    console.error('[ExamSutra] Error during re-analysis:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to re-analyze edited questions.',
      details: error.message
    });
  }
});

/**
 * Multer / file upload error handler
 */
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: 'File too large. Maximum allowed size is 25 MB per PDF.'
      });
    }
    return res.status(400).json({ success: false, error: err.message });
  }
  if (err && err.message?.includes('Only PDF files')) {
    return res.status(400).json({ success: false, error: err.message });
  }
  return next(err);
});

/**
 * AI Model Answer Generator Endpoint
 */
app.post('/api/model-answer', limitAnswer, async (req, res) => {
  try {
    const {
      questionText,
      questionNumber,
      marks,
      unit,
      topic,
      university,
      subject,
      syllabusSummary = '',
      customLength = ''
    } = req.body;

    if (!questionText) {
      return res.status(400).json({ success: false, error: 'Question text is required.' });
    }

    let aiAnswer = null;
    let isAiGenerated = false;
    let aiError = null;
    let aiMessage = null;

    const aiResult = await generateGeminiModelAnswer({
      questionText,
      questionNumber,
      marks: marks ?? null,
      unit,
      topic,
      university,
      subject,
      syllabusSummary,
      customLength
    });

    if (aiResult?.success && aiResult.modelAnswer) {
      aiAnswer = aiResult.modelAnswer;
      isAiGenerated = true;
    } else {
      aiError = aiResult?.errorCode || 'MISSING_API_KEY';
      aiMessage =
        aiResult?.userMessage ||
        'GEMINI_API_KEY is not configured in backend .env. Showing a non-AI structural blueprint.';
    }

    if (!aiAnswer) {
      const mLabel = marks ? `${marks} Marks` : 'Marks unspecified';
      aiAnswer = {
        isBlueprintOnly: true,
        shortAnswer: `**Short Answer Blueprint (2 Marks):**\nState a direct, textbook definition of ${topic || 'the asked concept'}, followed by one core formula/property or two concise bullet points.\n\n*(Configure GEMINI_API_KEY in backend .env to generate a tailored AI answer.)*`,
        mediumAnswer: `### 1. Core Definition\n${questionText}\n\n### 2. Structured Points (5–8 Marks)\n- Define the concept clearly using standard subject terminology.\n- Explain how it works / key components in 3–5 numbered points.\n- Give one brief example or labeled diagram.\n\n*(Configure GEMINI_API_KEY in backend .env to generate a full subject-specific AI answer.)*`,
        detailedAnswer: `## Detailed Answer Blueprint (${mLabel})\n1. **Introduction & Definition**\n2. **Theory / Architecture / Principle**\n3. **Step-by-Step Mechanism, Derivation or Example**\n4. **Advantages, Limitations & Comparison Table**\n5. **Conclusion / Applications**\n\n*(Configure GEMINI_API_KEY in backend .env to generate a full subject-specific AI answer.)*`,
        customAnswer: customLength
          ? `**Custom Answer Target (${customLength}):**\nConfigure GEMINI_API_KEY in backend .env to generate a custom-length AI answer for "${questionText}".`
          : '',
        keywords: [topic || 'Core Definition', 'Working Principle', 'Example / Diagram'],
        examinerChecklist: [
          'Directly answer the exact directive word (Define / Compare / Explain / Solve)',
          'Cover all sub-parts asked in the question',
          'Include a clean labeled diagram or worked example where suitable'
        ],
        diagramSuggestion: 'Sketch a clear block diagram, flowchart, or comparison table supporting your explanation.'
      };
    }

    return res.json({
      success: true,
      isAiGenerated,
      aiError,
      aiMessage,
      modelAnswer: aiAnswer
    });
  } catch (error) {
    console.error('[ExamSutra Model Answer] Error:', error);
    return res.status(500).json({ success: false, error: 'Failed to generate model answer.' });
  }
});

/**
 * Pattern-Aware Mock Paper Generator Endpoint
 */
app.post('/api/mock-paper', limitMock, async (req, res) => {
  try {
    const {
      university,
      subject,
      code,
      totalMarks,
      duration,
      units = [],
      questionsSample = [],
      syllabusSummary = '',
      difficulty = 'Standard University'
    } = req.body;

    const uniPattern = findUniversityPattern(university || '');
    const effectiveMarks = Number(totalMarks) || uniPattern?.totalMarks || 100;
    const effectiveDuration = duration || uniPattern?.duration || '3 Hours';

    let mockPaper = null;
    let isAiGenerated = false;
    let aiError = null;
    let aiMessage = null;

    if (questionsSample.length > 0) {
      const aiRes = await generateGeminiMockPaper({
        university: university || uniPattern?.name || 'University',
        subject: subject || 'Subject',
        code: code || 'EXAM',
        totalMarks: effectiveMarks,
        duration: effectiveDuration,
        units,
        questionsSample,
        syllabusSummary,
        universityPattern: uniPattern,
        difficulty
      });
      if (aiRes?.success && aiRes.mockPaper) {
        mockPaper = aiRes.mockPaper;
        isAiGenerated = true;
      } else {
        aiError = aiRes?.errorCode || 'MISSING_API_KEY';
        aiMessage = aiRes?.userMessage || null;
      }
    }

    if (!mockPaper) {
      // Build paper from actual extracted question pool using the university's real pattern structure
      const pool = questionsSample
        .map((q) => ({
          text: q.text || q.questionText,
          marks: typeof q.marks === 'number' ? q.marks : null,
          priority: q.priority || 'Tier 3',
          unitId: q.unitId
        }))
        .filter((q) => q.text);

      const filteredPool =
        units.length > 0 && pool.some((q) => units.includes(q.unitId))
          ? pool.filter((q) => units.includes(q.unitId))
          : pool;

      // Shuffle lightly so repeated clicks don't show the exact same sequence
      const ranked = [...filteredPool].sort((a, b) => {
        if (difficulty === 'High-Yield Repetition') {
          const p = (x) => (x.priority === 'Tier 1' ? 3 : x.priority === 'Tier 2' ? 2 : 1);
          return p(b) - p(a);
        }
        return (b.marks || 0) - (a.marks || 0);
      });

      const pickFromPool = (idx, fallbackText) =>
        ranked.length > 0 ? ranked[idx % ranked.length].text : fallbackText;

      const defaultTemplateForMarks = (marks) => {
        if (marks === 30) {
          return [
            { name: 'Q.1 / Unit 1 (Short & Analytical)', count: 3, marksEach: 5, totalMarks: 15 },
            { name: 'Q.2 / Unit 2 (Short & Analytical)', count: 3, marksEach: 5, totalMarks: 15 }
          ];
        }
        if (marks === 50) {
          return [
            { name: 'Section A (Short Compulsory Questions)', count: 5, marksEach: 2, totalMarks: 10 },
            { name: 'Section B (Medium Analytical Questions)', count: 4, marksEach: 5, totalMarks: 20 },
            { name: 'Section C (Long Descriptive / Problem Questions)', count: 2, marksEach: 10, totalMarks: 20 }
          ];
        }
        if (marks === 60) {
          return [
            { name: 'Q.1 (Compulsory Objective / Short)', count: 6, marksEach: 2, totalMarks: 12 },
            { name: 'Q.2 & Q.3 (Descriptive Questions)', count: 4, marksEach: 6, totalMarks: 24 },
            { name: 'Q.4 to Q.6 (Choice Blocks — Solve any 2)', count: 4, marksEach: 6, totalMarks: 24 }
          ];
        }
        if (marks === 70) {
          return [
            { name: 'Section A (Short Questions)', count: 5, marksEach: 2, totalMarks: 10 },
            { name: 'Section B (Medium Questions)', count: 3, marksEach: 10, totalMarks: 30 },
            { name: 'Section C (Long Questions)', count: 2, marksEach: 15, totalMarks: 30 }
          ];
        }
        if (marks === 80) {
          return [
            { name: 'Q.1 (Compulsory Short Questions)', count: 4, marksEach: 5, totalMarks: 20 },
            { name: 'Section B (Analytical Questions)', count: 3, marksEach: 10, totalMarks: 30 },
            { name: 'Section C (Long Descriptive / Numerical)', count: 2, marksEach: 15, totalMarks: 30 }
          ];
        }
        return [
          { name: 'Section A (Short Compulsory Questions)', count: 5, marksEach: 2, totalMarks: 10 },
          { name: 'Section B (Medium Analytical Questions)', count: 4, marksEach: 10, totalMarks: 40 },
          { name: 'Section C (Long Descriptive / Problem Questions)', count: 2, marksEach: 25, totalMarks: 50 }
        ];
      };

      const useUniSections =
        uniPattern?.sections?.length &&
        uniPattern.sections.reduce((s, x) => s + x.totalMarks, 0) === effectiveMarks;

      let cursor = 0;
      const sections = (
        useUniSections ? uniPattern.sections : defaultTemplateForMarks(effectiveMarks)
      ).map((sec) => {
        const qs = [];
        for (let i = 0; i < sec.count; i += 1) {
          qs.push(
            pickFromPool(
              cursor,
              `Explain core concepts and exam applications from ${subject || 'this syllabus'} (${sec.name}).`
            )
          );
          cursor += 1;
        }
        return {
          name: sec.name,
          marksPerQuestion: sec.marksEach,
          totalSectionMarks: sec.totalMarks,
          questions: qs
        };
      });

      const rawPatternSum = sections.reduce((s, sec) => s + sec.totalSectionMarks, 0);

      mockPaper = {
        title: `${subject || 'Subject'} — Practice Mock Paper`,
        code: code || uniPattern?.shortName || 'MOCK',
        university: uniPattern?.name || university || 'University Examination',
        duration: effectiveDuration,
        totalMarks: rawPatternSum,
        patternNote: uniPattern
          ? `Structured using the ${uniPattern.shortName} pattern (${uniPattern.internalBreakdown}). Questions are sampled from your extracted PYQ pool—configure GEMINI_API_KEY to generate brand-new original questions.`
          : 'Questions sampled from your extracted PYQ pool—configure GEMINI_API_KEY to generate brand-new original questions.',
        instructions: [
          uniPattern?.structureSummary || 'Attempt questions as indicated in each section.',
          `Passing note: ${uniPattern?.passingCriteria || 'Verify with your university exam circular.'}`,
          'Neat labeled diagrams and step-by-step working carry distinct weightage.',
          'Assume suitable data wherever necessary and state assumptions clearly.'
        ],
        sections
      };
    }

    return res.json({
      success: true,
      isAiGenerated,
      aiError,
      aiMessage,
      mockPaper
    });
  } catch (error) {
    console.error('[ExamSutra Mock Paper] Error:', error);
    return res.status(500).json({ success: false, error: 'Failed to generate mock paper.' });
  }
});

// Serve production frontend assets if built
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[ExamSutra] Server running smoothly at http://localhost:${PORT}`);
  console.log(`[ExamSutra] Universities Loaded: ${UNIVERSITY_PATTERNS.map((u) => u.shortName).join(', ')}`);
  console.log(`[ExamSutra] Gemini Developer API Status: ${isGeminiConfigured() ? 'CONFIGURED & READY' : 'OFFLINE (Blueprint Fallback Active)'}`);
});
