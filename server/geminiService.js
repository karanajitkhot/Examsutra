import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
const PLACEHOLDER_KEYS = new Set(['', 'your_gemini_api_key_here', 'YOUR_KEY_HERE']);

let genAI = null;
if (!PLACEHOLDER_KEYS.has(API_KEY)) {
  try {
    genAI = new GoogleGenAI({ apiKey: API_KEY });
  } catch (err) {
    console.warn('[ExamSutra Gemini] Failed to initialize GoogleGenAI client:', err.message);
  }
}

export function isGeminiConfigured() {
  return Boolean(genAI && !PLACEHOLDER_KEYS.has(API_KEY));
}

/**
 * Classify raw SDK/network errors into clear user-facing error codes & messages.
 */
export function classifyGeminiError(err) {
  const msg = String(err?.message || err || 'Unknown AI error');
  const lower = msg.toLowerCase();

  if (msg === 'GEMINI_API_KEY_NOT_CONFIGURED') {
    return {
      errorCode: 'MISSING_API_KEY',
      userMessage: 'GEMINI_API_KEY is not configured in backend .env. Add your key and restart the server to enable live Gemini AI features.'
    };
  }
  if (msg === 'GEMINI_REQUEST_TIMEOUT' || lower.includes('timeout') || lower.includes('aborted')) {
    return {
      errorCode: 'TIMEOUT',
      userMessage: 'The AI request timed out. Please try again in a moment.'
    };
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('rate limit') || lower.includes('resource_exhausted')) {
    return {
      errorCode: 'QUOTA_EXHAUSTED',
      userMessage: 'Gemini API quota or rate limit reached (429). Please wait a moment and try again.'
    };
  }
  if (lower.includes('401') || lower.includes('403') || lower.includes('api_key_invalid') || lower.includes('invalid api key')) {
    return {
      errorCode: 'INVALID_API_KEY',
      userMessage: 'The configured GEMINI_API_KEY was rejected. Verify it in backend .env and restart the server.'
    };
  }
  if (lower.includes('fetch failed') || lower.includes('enotfound') || lower.includes('econnreset') || lower.includes('network')) {
    return {
      errorCode: 'NETWORK_ERROR',
      userMessage: 'Network error while reaching Gemini API. Check your internet connection and retry.'
    };
  }
  if (err instanceof SyntaxError || lower.includes('json') || msg === 'INVALID_AI_RESPONSE') {
    return {
      errorCode: 'INVALID_AI_RESPONSE',
      userMessage: 'Gemini returned an unexpected format that failed validation. Please try again.'
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand') || lower.includes('overloaded')) {
    return {
      errorCode: 'SERVICE_UNAVAILABLE',
      userMessage: 'Gemini AI is temporarily busy (503). Please wait a few seconds and retry.'
    };
  }
  if (lower.includes('404') || lower.includes('not_found') || lower.includes('no longer available')) {
    return {
      errorCode: 'MODEL_NOT_FOUND',
      userMessage: `Configured Gemini model "${GEMINI_MODEL}" is unavailable. Set GEMINI_MODEL in backend .env to a supported model (e.g. gemini-3.5-flash-lite).`
    };
  }
  return {
    errorCode: 'AI_ERROR',
    userMessage: `AI processing failed: ${msg.slice(0, 140)}`
  };
}

/**
 * Safely extract and parse JSON from a Gemini text response (handles fenced blocks).
 */
export function parseStrictJson(rawText = '') {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('INVALID_AI_RESPONSE');

  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(unfenced);
  } catch {
    // Attempt extracting the outermost JSON object or array
    const objStart = unfenced.indexOf('{');
    const objEnd = unfenced.lastIndexOf('}');
    const arrStart = unfenced.indexOf('[');
    const arrEnd = unfenced.lastIndexOf(']');

    const useArr = arrStart !== -1 && (objStart === -1 || arrStart < objStart) && arrEnd > arrStart;
    if (useArr) {
      return JSON.parse(unfenced.slice(arrStart, arrEnd + 1));
    }
    if (objStart !== -1 && objEnd > objStart) {
      return JSON.parse(unfenced.slice(objStart, objEnd + 1));
    }
    throw new Error('INVALID_AI_RESPONSE');
  }
}

/**
 * Validate a model answer payload before sending it to the browser.
 */
export function validateModelAnswer(obj) {
  if (!obj || typeof obj !== 'object') return null;
  const shortAnswer = typeof obj.shortAnswer === 'string' ? obj.shortAnswer.trim() : '';
  const mediumAnswer = typeof obj.mediumAnswer === 'string' ? obj.mediumAnswer.trim() : '';
  const detailedAnswer = typeof obj.detailedAnswer === 'string' ? obj.detailedAnswer.trim() : '';
  if (!shortAnswer && !mediumAnswer && !detailedAnswer) return null;

  return {
    shortAnswer: shortAnswer || mediumAnswer,
    mediumAnswer: mediumAnswer || detailedAnswer || shortAnswer,
    detailedAnswer: detailedAnswer || mediumAnswer || shortAnswer,
    customAnswer: typeof obj.customAnswer === 'string' ? obj.customAnswer.trim() : '',
    keywords: Array.isArray(obj.keywords)
      ? obj.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 12)
      : [],
    examinerChecklist: Array.isArray(obj.examinerChecklist)
      ? obj.examinerChecklist.map((c) => String(c).trim()).filter(Boolean).slice(0, 8)
      : [],
    diagramSuggestion:
      typeof obj.diagramSuggestion === 'string' ? obj.diagramSuggestion.trim() : ''
  };
}

/**
 * Validate a generated mock paper payload before sending it to the browser.
 */
export function validateMockPaper(obj, fallback = {}) {
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.sections) || obj.sections.length === 0) {
    return null;
  }

  const sections = obj.sections
    .map((sec) => {
      if (!sec || !Array.isArray(sec.questions)) return null;
      const cleanQs = sec.questions.map((q) => String(q || '').trim()).filter(Boolean);
      if (cleanQs.length === 0) return null;
      return {
        name: String(sec.name || 'Section').trim(),
        marksPerQuestion: Number(sec.marksPerQuestion) > 0 ? Number(sec.marksPerQuestion) : 0,
        totalSectionMarks: Number(sec.totalSectionMarks) > 0 ? Number(sec.totalSectionMarks) : 0,
        questions: cleanQs
      };
    })
    .filter(Boolean);

  if (sections.length === 0) return null;

  return {
    title: String(obj.title || fallback.title || 'Practice Examination Paper').trim(),
    code: String(obj.code || fallback.code || 'EXAM').trim(),
    university: String(obj.university || fallback.university || 'University Examination').trim(),
    duration: String(obj.duration || fallback.duration || '3 Hours').trim(),
    totalMarks: Number(obj.totalMarks) > 0 ? Number(obj.totalMarks) : Number(fallback.totalMarks) || 100,
    instructions: Array.isArray(obj.instructions)
      ? obj.instructions.map((i) => String(i).trim()).filter(Boolean)
      : fallback.instructions || [],
    sections
  };
}

/**
 * Call Gemini 2.5 Flash with timeout and strict JSON mode when requested.
 */
async function callGemini(prompt, systemInstruction = '', inlineFiles = [], expectJson = true) {
  if (!isGeminiConfigured()) {
    throw new Error('GEMINI_API_KEY_NOT_CONFIGURED');
  }

  const contents = [];
  if (Array.isArray(inlineFiles) && inlineFiles.length > 0) {
    inlineFiles.forEach((file) => {
      contents.push({
        inlineData: {
          mimeType: file.mimeType || 'application/pdf',
          data: file.base64
        }
      });
    });
  }
  contents.push({ text: prompt });

  const requestConfig = {
    model: GEMINI_MODEL,
    contents,
    config: {
      ...(systemInstruction
        ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
        : {}),
      ...(expectJson ? { responseMimeType: 'application/json' } : {})
    }
  };

  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('GEMINI_REQUEST_TIMEOUT')), 28000);
  });

  try {
    const response = await Promise.race([
      genAI.models.generateContent(requestConfig),
      timeoutPromise
    ]);
    return response?.text ? response.text.trim() : '';
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Multimodal OCR on a scanned PDF buffer using Gemini Flash.
 */
export async function performGeminiOcr(pdfBuffer, filename) {
  if (!isGeminiConfigured()) {
    const errInfo = classifyGeminiError(new Error('GEMINI_API_KEY_NOT_CONFIGURED'));
    return { success: false, reason: errInfo.errorCode, message: errInfo.userMessage };
  }

  try {
    const base64Data = pdfBuffer.toString('base64');
    const prompt = `Extract every examination question verbatim from this university question paper PDF.
For each question return:
- questionNumber (e.g. "Q1", "Q2(a)", "Q4(b)(i)")
- questionText (verbatim question text without marks or CO/BL tags)
- marks (integer if explicitly printed, otherwise null — do NOT guess)
- unit (explicit unit/module heading if printed, otherwise null)
- topic (concise 2–5 word topic label)
Return strictly a JSON array of objects.`;

    const raw = await callGemini(
      prompt,
      'You are an accurate academic OCR parser. Never invent missing marks, years, or question text.',
      [{ mimeType: 'application/pdf', base64: base64Data }],
      true
    );

    const parsed = parseStrictJson(raw);
    if (!Array.isArray(parsed)) throw new Error('INVALID_AI_RESPONSE');

    const questions = parsed
      .filter((q) => q && typeof q.questionText === 'string' && q.questionText.trim().length >= 8)
      .map((q, idx) => ({
        questionNumber: String(q.questionNumber || `Q${idx + 1}`).trim(),
        questionText: q.questionText.trim(),
        marks: typeof q.marks === 'number' && q.marks > 0 && q.marks <= 100 ? q.marks : null,
        unit: q.unit ? String(q.unit).trim() : null,
        topic: q.topic ? String(q.topic).trim() : 'General Topic',
        sourceFile: filename,
        sourcePage: 1,
        extractionConfidence: 0.90
      }));

    return { success: true, questions };
  } catch (err) {
    const info = classifyGeminiError(err);
    console.error('[ExamSutra Gemini OCR]:', info.errorCode, err.message);
    return { success: false, reason: info.errorCode, message: info.userMessage };
  }
}

/**
 * Economical batched topic & unit classification (1 call for up to 40 questions).
 */
export async function classifyQuestionsBatch(questions = [], syllabusSummary = '', subject = '') {
  if (!isGeminiConfigured() || !Array.isArray(questions) || questions.length === 0) {
    return { success: false, errorCode: 'MISSING_API_KEY', classifications: [] };
  }

  const batch = questions.slice(0, 40);
  try {
    const prompt = `Subject: ${subject || 'University Subject'}
${syllabusSummary ? `Official Syllabus Units:\n${syllabusSummary}\n` : ''}
Classify each numbered question below into a concise topic label (2–5 words)${syllabusSummary ? ' and the best matching syllabus unit label' : ''}.
Do NOT invent syllabus units if none are provided.

Questions:
${batch.map((q, i) => `${i}: ${q.questionText.slice(0, 220)}`).join('\n')}

Return strictly a valid JSON array of objects with exact keys "index" (number), "topic" (string), and "unit" (string or null). Example:
[{"index": 0, "topic": "Deadlock Avoidance", "unit": "Unit III: Synchronization & Deadlocks"}]`;

    const raw = await callGemini(
      prompt,
      'You are an academic curriculum classifier. Return strictly valid JSON.',
      [],
      true
    );

    const parsed = parseStrictJson(raw);
    if (!Array.isArray(parsed)) throw new Error('INVALID_AI_RESPONSE');

    return {
      success: true,
      classifications: parsed.filter(
        (item) =>
          item &&
          typeof item.index === 'number' &&
          item.index >= 0 &&
          item.index < batch.length &&
          typeof item.topic === 'string'
      )
    };
  } catch (err) {
    const info = classifyGeminiError(err);
    console.warn('[ExamSutra Gemini Batch Classify]:', info.errorCode, err.message);
    return { success: false, errorCode: info.errorCode, userMessage: info.userMessage, classifications: [] };
  }
}

/**
 * Generate a grounded, tiered model answer (2M, 5-8M, 10-15M, plus optional custom target).
 */
export async function generateGeminiModelAnswer({
  questionText,
  marks,
  unit,
  topic,
  university,
  subject,
  syllabusSummary = '',
  customLength = ''
}) {
  if (!isGeminiConfigured()) {
    const info = classifyGeminiError(new Error('GEMINI_API_KEY_NOT_CONFIGURED'));
    return { success: false, ...info, modelAnswer: null };
  }

  try {
    const customInstruction = customLength
      ? `\nAlso include "customAnswer" tailored specifically to this student-requested length/target: "${customLength}".`
      : '';

    const prompt = `University: ${university || 'University'}
Subject: ${subject || 'Curriculum Subject'}
${syllabusSummary ? `Syllabus Context (stay strictly grounded):\n${syllabusSummary}\n` : ''}
Question: "${questionText}"
Observed Marks: ${marks ?? 'Unspecified'}
Unit / Topic: ${unit || 'General'} / ${topic || 'Core Concept'}

Write an exam-oriented, accurate university model answer. Do NOT invent official university marking schemes.
Return strictly a valid JSON object with:
{
  "shortAnswer": "Concise 2-mark answer (definition + 2 key points/formula).",
  "mediumAnswer": "Structured 5-8 mark answer (headings, bullet points, brief example, ASCII table if helpful).",
  "detailedAnswer": "Detailed 10-15 mark answer (intro, core theory, step-by-step flow/derivation, comparison table if relevant, applications, tradeoffs).",
  "customAnswer": "${customLength ? 'Tailored answer matching requested length.' : ''}",
  "keywords": ["5 to 8 important technical keywords"],
  "examinerChecklist": ["3 to 5 clear key points expected in a complete answer"],
  "diagramSuggestion": "Clear description of diagram/flowchart to draw in the exam booklet."
}${customInstruction}`;

    const raw = await callGemini(
      prompt,
      'You are an experienced university professor writing exam-oriented study explanations. Return strictly valid JSON.',
      [],
      true
    );

    const parsed = parseStrictJson(raw);
    const validated = validateModelAnswer(parsed);
    if (!validated) throw new Error('INVALID_AI_RESPONSE');

    return { success: true, modelAnswer: validated };
  } catch (err) {
    const info = classifyGeminiError(err);
    console.warn('[ExamSutra Gemini Answer]:', info.errorCode, err.message);
    return { success: false, ...info, modelAnswer: null };
  }
}

/**
 * Generate a new, original mock examination paper calibrated to the selected university pattern.
 */
export async function generateGeminiMockPaper({
  university,
  subject,
  code,
  totalMarks,
  duration,
  units,
  questionsSample,
  syllabusSummary = '',
  universityPattern = null,
  difficulty = 'Standard University'
}) {
  if (!isGeminiConfigured()) {
    const info = classifyGeminiError(new Error('GEMINI_API_KEY_NOT_CONFIGURED'));
    return { success: false, ...info, mockPaper: null };
  }

  try {
    const sectionGuide = universityPattern?.sections?.length
      ? universityPattern.sections
          .map((s) => `- ${s.name}: ${s.count} question(s), ${s.marksEach} marks each (total ${s.totalMarks} marks)`)
          .join('\n')
      : `- Section A: 5 short questions x 2M = 10M\n- Section B: 4 medium questions x 10M = 40M\n- Section C: 2 long questions x 25M = 50M`;

    const prompt = `Create a NEW, ORIGINAL practice mock examination paper (do NOT copy uploaded questions verbatim).
University: ${university}
Subject: ${subject} (${code || 'EXAM'})
Total Marks: ${totalMarks}
Duration: ${duration}
Difficulty Focus: ${difficulty}
Units/Topics to Cover: ${units?.join(', ') || 'All analyzed units'}
${syllabusSummary ? `Syllabus Context:\n${syllabusSummary}\n` : ''}
Required University Paper Pattern:
${sectionGuide}
${universityPattern?.structureSummary ? `Structure Notes: ${universityPattern.structureSummary}\n` : ''}
Historical Question Archetypes (for style & difficulty reference only — write fresh questions):
${questionsSample.slice(0, 14).map((q) => `- [${q.marks ?? 'N/A'}M] ${q.text || q.questionText}`).join('\n')}

Return strictly a valid JSON object matching:
{
  "title": "${subject} — Practice Mock Examination Paper",
  "code": "${code || 'MOCK'}",
  "university": "${university}",
  "duration": "${duration}",
  "totalMarks": ${totalMarks},
  "instructions": ["...", "..."],
  "sections": [
    { "name": "...", "marksPerQuestion": 2, "totalSectionMarks": 12, "questions": ["...", "..."] }
  ]
}`;

    const raw = await callGemini(
      prompt,
      'You are a university examination paper setter. Create original, syllabus-aligned practice questions matching the exact marks structure requested. Return strictly valid JSON.',
      [],
      true
    );

    const parsed = parseStrictJson(raw);
    const validated = validateMockPaper(parsed, {
      title: `${subject} — Practice Mock Examination Paper`,
      code: code || 'MOCK',
      university,
      duration,
      totalMarks
    });
    if (!validated) throw new Error('INVALID_AI_RESPONSE');

    return { success: true, mockPaper: validated };
  } catch (err) {
    const info = classifyGeminiError(err);
    console.warn('[ExamSutra Gemini Mock]:', info.errorCode, err.message);
    return { success: false, ...info, mockPaper: null };
  }
}
