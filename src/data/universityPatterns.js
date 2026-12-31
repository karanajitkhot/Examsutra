/**
 * ExamSutra University Exam Pattern Registry
 * Single source of truth used by both Frontend (Upload/Dashboard/Mock UI)
 * and Backend (PDF extraction hints & pattern-aware Mock Paper generator).
 *
 * All pattern details reflect publicly documented university examination
 * circulars and guidelines. Always advise students to verify with their
 * latest subject circular or question paper cover page.
 */

export const UNIVERSITY_PATTERNS = [
  {
    id: 'dbatu',
    shortName: 'DBATU',
    name: 'Dr. Babasaheb Ambedkar Technological University (DBATU), Lonere',
    region: 'Maharashtra',
    aliases: ['dbatu', 'lonere', 'babasaheb ambedkar technological'],
    defaultExamPattern: 'ESE 60 Marks (3 Hours) · Q1 Compulsory + Any 4 of Q2–Q6',
    totalMarks: 60,
    internalBreakdown: 'ESE 60M + MSE 20M + CA (CA1/CA2) 20M = 100M',
    duration: '3 Hours',
    passingCriteria: 'Min 20/60 in ESE and 40/100 combined (verify latest circular)',
    structureSummary: '6 questions (Q1–Q6), 12 marks each. Q1 is compulsory objective/short questions covering the entire syllabus. Attempt any 4 from Q2–Q6 (Q2–Q3: A+B 6M each; Q4–Q6: attempt any 2 of 3, 6M each).',
    sections: [
      { name: 'Q.1 (Compulsory — Objective / Short Answer across all units)', count: 6, marksEach: 2, totalMarks: 12, compulsory: true },
      { name: 'Q.2 & Q.3 (Descriptive / Analytical — Attempt A & B, 12M each)', count: 4, marksEach: 6, totalMarks: 24, compulsory: false },
      { name: 'Q.4 to Q.6 (Choice Blocks — Solve any 2 questions, 12M each)', count: 4, marksEach: 6, totalMarks: 24, compulsory: false }
    ],
    parsingHints: {
      detectKeywords: ['dbatu', 'lonere', 'end semester examination', 'co1', 'bl2', 'solve any two', 'attempt any two'],
      expectsCoBl: true,
      hasCompulsoryQ1: true,
      expectedMarksPerBlock: 12,
      typicalSubQuestionStyle: 'A/B/C',
      ignoreNoisePatterns: [/^\s*CO\s*\d+\s*$/i, /^\s*BL\s*\d+\s*$/i, /^\s*L\s*[1-6]\s*$/i, /seat\s*no\.?/i, /prn\s*no\.?/i, /dr\.?\s*babasaheb\s*ambedkar/i]
    },
    studyTips: [
      'Prepare all 5–6 units briefly for Q.1 (12M compulsory MCQs/short bits).',
      'Watch [CO, BL] tags—DBATU repeats high-weightage Apply/Analyze (BL3/BL4) numericals inside Q4–Q6.',
      'Since you pick 4 out of Q2–Q6, mastering 4 high-yield modules thoroughly covers the full subjective score.'
    ],
    sourceNote: 'Based on publicly documented DBATU B.Tech ESE 60-mark pattern.',
    officialDomain: 'dbatu.ac.in',
    sessionKeywords: 'Winter Summer ESE',
    portalTip: 'Use the in-app DBATU Paper Finder below (1,395+ archived PDFs by branch & semester) or check the official DBATU Question Bank.',
    portals: [
      { label: 'DBATU Official Question Bank', url: 'https://dbatu.ac.in/question-bank/', note: 'Official DBATU question bank & papers' },
      { label: 'DBATU Public GitHub Archive', url: 'https://github.com/spaciousejar/dbatu-question-papers', note: '1,395+ branch/semester PDFs & syllabi' },
      { label: 'DBATU Official Website', url: 'https://dbatu.ac.in/', note: 'Circulars, syllabus & exams' }
    ]
  },
  {
    id: 'sppu-2019',
    shortName: 'SPPU (2019)',
    name: 'Savitribai Phule Pune University (SPPU) — 2019 Pattern',
    region: 'Maharashtra',
    aliases: ['sppu', 'pune university', 'savitribai phule pune', 'unipune'],
    defaultExamPattern: 'End-Sem 70 Marks (2.5 Hours) · OR Pairs (Q1–Q8)',
    totalMarks: 70,
    internalBreakdown: 'In-Sem 30M (Units 1–2, 1 Hr) + End-Sem 70M (Units 3–6, 2.5 Hrs) = 100M',
    duration: '2.5 Hours',
    passingCriteria: 'Min 28/70 in End-Sem and 40/100 combined (verify latest circular)',
    structureSummary: 'End-Sem covers Units 3, 4, 5 & 6 with strict OR pairs: Q1 OR Q2 (Unit 3, ~17–18M), Q3 OR Q4 (Unit 4, ~17–18M), Q5 OR Q6 (Unit 5, ~17–18M), Q7 OR Q8 (Unit 6, ~17–18M). In-Sem (30M, 1 Hr) covers Units 1 & 2 (Q1 OR Q2, Q3 OR Q4).',
    sections: [
      { name: 'Unit 3 — Q.1 OR Q.2', count: 2, marksEach: 9, totalMarks: 18, compulsory: true },
      { name: 'Unit 4 — Q.3 OR Q.4', count: 2, marksEach: 8.5, totalMarks: 17, compulsory: true },
      { name: 'Unit 5 — Q.5 OR Q.6', count: 2, marksEach: 9, totalMarks: 18, compulsory: true },
      { name: 'Unit 6 — Q.7 OR Q.8', count: 2, marksEach: 8.5, totalMarks: 17, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['savitribai phule pune', 'sppu', 'in-sem', 'end-sem', '2019 pattern', '2019 credit'],
      expectsCoBl: false,
      hasOrPairs: true,
      expectedMarksPerBlock: 17.5,
      typicalSubQuestionStyle: 'a/b/c',
      ignoreNoisePatterns: [/total\s*no\.?\s*of\s*questions/i, /p\.?\s*t\.?\s*o\.?/i, /seat\s*no\.?/i, /pa-\d+/i, /\[?\d{4}\]?-\d+/]
    },
    studyTips: [
      'Every unit appears as a guaranteed OR pair (17–18M each), so compare past Q1 vs Q2 wording per unit.',
      'SPPU often splits a 17–18M block into sub-questions a), b), c) of 5–6 marks each.',
      'For In-Sem papers, upload separate In-Sem PDFs so Units 1–2 aren’t mixed with End-Sem Units 3–6.'
    ],
    sourceNote: 'Based on publicly documented SPPU 2019 Credit Pattern (30/70).',
    officialDomain: 'unipune.ac.in',
    sessionKeywords: 'Endsem Insem May Nov',
    portalTip: 'Search separately for In-Sem (Units 1–2) and End-Sem (Units 3–6) papers for cleaner analysis.',
    portals: [
      { label: 'SPPU Exam Archive Portal', url: 'https://exam.unipune.ac.in/', note: 'Official SPPU previous question papers' },
      { label: 'SPPU Circulars & Archive', url: 'https://collegecirculars.unipune.ac.in/', note: 'Official exam circulars & links' },
      { label: 'SPPU GitHub Archive (Sppuqp)', url: 'https://github.com/pinakdhabu/Sppuqp', note: 'F.E. 2019 & 2024 pattern PDFs' }
    ]
  },
  {
    id: 'sppu-2024',
    shortName: 'SPPU (NEP 2024)',
    name: 'Savitribai Phule Pune University (SPPU) — 2024 NEP Pattern',
    region: 'Maharashtra',
    aliases: ['sppu 2024', 'sppu nep', '2024 pattern'],
    defaultExamPattern: 'End-Sem 70 Marks (2.5 Hours) · 5 Units × 14M',
    totalMarks: 70,
    internalBreakdown: 'CCE (Internal) 30M + End-Sem 70M = 100M',
    duration: '2.5 Hours',
    passingCriteria: 'Min 12/30 in CCE & 28/70 in End-Sem (verify latest SPPU circular)',
    structureSummary: 'End-Sem covers all 5 units equally (5 × 14M = 70M) with internal OR options and Bloom’s Taxonomy cognitive-level alignment. CCE (30M) replaces the older single In-Sem test.',
    sections: [
      { name: 'Unit 1 (Internal OR Choice)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit 2 (Internal OR Choice)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit 3 (Internal OR Choice)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit 4 (Internal OR Choice)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit 5 (Internal OR Choice)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['nep 2024', '2024 pattern', 'cce', 'savitribai phule pune'],
      expectsCoBl: true,
      hasOrPairs: true,
      expectedMarksPerBlock: 14,
      typicalSubQuestionStyle: 'a/b/c',
      ignoreNoisePatterns: [/total\s*no\.?\s*of\s*questions/i, /p\.?\s*t\.?\s*o\.?/i, /seat\s*no\.?/i]
    },
    studyTips: [
      'Unlike the 2019 pattern, ALL 5 units are tested in the End-Sem (14 marks each).',
      'Watch Bloom’s level words (Define vs Apply vs Analyze) to gauge answer depth.'
    ],
    sourceNote: 'Based on publicly documented SPPU 2024 NEP CCE/End-Sem guidelines.',
    officialDomain: 'unipune.ac.in',
    sessionKeywords: 'NEP 2024 Endsem',
    portalTip: 'Include "2024 pattern" when searching so older 2019-pattern papers don’t mix with your 5-unit NEP syllabus.',
    portals: [
      { label: 'SPPU Exam Archive Portal', url: 'https://exam.unipune.ac.in/', note: 'Official SPPU previous question papers' },
      { label: 'SPPU GitHub Archive (Sppuqp)', url: 'https://github.com/pinakdhabu/Sppuqp', note: 'Includes 2024 NEP pattern PDFs' },
      { label: 'SPPU Circulars & Archive', url: 'https://collegecirculars.unipune.ac.in/', note: 'Official NEP circulars & syllabi' }
    ]
  },
  {
    id: 'shivaji',
    shortName: 'Shivaji Univ. (SUK)',
    name: 'Shivaji University, Kolhapur (SUK)',
    region: 'Maharashtra',
    aliases: ['shivaji university', 'suk', 'kolhapur', 'shivaji'],
    defaultExamPattern: 'ESE 70 Marks (3 Hours) · Q1 MCQ/Short + Unit Questions',
    totalMarks: 70,
    internalBreakdown: 'Commonly ESE 70M + CIE 30M (also 80M+20M or 100M in select courses)',
    duration: '3 Hours',
    passingCriteria: 'Verify course-specific BoS passing head (typically 40% ESE/combined)',
    structureSummary: 'Supports three SUK formats: (1) 70M ESE — Q1 MCQs/objectives (10–14M) + Q2–Q5/Q6 across units with internal OR; (2) 80M — Section I & II with 6 main questions; (3) 100M — Section I & II descriptive layout.',
    sections: [
      { name: 'Q.1 (MCQs / Objective / Short Answer — Whole Syllabus)', count: 7, marksEach: 2, totalMarks: 14, compulsory: true },
      { name: 'Section I — Q.2 & Q.3 (Units 1–3, with internal OR)', count: 2, marksEach: 14, totalMarks: 28, compulsory: true },
      { name: 'Section II — Q.4 & Q.5 (Units 4–6, with internal OR)', count: 2, marksEach: 14, totalMarks: 28, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['shivaji university', 'kolhapur', 'section i', 'section ii', 'mar/apr', 'oct/nov'],
      expectsCoBl: false,
      hasCompulsoryQ1: true,
      hasSections: true,
      expectedMarksPerBlock: 14,
      typicalSubQuestionStyle: 'a/b/c',
      ignoreNoisePatterns: [/mar\/apr|oct\/nov/i, /seat\s*no\.?/i, /code\s*no\.?/i, /slr-/i, /p\.?\s*t\.?\s*o\.?/i, /total\s*no\.?\s*of\s*pages/i]
    },
    studyTips: [
      'Check whether your subject uses the 70M, 80M, or 100M BoS scheme—you can switch Total Marks in Mock Generator.',
      'Q.1 objectives/MCQs test breadth across the entire syllabus; repeated conceptual definitions often show up here.',
      'Section I & II usually map cleanly to the first half and second half of your syllabus.'
    ],
    sourceNote: 'Based on publicly documented Shivaji University (SUK) CBCS/NEP B.Tech exam schemes.',
    officialDomain: 'unishivaji.ac.in',
    sessionKeywords: 'Mar Apr Oct Nov',
    portalTip: 'Check your student portal for subject-code PDFs; include your subject code if papers are hard to find.',
    portals: [
      { label: 'SUK Official Website', url: 'https://www.unishivaji.ac.in/', note: 'Exam section & syllabi' },
      { label: 'SUK Digital University', url: 'https://suk.digitaluniversity.ac/', note: 'Student exam portal' }
    ]
  },
  {
    id: 'mumbai',
    shortName: 'Mumbai Univ. (MU)',
    name: 'University of Mumbai (MU)',
    region: 'Maharashtra',
    aliases: ['mumbai university', 'university of mumbai', 'mu', 'rev-2019', 'c-scheme'],
    defaultExamPattern: 'ESE 80 Marks (3 Hours) · Q1 Compulsory (20M) + Any 3 of Q2–Q6',
    totalMarks: 80,
    internalBreakdown: 'ESE 80M + Internal Assessment (IA) 20M = 100M',
    duration: '3 Hours',
    passingCriteria: 'Verify Rev-2019 C-Scheme / NEP head of passing (typically 32/80 ESE)',
    structureSummary: '6 questions of 20 marks each. Attempt 4 questions total: Q1 is compulsory (20M, typically 4 × 5M short notes across all modules with no internal choice). Attempt any 3 from Q2–Q6 (20M each, split like 10+10 or 8+12).',
    sections: [
      { name: 'Q.1 (Compulsory — 4 Short Questions across all modules)', count: 4, marksEach: 5, totalMarks: 20, compulsory: true },
      { name: 'Q.2 to Q.6 (Attempt any 3 full questions — 20M each)', count: 3, marksEach: 20, totalMarks: 60, compulsory: false }
    ],
    parsingHints: {
      detectKeywords: ['university of mumbai', 'paper / subject code', 'q.1 is compulsory', 'attempt any three', 'c-scheme', 'rev-2019'],
      expectsCoBl: false,
      hasCompulsoryQ1: true,
      expectedMarksPerBlock: 20,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/paper\s*\/\s*subject\s*code/i, /qp\s*code/i, /n\.?\s*b\.?\s*:?/i, /page\s*\d+/i]
    },
    studyTips: [
      'Q.1 (20M) is non-optional and spans all 6 modules—focus on recurring 5-mark definitions & differences.',
      'Because you choose any 3 out of Q2–Q6, strong mastery of 4 high-weightage modules dramatically raises scoring certainty.'
    ],
    sourceNote: 'Based on publicly documented Mumbai University Rev-2019 C-Scheme 80-mark pattern.',
    officialDomain: 'mu.ac.in',
    sessionKeywords: 'May Nov Dec C-Scheme',
    portalTip: 'Add "Rev 2019" or "C-Scheme" to narrow results to the current 80-mark question paper format.',
    portals: [
      { label: 'MUQuestionPapers Archive', url: 'https://www.muquestionpapers.in/', note: 'Branch & semester-wise MU papers' },
      { label: 'Mumbai University Official', url: 'https://mu.ac.in/', note: 'Syllabus & examination portal' }
    ]
  },
  {
    id: 'rtmnu',
    shortName: 'RTMNU (Nagpur)',
    name: 'Rashtrasant Tukadoji Maharaj Nagpur University (RTMNU)',
    region: 'Maharashtra',
    aliases: ['rtmnu', 'nagpur university', 'rashtrasant tukadoji'],
    defaultExamPattern: 'External 70 Marks (3 Hours) · Unit Either/Or Pairs',
    totalMarks: 70,
    internalBreakdown: 'External 70M + Internal 30M = 100M (select courses 35M + 15M)',
    duration: '3 Hours',
    passingCriteria: 'Verify latest RTMNU CBCS/NEP circular',
    structureSummary: 'Typically 10 questions arranged in 5 either/or pairs (Q1 OR Q2, Q3 OR Q4 ... Q9 OR Q10), where students solve 1 question per unit pair.',
    sections: [
      { name: 'Unit I (Q.1 OR Q.2)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit II (Q.3 OR Q.4)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit III (Q.5 OR Q.6)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit IV (Q.7 OR Q.8)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true },
      { name: 'Unit V (Q.9 OR Q.10)', count: 2, marksEach: 7, totalMarks: 14, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['rtmnu', 'nagpur university', 'rashtrasant tukadoji', 'winter', 'summer'],
      expectsCoBl: false,
      hasOrPairs: true,
      expectedMarksPerBlock: 14,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/nrt|knt|bnt|tnt/i, /p\.?\s*t\.?\s*o\.?/i, /seat\s*no\.?/i]
    },
    studyTips: [
      'Map repeating topics inside each unit pair—each unit guarantees one full question.',
      'Track whether numericals and theory alternate between the first question and its OR alternative.'
    ],
    sourceNote: 'Based on publicly documented RTMNU CBCS/NEP engineering examination pattern.',
    officialDomain: 'nagpuruniversity.ac.in',
    sessionKeywords: 'Summer Winter CBCS',
    portalTip: 'RTMNU does not host a full public archive on its main site—use the PDF web search or check your college library.',
    portals: [
      { label: 'RTMNU Official Website', url: 'https://www.nagpuruniversity.ac.in/', note: 'Academics, syllabus & exam schemes' }
    ]
  },
  {
    id: 'bamu',
    shortName: 'Dr. BAMU',
    name: 'Dr. Babasaheb Ambedkar Marathwada University (Dr. BAMU)',
    region: 'Maharashtra',
    aliases: ['bamu', 'dr. bamu', 'marathwada university', 'aurangabad', 'chhatrapati sambhajinagar'],
    defaultExamPattern: 'Theory 80 Marks (3 Hours) · Section A & B (Q1 & Q6 Compulsory)',
    totalMarks: 80,
    internalBreakdown: 'University Theory 80M + Internal/Class Tests 20M = 100M',
    duration: '3 Hours',
    passingCriteria: 'Verify latest Dr. BAMU ordinance/circular',
    structureSummary: 'Divided into Section A & Section B (10 questions total, 5 per section). Q1 (Sec A) and Q6 (Sec B) are compulsory (10M each). Attempt any 2 of remaining 4 questions in each section (15M each).',
    sections: [
      { name: 'Section A — Q.1 (Compulsory Short/Objective)', count: 5, marksEach: 2, totalMarks: 10, compulsory: true },
      { name: 'Section A — Attempt any 2 from Q.2–Q.5', count: 2, marksEach: 15, totalMarks: 30, compulsory: false },
      { name: 'Section B — Q.6 (Compulsory Short/Objective)', count: 5, marksEach: 2, totalMarks: 10, compulsory: true },
      { name: 'Section B — Attempt any 2 from Q.7–Q.10', count: 2, marksEach: 15, totalMarks: 30, compulsory: false }
    ],
    parsingHints: {
      detectKeywords: ['marathwada university', 'bamu', 'section a', 'section b', 'aurangabad'],
      expectsCoBl: false,
      hasSections: true,
      hasCompulsoryQ1: true,
      expectedMarksPerBlock: 15,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/seat\s*no\.?/i, /code\s*no\.?/i, /p\.?\s*t\.?\s*o\.?/i]
    },
    studyTips: [
      'Both Q.1 (Section A) and Q.6 (Section B) are compulsory 10-mark short sets—don’t skip short definitions.',
      'Long 15-mark questions carry heavy weightage; practice structured blueprints and labeled diagrams.'
    ],
    sourceNote: 'Based on publicly documented Dr. BAMU 80-mark Section A/B engineering pattern.',
    officialDomain: 'bamu.ac.in',
    sessionKeywords: 'Mar Apr Oct Nov',
    portalTip: 'Check the Digital University portal (Student menu) or Dr. BAMU Knowledge Resource Centre for archived papers.',
    portals: [
      { label: 'Dr. BAMU Official Site', url: 'https://www.bamu.ac.in/', note: 'KRC library & circulars' },
      { label: 'BAMU Digital University', url: 'https://bamua.digitaluniversity.ac/', note: 'Student exam portal' }
    ]
  },
  {
    id: 'sgbau',
    shortName: 'SGBAU (Amravati)',
    name: 'Sant Gadge Baba Amravati University (SGBAU)',
    region: 'Maharashtra',
    aliases: ['sgbau', 'amravati university', 'sant gadge baba'],
    defaultExamPattern: 'External 80 Marks (3 Hours) · Unit-Wise Either/Or',
    totalMarks: 80,
    internalBreakdown: 'External 75–80M + Internal Assessment (varies by scheme)',
    duration: '3 Hours',
    passingCriteria: 'Verify latest SGBAU CBCS/NEP scheme',
    structureSummary: 'Strict unit-wise system with direct either/or choice from the same unit (no sub-choice inside an already selected unit question). Balanced split between short conceptual and long analytical parts.',
    sections: [
      { name: 'Unit-wise Either/Or Blocks (Units I–V/VI)', count: 5, marksEach: 16, totalMarks: 80, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['sant gadge baba', 'sgbau', 'amravati', 'either', 'or'],
      expectsCoBl: false,
      hasOrPairs: true,
      expectedMarksPerBlock: 16,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/seat\s*no\.?/i, /code\s*no\.?/i, /p\.?\s*t\.?\s*o\.?/i]
    },
    studyTips: [
      'Because there are no internal sub-choices after picking a question, prepare complete unit pairs rather than isolated sub-topics.'
    ],
    sourceNote: 'Based on publicly documented SGBAU unit-wise either/or examination pattern.',
    officialDomain: 'sgbaukrc.ac.in',
    sessionKeywords: 'Summer Winter',
    portalTip: 'SGBAU’s Knowledge Resource Centre (KRC) hosts year-wise downloadable question paper folders directly.',
    portals: [
      { label: 'SGBAU KRC Question Papers', url: 'https://www.sgbaukrc.ac.in/index.php/question-papers', note: 'Direct year-wise PDF archive' },
      { label: 'SGBAU Official Website', url: 'https://sgbau.ac.in/', note: 'Main university site' }
    ]
  },
  // Major National Universities (kept for pan-India support)
  {
    id: 'vtu',
    shortName: 'VTU',
    name: 'Visvesvaraya Technological University (VTU)',
    region: 'Karnataka',
    aliases: ['vtu', 'visvesvaraya'],
    defaultExamPattern: 'SEE 100 Marks (3 Hours) · Module-Wise Choice',
    totalMarks: 100,
    internalBreakdown: 'SEE 100M scaled to 50M + CIE 50M = 100M',
    duration: '3 Hours',
    passingCriteria: 'Verify VTU scheme passing rule',
    structureSummary: '5 modules with 2 questions per module (either/or choice). Answer 1 full question from each module (20M each).',
    sections: [
      { name: 'Modules 1–5 (1 full question per module — OR choice)', count: 5, marksEach: 20, totalMarks: 100, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['visvesvaraya', 'vtu', 'module -'],
      expectsCoBl: true,
      hasOrPairs: true,
      expectedMarksPerBlock: 20,
      typicalSubQuestionStyle: 'a/b/c',
      ignoreNoisePatterns: [/usn/i, /cbcs/i]
    },
    studyTips: ['Each module guarantees 20 marks—prioritize repeated module pairs.'],
    sourceNote: 'General VTU CBCS/2021–2022 scheme pattern.',
    officialDomain: 'vtu.ac.in',
    sessionKeywords: 'CBCS 2021 2022 scheme',
    portalTip: 'Add your scheme code (e.g. 21CS51 or 22scheme) for exact module-wise papers.',
    portals: [
      { label: 'VTU Model Question Papers', url: 'https://vtu.ac.in/model-question-paper', note: 'Official model papers' },
      { label: 'VTU Official Website', url: 'https://vtu.ac.in/', note: 'Main university portal' }
    ]
  },
  {
    id: 'aktu',
    shortName: 'AKTU',
    name: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
    region: 'Uttar Pradesh',
    aliases: ['aktu', 'apj abdul kalam'],
    defaultExamPattern: '70 / 100 Marks (3 Hours) · Sections A, B & C',
    totalMarks: 70,
    internalBreakdown: 'External 70M + Internal 30M = 100M (or 100M scheme)',
    duration: '3 Hours',
    passingCriteria: 'Verify latest AKTU circular',
    structureSummary: 'Section A (compulsory 2M short answers), Section B (attempt any 3 of 5 medium questions), Section C (1 from each unit pair).',
    sections: [
      { name: 'Section A (Short Compulsory — 7 × 2M)', count: 7, marksEach: 2, totalMarks: 14, compulsory: true },
      { name: 'Section B (Attempt any 3 of 5)', count: 3, marksEach: 7, totalMarks: 21, compulsory: false },
      { name: 'Section C (Unit-wise Choice — 5 × 7M)', count: 5, marksEach: 7, totalMarks: 35, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['aktu', 'abdul kalam technical', 'section a', 'section b', 'section c'],
      expectsCoBl: true,
      hasSections: true,
      expectedMarksPerBlock: 7,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/roll\s*no\.?/i, /printed\s*pages/i]
    },
    studyTips: ['Section A tests exact 2-mark definitions across every unit.'],
    sourceNote: 'General AKTU 3-section pattern.',
    officialDomain: 'aktu.ac.in',
    sessionKeywords: 'Odd Even Sem BTech',
    portalTip: 'Include your AKTU subject code (e.g. KCS-501 or BCS-401) for exact previous-year PDFs.',
    portals: [
      { label: 'AKTU Official Website', url: 'https://aktu.ac.in/', note: 'Circulars & examinations' }
    ]
  },
  {
    id: 'anna',
    shortName: 'Anna University',
    name: 'Anna University, Chennai',
    region: 'Tamil Nadu',
    aliases: ['anna university', 'chennai'],
    defaultExamPattern: '100 Marks (3 Hours) · Part A (2M) + Part B (13M) + Part C (15M)',
    totalMarks: 100,
    internalBreakdown: 'University Exam 100M scaled + Internal Assessment',
    duration: '3 Hours',
    passingCriteria: 'Verify Regulation 2021 / latest circular',
    structureSummary: 'Part A: 10 × 2M compulsory. Part B: 5 × 13M either/or across units. Part C: 1 × 15M application/case question.',
    sections: [
      { name: 'Part A (Compulsory — 10 × 2M)', count: 10, marksEach: 2, totalMarks: 20, compulsory: true },
      { name: 'Part B (Either/Or — 5 × 13M)', count: 5, marksEach: 13, totalMarks: 65, compulsory: true },
      { name: 'Part C (Case/Application — 1 × 15M)', count: 1, marksEach: 15, totalMarks: 15, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['anna university', 'part a', 'part b', 'part c', 'reg. no'],
      expectsCoBl: false,
      hasOrPairs: true,
      hasSections: true,
      expectedMarksPerBlock: 13,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/reg\.?\s*no\.?/i, /question\s*paper\s*code/i]
    },
    studyTips: ['Part A 2-mark questions are frequently recycled across sessions.'],
    sourceNote: 'General Anna University Reg-2021 pattern.',
    officialDomain: 'annauniv.edu',
    sessionKeywords: 'Nov Dec Apr May Reg 2021',
    portalTip: 'Include the regulation (R2021 / R2017) and subject code (e.g. CS3452) for faster matches.',
    portals: [
      { label: 'Anna Univ. Official Site', url: 'https://www.annauniv.edu/', note: 'University library & updates' },
      { label: 'Anna Univ. COE Portal', url: 'https://aucoe.annauniv.edu/', note: 'Controller of Examinations' }
    ]
  },
  {
    id: 'jntu',
    shortName: 'JNTU',
    name: 'Jawaharlal Nehru Technological University (JNTU)',
    region: 'Telangana / Andhra Pradesh',
    aliases: ['jntu', 'jntuh', 'jntuk', 'jntua'],
    defaultExamPattern: '60 / 75 Marks (3 Hours) · Part A + Part B',
    totalMarks: 75,
    internalBreakdown: 'External 60–75M + Internal 25–40M',
    duration: '3 Hours',
    passingCriteria: 'Verify R18/R22/R23 regulation circular',
    structureSummary: 'Part A compulsory short questions across all units; Part B 5 unit-wise either/or long questions.',
    sections: [
      { name: 'Part A (Compulsory Short Questions)', count: 10, marksEach: 2.5, totalMarks: 25, compulsory: true },
      { name: 'Part B (5 Unit Either/Or Long Questions)', count: 5, marksEach: 10, totalMarks: 50, compulsory: true }
    ],
    parsingHints: {
      detectKeywords: ['jntu', 'part - a', 'part - b', 'r18', 'r22'],
      expectsCoBl: false,
      hasOrPairs: true,
      hasSections: true,
      expectedMarksPerBlock: 10,
      typicalSubQuestionStyle: 'a/b',
      ignoreNoisePatterns: [/hall\s*ticket/i, /code\s*no/i]
    },
    studyTips: ['Balance Part A short conceptual recall with 10-mark derivations from each unit.'],
    sourceNote: 'General JNTU R18/R22 pattern.',
    officialDomain: 'jntuh.ac.in',
    sessionKeywords: 'R18 R22 Regular Supply',
    portalTip: 'Add your regulation (R18 / R22) to match your syllabus and paper structure.',
    portals: [
      { label: 'JNTUH Student Services', url: 'https://studentservices.jntuh.ac.in/', note: 'Official student services' },
      { label: 'JNTUH Official Website', url: 'https://jntuh.ac.in/', note: 'Main university website' }
    ]
  }
];

export const CUSTOM_UNIVERSITY_OPTION = 'Custom / Other University';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Word-boundary match so short aliases like "mu" NEVER falsely match
 * words such as "Maximum Marks", "Communication", "Multimedia", or "Formula".
 */
function matchesAlias(haystack, alias) {
  const cleanAlias = alias.toLowerCase().trim();
  if (!cleanAlias) return false;
  if (cleanAlias.length <= 4) {
    return new RegExp(`\\b${escapeRegex(cleanAlias)}\\b`, 'i').test(haystack);
  }
  return haystack.includes(cleanAlias);
}

/**
 * Find a university pattern object by id, exact name, or word-boundary alias.
 */
export function findUniversityPattern(input = '') {
  if (!input) return null;
  const q = input.toLowerCase().trim();

  // 1. Exact id / name / shortName match first
  const exact = UNIVERSITY_PATTERNS.find(
    (u) =>
      u.id === q ||
      u.name.toLowerCase() === q ||
      u.shortName.toLowerCase() === q
  );
  if (exact) return exact;

  // 2. Word-boundary alias match
  return (
    UNIVERSITY_PATTERNS.find((u) => u.aliases.some((alias) => matchesAlias(q, alias))) ||
    null
  );
}

/**
 * Attempt to detect university pattern from extracted PDF header text & filename.
 * Uses strict word boundaries so "Maximum Marks" NEVER matches Mumbai ("mu").
 */
export function detectUniversityFromText(headerText = '', filename = '') {
  const combined = `${filename} ${headerText}`.toLowerCase();
  if (combined.includes('nep 2024') || (matchesAlias(combined, 'sppu') && combined.includes('2024'))) {
    return UNIVERSITY_PATTERNS.find((u) => u.id === 'sppu-2024');
  }
  for (const uni of UNIVERSITY_PATTERNS) {
    if (uni.aliases.some((a) => matchesAlias(combined, a))) {
      return uni;
    }
  }
  return null;
}
