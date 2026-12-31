/**
 * ExamSutra Smart PYQ Search Query & Link Builder
 * Pure JS helper (zero React / DOM dependencies) used to help students
 * discover public previous-year question paper PDFs from official
 * university portals and filtered search queries.
 */

import { findUniversityPattern } from '../data/universityPatterns.js';

/**
 * Strip characters that break quoted search operators while keeping
 * meaningful subject tokens such as C++, E&TC, AI & ML, etc.
 */
export function sanitizeSearchTerm(value = '') {
  return String(value)
    .replace(/["<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Convert "Semester 5" / "Annual Year 2" into a concise search phrase.
 */
export function formatSemesterForSearch(semester = '') {
  const clean = sanitizeSearchTerm(semester);
  if (!clean) return '';
  const semMatch = clean.match(/semester\s*(\d+)/i);
  if (semMatch) return `Sem ${semMatch[1]}`;
  const yrMatch = clean.match(/year\s*(\d+)/i);
  if (yrMatch) return `Year ${yrMatch[1]}`;
  return clean;
}

const SEARCH_FRIENDLY_UNI_NAMES = {
  dbatu: 'DBATU Lonere',
  'sppu-2019': 'SPPU Pune University',
  'sppu-2024': 'SPPU 2024 pattern',
  shivaji: 'Shivaji University Kolhapur',
  mumbai: 'Mumbai University',
  rtmnu: 'RTMNU Nagpur University',
  bamu: 'Dr BAMU Aurangabad',
  sgbau: 'SGBAU Amravati',
  vtu: 'VTU',
  aktu: 'AKTU',
  anna: 'Anna University',
  jntu: 'JNTUH'
};

// Exclude high-SEO unrelated universities from external web search so DBATU stays DBATU
const SEARCH_EXCLUSIONS = {
  dbatu: '-"Mumbai University" -muquestionpapers',
  'sppu-2019': '-"Mumbai University" -DBATU -muquestionpapers',
  'sppu-2024': '-"Mumbai University" -DBATU -muquestionpapers',
  shivaji: '-"Mumbai University" -DBATU -muquestionpapers',
  mumbai: '-DBATU -SPPU',
  rtmnu: '-"Mumbai University" -DBATU -muquestionpapers',
  bamu: '-"Mumbai University" -DBATU -muquestionpapers',
  sgbau: '-"Mumbai University" -DBATU -muquestionpapers'
};

/**
 * Resolve the effective university label and optional matched pattern record.
 */
export function resolveUniversityContext({ university = '', customUniversity = '', selectedPattern = null } = {}) {
  const matched =
    selectedPattern ||
    (university && university !== 'Auto-detect from PDF' && university !== 'Custom / Other University'
      ? findUniversityPattern(university)
      : null);

  let label = '';
  let searchTerm = '';
  if (matched) {
    label = matched.shortName;
    searchTerm = SEARCH_FRIENDLY_UNI_NAMES[matched.id] || matched.shortName;
  } else if (university === 'Custom / Other University') {
    label = sanitizeSearchTerm(customUniversity);
    searchTerm = label;
  } else if (university && university !== 'Auto-detect from PDF') {
    label = sanitizeSearchTerm(university);
    searchTerm = label;
  }

  return { matched, label, searchTerm };
}

/**
 * Build a search URL for the chosen search engine (Google or DuckDuckGo).
 */
export function buildEngineSearchUrl(query, engine = 'google') {
  const encoded = encodeURIComponent(sanitizeSearchTerm(query));
  if (engine === 'duckduckgo') {
    return `https://duckduckgo.com/?q=${encoded}`;
  }
  return `https://www.google.com/search?q=${encoded}`;
}

/**
 * Generate structured PYQ discovery queries & links tailored to the student's
 * selected university, subject, semester, branch, and course.
 */
export function buildPyqSearchLinks({
  university = '',
  customUniversity = '',
  selectedPattern = null,
  subject = '',
  course = '',
  branch = '',
  semester = '',
  engine = 'google'
} = {}) {
  const { matched, label: uniLabel, searchTerm: uniSearchTerm } = resolveUniversityContext({
    university,
    customUniversity,
    selectedPattern
  });

  const cleanSubject = sanitizeSearchTerm(subject);
  const cleanCourse = sanitizeSearchTerm(course);
  const cleanBranch = sanitizeSearchTerm(branch);
  const semPhrase = formatSemesterForSearch(semester);
  const sessionTokens = sanitizeSearchTerm(matched?.sessionKeywords || 'Winter Summer');

  const hasSubject = cleanSubject.length >= 2;
  const quotedSubject = hasSubject ? `"${cleanSubject}"` : '';
  const quotedUni = uniSearchTerm ? `"${uniSearchTerm}"` : '';
  const semToken = semPhrase || '';

  const joinParts = (parts) => parts.filter(Boolean).join(' ').trim();

  const exclusion = matched?.id ? SEARCH_EXCLUSIONS[matched.id] || '' : '';

  // Core query: broad public PDF search strictly focused on chosen university
  const broadQuery = joinParts([
    quotedUni,
    quotedSubject,
    semToken,
    cleanBranch && !cleanSubject.toLowerCase().includes(cleanBranch.toLowerCase()) ? cleanBranch : '',
    'question paper',
    'filetype:pdf',
    exclusion
  ]);

  // Official university domain PDF search (only when a verified domain exists)
  const officialSiteQuery = matched?.officialDomain
    ? joinParts([
        `site:${matched.officialDomain}`,
        quotedSubject || cleanCourse || 'question paper',
        semToken,
        'filetype:pdf'
      ])
    : null;

  // Session-focused PDF search (Winter/Summer, In-Sem/End-Sem, May/Nov, etc.)
  const sessionQuery = joinParts([
    quotedUni,
    quotedSubject,
    semToken,
    sessionTokens ? `(${sessionTokens.split(/\s+/).slice(0, 3).join(' OR ')})` : '',
    'question paper pdf'
  ]);

  // Official Syllabus PDF search
  const syllabusQuery = joinParts([
    quotedUni,
    quotedSubject,
    cleanBranch,
    semToken,
    'syllabus',
    'filetype:pdf'
  ]);

  const actions = [];

  if (hasSubject) {
    actions.push({
      id: 'pyq-pdf',
      title: 'Previous Year Question Paper PDFs',
      badge: 'Best Start',
      description: `Searches public PDFs for ${cleanSubject}${uniLabel ? ` (${uniLabel})` : ''}${semPhrase ? ` · ${semPhrase}` : ''}.`,
      query: broadQuery,
      url: buildEngineSearchUrl(broadQuery, engine)
    });

    if (officialSiteQuery) {
      actions.push({
        id: 'official-site-pdf',
        title: `Search Official ${matched.shortName} Domain`,
        badge: matched.officialDomain,
        description: `Looks strictly inside ${matched.officialDomain} for matching PDF files.`,
        query: officialSiteQuery,
        url: buildEngineSearchUrl(officialSiteQuery, engine)
      });
    }

    actions.push({
      id: 'session-papers',
      title: 'Search by Exam Sessions & Years',
      badge: 'More Papers',
      description: `Finds ${sessionTokens.split(/\s+/).slice(0, 3).join(' / ')} exam papers (including non-filetype:pdf pages).`,
      query: sessionQuery,
      url: buildEngineSearchUrl(sessionQuery, engine)
    });

    actions.push({
      id: 'syllabus-pdf',
      title: 'Find Official Syllabus PDF',
      badge: 'Optional',
      description: 'Upload your syllabus PDF too so ExamSutra maps questions to your exact units.',
      query: syllabusQuery,
      url: buildEngineSearchUrl(syllabusQuery, engine)
    });
  }

  return {
    hasSubject,
    universityLabel: uniLabel || 'Your University',
    officialDomain: matched?.officialDomain || null,
    portalTip: matched?.portalTip || 'Check your university’s official exam/library portal or college WhatsApp/Drive archives for downloadable PDFs.',
    portals: matched?.portals || [],
    primaryQuery: broadQuery,
    actions
  };
}
