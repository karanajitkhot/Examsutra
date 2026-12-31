/**
 * ExamSutra In-App PYQ Finder & Safe Public PDF Fetcher
 * - Searches verified public open-source GitHub archives (DBATU 1,395+ PDFs, SPPU F.E./B.E. PDFs)
 *   right inside ExamSutra with zero login, zero CAPTCHA, and zero API quota usage.
 * - Provides an SSRF-hardened fetcher so students can load a public direct .pdf URL
 *   straight into their ExamSutra analysis queue in one click (in-memory only; never stored).
 */

import dns from 'dns/promises';
import net from 'net';
import { findUniversityPattern } from '../src/data/universityPatterns.js';

const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB
const FETCH_TIMEOUT_MS = 20000;

const ARCHIVE_REPOS = {
  dbatu: [
    {
      owner: 'spaciousejar',
      repo: 'dbatu-question-papers',
      branch: 'main',
      label: 'DBATU Public Archive (spaciousejar/dbatu-question-papers)'
    }
  ],
  'sppu-2019': [
    { owner: 'pinakdhabu', repo: 'Sppuqp', branch: 'main', label: 'SPPU Archive (pinakdhabu/Sppuqp)' },
    { owner: 'prashantjagtap2909', repo: 'Old-Question-Paper-', branch: 'main', label: 'SPPU BE Papers (prashantjagtap2909/Old-Question-Paper-)' }
  ],
  'sppu-2024': [
    { owner: 'pinakdhabu', repo: 'Sppuqp', branch: 'main', label: 'SPPU Archive (pinakdhabu/Sppuqp)' }
  ]
};

const SUBJECT_ABBR = {
  os: 'operating systems',
  dbms: 'database management',
  dsa: 'data structures',
  daa: 'design and analysis of algorithms',
  cn: 'computer networks',
  toc: 'theory of computation',
  se: 'software engineering',
  cd: 'compiler design',
  ml: 'machine learning',
  ai: 'artificial intelligence',
  dl: 'deep learning',
  iot: 'internet of things',
  oop: 'object oriented programming',
  cg: 'computer graphics',
  coa: 'computer organization',
  bct: 'blockchain technology',
  cc: 'cloud computing',
  cs: 'cyber security'
};

const BRANCH_SYNONYMS = {
  cse: ['computer science', 'computer'],
  cs: ['computer science', 'computer'],
  it: ['information technology', 'computer'],
  entc: ['telecommunication', 'entc', 'extc'],
  extc: ['telecommunication', 'entc'],
  ece: ['electronics and computer', 'ece'],
  aids: ['artificial intelligence', 'data science', 'ai'],
  mech: ['mechanical'],
  civil: ['civil'],
  chem: ['chemical', 'petrochemical'],
  elec: ['electrical'],
  fe: ['1 year common', 'f.e', 'first year', 'fe ']
};

const treeCache = new Map();

function buildRawUrl(owner, repo, branch, filePath) {
  const encodedPath = filePath.split('/').map((seg) => encodeURIComponent(seg)).join('/');
  return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${encodedPath}`;
}

function buildRepoBlobUrl(owner, repo, branch, filePath) {
  const encodedPath = filePath.split('/').map((seg) => encodeURIComponent(seg)).join('/');
  return `https://github.com/${owner}/${repo}/blob/${branch}/${encodedPath}`;
}

async function fetchRepoPdfIndex(repoCfg) {
  const key = `${repoCfg.owner}/${repoCfg.repo}@${repoCfg.branch}`;
  const cached = treeCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.items;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const apiUrl = `https://api.github.com/repos/${repoCfg.owner}/${repoCfg.repo}/git/trees/${repoCfg.branch}?recursive=1`;
    const res = await fetch(apiUrl, {
      headers: {
        'User-Agent': 'ExamSutra-Academic-Finder/1.0',
        Accept: 'application/vnd.github+json'
      },
      signal: controller.signal
    });
    if (!res.ok) {
      throw new Error(`GitHub archive HTTP ${res.status}`);
    }
    const data = await res.json();
    const items = (data.tree || [])
      .filter((entry) => entry.type === 'blob' && entry.path.toLowerCase().endsWith('.pdf'))
      .map((entry) => {
        const parts = entry.path.split('/');
        const filename = parts[parts.length - 1];
        const isSyllabus = /^syllabus\//i.test(entry.path) || /\bsyllabus\b/i.test(filename);
        const yearMatch = entry.path.match(/\b(20\d{2}|19\d{2})\b/);
        const monthMatch = filename.match(/20\d{2}[\-_](0[1-9]|1[0-2])\b/);
        const year = yearMatch ? Number(yearMatch[1]) : null;
        const semMatch = entry.path.match(/\b(\d)(?:st|nd|rd|th)?\s*sem(?:ester)?\b|\bsem(?:ester)?[\s\-_]*(\d)\b/i);
        const semNum = semMatch ? Number(semMatch[1] || semMatch[2]) : null;

        return {
          path: entry.path,
          filename,
          branchFolder: parts.length > 2 ? parts[0] : '',
          semesterFolder: semNum ? `Semester ${semNum}` : (parts.length > 3 ? parts[1] : ''),
          semNum,
          subjectFolder: parts.length > 3 ? parts[2] : filename.replace(/\.pdf$/i, ''),
          year,
          sessionHint: monthMatch
            ? `${year}-${monthMatch[1]}`
            : year
            ? String(year)
            : '',
          sizeBytes: entry.size || null,
          isSyllabus,
          rawUrl: buildRawUrl(repoCfg.owner, repoCfg.repo, repoCfg.branch, entry.path),
          viewUrl: buildRepoBlobUrl(repoCfg.owner, repoCfg.repo, repoCfg.branch, entry.path),
          source: repoCfg.label
        };
      });

    treeCache.set(key, { fetchedAt: Date.now(), items });
    return items;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeQuery(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandSubjectTokens(subject = '') {
  const norm = normalizeQuery(subject);
  if (!norm) return [];
  const compact = norm.replace(/\s+/g, ''); // "block chain" -> "blockchain"
  const rawTokens = norm.split(' ').filter((w) => w.length >= 2);
  const expanded = new Set(rawTokens);

  if (SUBJECT_ABBR[compact]) {
    SUBJECT_ABBR[compact].split(' ').forEach((t) => expanded.add(t));
  }
  rawTokens.forEach((t) => {
    if (SUBJECT_ABBR[t]) {
      SUBJECT_ABBR[t].split(' ').forEach((x) => expanded.add(x));
    }
  });
  return Array.from(expanded).filter((w) => !['and', 'of', 'the', 'for', 'in', 'to'].includes(w));
}

function getSemNumber(semester = '') {
  const m = String(semester || '').match(/(\d)/);
  return m ? Number(m[1]) : null;
}

/**
 * Search verified public archives for matching PYQ & Syllabus PDFs.
 */
export async function searchPublicPyqArchives({
  university = '',
  subject = '',
  semester = '',
  branch = '',
  limit = 20
} = {}) {
  const uniPattern = findUniversityPattern(university);
  const repos = uniPattern ? ARCHIVE_REPOS[uniPattern.id] || [] : [];

  if (repos.length === 0) {
    return {
      success: true,
      supportedArchive: false,
      university: uniPattern?.shortName || university || 'Selected University',
      results: [],
      syllabusResults: [],
      message: `No direct public GitHub PDF index is available for ${uniPattern?.shortName || university || 'this university'} yet. Use the official portal links below or paste any direct .pdf link to load it into ExamSutra.`
    };
  }

  const allItems = [];
  const errors = [];
  for (const repoCfg of repos) {
    try {
      const items = await fetchRepoPdfIndex(repoCfg);
      allItems.push(...items);
    } catch (err) {
      errors.push(`${repoCfg.repo}: ${err.message}`);
    }
  }

  if (allItems.length === 0) {
    return {
      success: false,
      supportedArchive: true,
      university: uniPattern.shortName,
      results: [],
      syllabusResults: [],
      message: `Could not load the public archive index right now (${errors.join('; ') || 'network issue'}). Use the official portal links below.`
    };
  }

  const subjectNorm = normalizeQuery(subject);
  const subjectCompact = subjectNorm.replace(/\s+/g, '');
  const subjectTokens = expandSubjectTokens(subject);
  const targetSem = getSemNumber(semester);
  const branchNorm = normalizeQuery(branch);
  const branchHints = [];
  if (branchNorm) {
    branchHints.push(branchNorm);
    Object.entries(BRANCH_SYNONYMS).forEach(([abbr, list]) => {
      if (branchNorm === abbr || branchNorm.includes(abbr)) {
        branchHints.push(...list);
      }
    });
  }

  const scored = [];
  for (const item of allItems) {
    const pathNorm = normalizeQuery(item.path.replace(/\.pdf$/i, ''));
    const pathCompact = pathNorm.replace(/\s+/g, '');
    const subjectFolderNorm = normalizeQuery(item.subjectFolder);
    const filenameNorm = normalizeQuery(item.filename.replace(/\.pdf$/i, ''));

    // Require strong subject match when subject is given
    let score = 0;
    if (subjectTokens.length > 0) {
      if (subjectCompact.length >= 4 && pathCompact.includes(subjectCompact)) {
        score += 45;
      }
      if (subjectNorm.length >= 3 && (subjectFolderNorm.includes(subjectNorm) || filenameNorm.includes(subjectNorm))) {
        score += 35;
      }
      let matchedTokens = 0;
      for (const tok of subjectTokens) {
        if (pathNorm.includes(tok) || (tok.length >= 4 && pathCompact.includes(tok))) {
          matchedTokens += 1;
        }
      }
      if (matchedTokens === 0) continue; // Strictly filter out unrelated subjects!
      const ratio = matchedTokens / subjectTokens.length;
      if (subjectTokens.length >= 2 && ratio < 0.5 && score === 0) continue;
      score += Math.round(ratio * 40);
    }

    // Semester match bonus
    if (targetSem !== null && item.semNum !== null) {
      if (item.semNum === targetSem) score += 18;
      else score -= 4;
    }

    // Branch match bonus
    if (branchHints.length > 0) {
      const brNorm = normalizeQuery(item.branchFolder);
      if (branchHints.some((h) => brNorm.includes(h) || pathNorm.includes(h))) {
        score += 15;
      }
    }

    // Prefer newest papers
    if (item.year) {
      score += Math.max(0, item.year - 2018);
    }

    if (score > 0 || subjectTokens.length === 0) {
      scored.push({ ...item, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.year || 0) - (a.year || 0);
  });

  const papers = scored.filter((x) => !x.isSyllabus).slice(0, limit);
  const syllabus = scored.filter((x) => x.isSyllabus).slice(0, 6);

  return {
    success: true,
    supportedArchive: true,
    university: uniPattern.shortName,
    totalIndexed: allItems.length,
    results: papers,
    syllabusResults: syllabus,
    message:
      papers.length > 0
        ? `Found ${papers.length} real ${uniPattern.shortName} PDF paper(s)${syllabus.length ? ` and ${syllabus.length} syllabus PDF(s)` : ''}. Click "Load Paper" to add directly into ExamSutra.`
        : `No exact matches for "${subject}" in the ${uniPattern.shortName} public archive (${allItems.length} PDFs indexed). Try a shorter subject keyword or check the official portal links below.`
  };
}

/**
 * Verify that an IP address is public (SSRF protection).
 */
function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === '::1' || lower === '::' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80')) {
      return true;
    }
    if (lower.startsWith('::ffff:')) {
      return isPrivateIp(lower.replace('::ffff:', ''));
    }
    return false;
  }
  return true;
}

async function assertPublicHttpUrl(urlString) {
  let parsed;
  try {
    parsed = new URL(String(urlString || '').trim());
  } catch {
    throw new Error('Invalid URL. Please provide a complete http:// or https:// PDF link.');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http:// and https:// PDF links are allowed.');
  }
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local or private network URLs are blocked for security.');
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Private IP addresses are blocked for security.');
  } else {
    const resolved = await dns.lookup(host, { all: true });
    if (!resolved.length || resolved.some((r) => isPrivateIp(r.address))) {
      throw new Error('Target domain resolves to a private network address and was blocked.');
    }
  }
  return parsed;
}

/**
 * Safely fetch a public direct PDF URL into memory (SSRF-hardened including redirects, max 25MB, verifies %PDF- header).
 */
export async function fetchPublicPdfBuffer(rawUrl) {
  let currentUrl = await assertPublicHttpUrl(rawUrl);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    let res = null;
    for (let hop = 0; hop < 4; hop += 1) {
      res = await fetch(currentUrl.toString(), {
        redirect: 'manual',
        headers: {
          'User-Agent': 'ExamSutra-Academic-Loader/1.0',
          Accept: 'application/pdf,*/*;q=0.8'
        },
        signal: controller.signal
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) throw new Error('Redirect missing target URL.');
        currentUrl = await assertPublicHttpUrl(new URL(loc, currentUrl).toString());
        continue;
      }
      break;
    }

    if (!res || !res.ok) {
      throw new Error(`Remote server returned HTTP ${res?.status || 'error'}. Open the link in your browser to download manually.`);
    }

    const contentLength = Number(res.headers.get('content-length') || 0);
    if (contentLength > MAX_PDF_BYTES) {
      throw new Error('PDF exceeds the 25 MB limit.');
    }

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength > MAX_PDF_BYTES) {
      throw new Error('PDF exceeds the 25 MB limit.');
    }

    const buf = Buffer.from(arrayBuf);
    const header = buf.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      throw new Error('That link did not return a direct PDF file (it may be a webpage, login, or CAPTCHA gate). Open it in your browser to download the PDF, then upload it here.');
    }

    // Derive clean filename
    const lastSeg = decodeURIComponent(currentUrl.pathname.split('/').filter(Boolean).pop() || 'question_paper.pdf');
    const filename = lastSeg.toLowerCase().endsWith('.pdf') ? lastSeg : `${lastSeg}.pdf`;

    return { buffer: buf, filename: filename.replace(/[<>:"/\\|?*]/g, '_'), sizeBytes: buf.byteLength };
  } finally {
    clearTimeout(timer);
  }
}
