import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ExternalLink,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  FileSearch,
  Info,
  Building2,
  Download,
  Loader2,
  PlusCircle,
  Link2,
  AlertCircle,
  CheckCircle2,
  FileCheck
} from 'lucide-react';
import { buildPyqSearchLinks } from '../utils/pyqSearch';
import { findPyqsInApp, fetchPaperAsFile } from '../services/api';

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function FindMyPyqsCard({
  university = '',
  customUniversity = '',
  selectedPattern = null,
  subject = '',
  course = '',
  branch = '',
  semester = '',
  defaultOpen = true,
  hasQueuedFiles = false,
  queuedFileNames = [],
  onFocusSubject,
  onLoadPdfFile,
  onLoadSyllabusFile
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [engine, setEngine] = useState('google');
  const [copiedKey, setCopiedKey] = useState(null);

  // In-App Archive Finder State
  const [isSearching, setIsSearching] = useState(false);
  const [archiveResult, setArchiveResult] = useState(null);
  const [loadingUrlMap, setLoadingUrlMap] = useState({});
  const [loadedUrls, setLoadedUrls] = useState({});
  const [loadError, setLoadError] = useState('');
  const [isBulkLoading, setIsBulkLoading] = useState(false);

  // Direct PDF URL Paste State
  const [directUrl, setDirectUrl] = useState('');
  const [isLoadingDirect, setIsLoadingDirect] = useState(false);

  useEffect(() => {
    // Only auto-collapse if user dragged local files while no archive search is active
    if (hasQueuedFiles && !archiveResult && !isBulkLoading && Object.keys(loadedUrls).length === 0) {
      setIsOpen(false);
    }
  }, [hasQueuedFiles, archiveResult, isBulkLoading, loadedUrls]);

  // Clear previous archive results when university changes so DBATU never shows MU/SPPU results
  useEffect(() => {
    setArchiveResult(null);
    setLoadError('');
  }, [university, selectedPattern?.id]);

  const result = useMemo(
    () =>
      buildPyqSearchLinks({
        university,
        customUniversity,
        selectedPattern,
        subject,
        course,
        branch,
        semester,
        engine
      }),
    [university, customUniversity, selectedPattern, subject, course, branch, semester, engine]
  );

  const supportsDirectArchive =
    selectedPattern && ['dbatu', 'sppu-2019', 'sppu-2024'].includes(selectedPattern.id);

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
      } finally {
        area.remove();
      }
    }
  };

  const handleFindInsideApp = async () => {
    if (!result.hasSubject) {
      if (onFocusSubject) onFocusSubject();
      return;
    }
    setIsSearching(true);
    setLoadError('');
    const uniKey = selectedPattern?.id || (university === 'Custom / Other University' ? customUniversity : university);
    const res = await findPyqsInApp({
      university: uniKey,
      subject: subject.trim(),
      semester,
      branch
    });
    setArchiveResult(res);
    setIsSearching(false);
  };

  const handleLoadOne = async (item, asSyllabus = false) => {
    if (!onLoadPdfFile && !asSyllabus) return;
    setLoadError('');
    setLoadingUrlMap((prev) => ({ ...prev, [item.rawUrl]: true }));
    try {
      const file = await fetchPaperAsFile(item.rawUrl, item.filename);
      if (asSyllabus && onLoadSyllabusFile) {
        onLoadSyllabusFile(file);
      } else if (onLoadPdfFile) {
        onLoadPdfFile(file);
      }
      setLoadedUrls((prev) => ({ ...prev, [item.rawUrl]: true }));
    } catch (err) {
      setLoadError(`${item.filename}: ${err.message}`);
    } finally {
      setLoadingUrlMap((prev) => ({ ...prev, [item.rawUrl]: false }));
    }
  };

  const handleLoadTopPapers = async () => {
    const items = (archiveResult?.results || []).filter((x) => !loadedUrls[x.rawUrl]).slice(0, 5);
    if (items.length === 0) return;
    setIsBulkLoading(true);
    setLoadError('');
    const errs = [];
    for (const item of items) {
      setLoadingUrlMap((prev) => ({ ...prev, [item.rawUrl]: true }));
      try {
        const file = await fetchPaperAsFile(item.rawUrl, item.filename);
        if (onLoadPdfFile) onLoadPdfFile(file);
        setLoadedUrls((prev) => ({ ...prev, [item.rawUrl]: true }));
      } catch (err) {
        errs.push(`${item.filename}: ${err.message}`);
      } finally {
        setLoadingUrlMap((prev) => ({ ...prev, [item.rawUrl]: false }));
      }
    }
    if (errs.length > 0) setLoadError(errs.join(' | '));
    setIsBulkLoading(false);
  };

  const handleLoadDirectUrl = async () => {
    const trimmed = directUrl.trim();
    if (!trimmed) return;
    setIsLoadingDirect(true);
    setLoadError('');
    try {
      const file = await fetchPaperAsFile(trimmed);
      if (onLoadPdfFile) onLoadPdfFile(file);
      setDirectUrl('');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setIsLoadingDirect(false);
    }
  };

  return (
    <div
      id="find-my-pyqs"
      className="bg-paper-light border border-paper-line rounded-xl shadow-paper overflow-hidden"
    >
      {/* Header / Toggle Bar */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-paper/70 transition-colors"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-sage/50 border border-sage-border flex items-center justify-center text-forest shrink-0">
            <FileSearch className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-serif font-bold text-sm sm:text-base text-ink">
                Find &amp; Load PYQs Inside ExamSutra
              </span>
              {supportsDirectArchive && (
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sage text-forest border border-sage-border font-semibold">
                  Direct PDF Archive Ready
                </span>
              )}
            </div>
            <p className="text-xs text-ink-muted truncate">
              {result.hasSubject
                ? `Search real PDFs for "${subject.trim()}" · ${result.universityLabel}`
                : 'Select DBATU/SPPU/etc. and enter your subject to search & load real PDFs directly.'}
            </p>
          </div>
        </div>
        <span className="text-ink-muted shrink-0">
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {/* Expandable Body */}
      {isOpen && (
        <div className="px-5 pb-5 pt-3 border-t border-paper-line space-y-5">
          {/* 1. In-App Public PDF Archive Search */}
          <div className="p-4 rounded-xl bg-sage/30 border border-sage-border space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-serif font-bold text-sm text-forest">
                  Search Public {result.universityLabel} PDF Archive
                </div>
                <p className="text-[11px] text-ink-soft">
                  {supportsDirectArchive
                    ? `Directly finds & loads real ${result.universityLabel} PDFs from open public student archives — no login or external redirects.`
                    : `Checks open public archives for ${result.universityLabel} (currently indexed: DBATU 1,395+ PDFs & SPPU).`}
                </p>
              </div>
              <button
                type="button"
                onClick={handleFindInsideApp}
                disabled={isSearching}
                className="px-4 py-2 rounded-lg bg-forest hover:bg-forest-dark text-paper-light text-xs font-medium flex items-center justify-center gap-2 shadow-sm shrink-0 disabled:opacity-60"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <FileSearch className="w-3.5 h-3.5 text-mustard" />
                    <span>Find Papers Now</span>
                  </>
                )}
              </button>
            </div>

            {loadError && (
              <div className="p-2.5 rounded-lg bg-terracotta-light border border-terracotta-border text-[11px] text-terracotta-dark flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{loadError}</span>
              </div>
            )}

            {/* Archive Results List */}
            {archiveResult && (
              <div className="space-y-3 pt-2 border-t border-sage-border/70">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-ink-soft">{archiveResult.message}</span>
                  {archiveResult.results?.length > 1 && (
                    <button
                      type="button"
                      onClick={handleLoadTopPapers}
                      disabled={isBulkLoading}
                      className="px-3 py-1 rounded-md bg-terracotta hover:bg-terracotta-dark text-paper-light font-medium text-[11px] flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {isBulkLoading ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Loading...</span>
                        </>
                      ) : (
                        <>
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Load Top {Math.min(5, archiveResult.results.length)} Papers</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {archiveResult.results?.length > 0 && (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {archiveResult.results.map((item) => {
                      const alreadyQueued =
                        loadedUrls[item.rawUrl] || queuedFileNames.includes(item.filename);
                      const isLoadingThis = Boolean(loadingUrlMap[item.rawUrl]);
                      return (
                        <div
                          key={item.rawUrl}
                          className="p-3 rounded-lg bg-paper border border-paper-line flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-medium text-ink truncate" title={item.filename}>
                              {item.filename}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-mono text-ink-muted">
                              {item.branchFolder && <span>{item.branchFolder}</span>}
                              {item.semesterFolder && <span>· {item.semesterFolder}</span>}
                              {item.sessionHint && <span className="text-forest font-semibold">· {item.sessionHint}</span>}
                              {item.sizeBytes && <span>· {formatBytes(item.sizeBytes)}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                            <a
                              href={item.rawUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded border border-paper-line bg-paper-light hover:bg-paper-dark text-ink-soft"
                              title="Download PDF directly"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleLoadOne(item, false)}
                              disabled={isLoadingThis || alreadyQueued}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                                alreadyQueued
                                  ? 'bg-sage text-forest border border-sage-border cursor-default'
                                  : 'bg-forest hover:bg-forest-dark text-paper-light disabled:opacity-60'
                              }`}
                            >
                              {isLoadingThis ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span>Loading...</span>
                                </>
                              ) : alreadyQueued ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Loaded</span>
                                </>
                              ) : (
                                <>
                                  <PlusCircle className="w-3.5 h-3.5 text-mustard" />
                                  <span>Load Paper</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {archiveResult.syllabusResults?.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-sage-border/60">
                    <div className="text-[10px] font-mono uppercase text-forest font-semibold">
                      Matching Syllabus PDFs ({archiveResult.syllabusResults.length})
                    </div>
                    {archiveResult.syllabusResults.slice(0, 3).map((syl) => {
                      const isLoadingThis = Boolean(loadingUrlMap[syl.rawUrl]);
                      const isDone = Boolean(loadedUrls[syl.rawUrl]);
                      return (
                        <div
                          key={syl.rawUrl}
                          className="p-2.5 rounded-lg bg-paper-light border border-paper-line flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="truncate flex items-center gap-2 min-w-0">
                            <FileCheck className="w-3.5 h-3.5 text-forest shrink-0" />
                            <span className="truncate text-ink">{syl.filename}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLoadOne(syl, true)}
                            disabled={isLoadingThis || isDone}
                            className="px-2.5 py-1 rounded bg-paper hover:bg-sage/40 border border-paper-line text-[11px] font-medium text-forest shrink-0"
                          >
                            {isDone ? 'Loaded ✓' : isLoadingThis ? 'Loading...' : 'Load Syllabus'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Paste Any Direct Public PDF URL */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-ink-muted uppercase tracking-wider">
              <Link2 className="w-3.5 h-3.5 text-forest" />
              <span>Or Paste Any Direct Public PDF Link</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={directUrl}
                onChange={(e) => setDirectUrl(e.target.value)}
                placeholder="https://example.edu/papers/OS_2023.pdf"
                className="flex-1 bg-paper border border-paper-line rounded-lg px-3 py-2 text-xs text-ink focus:outline-none focus:border-forest"
              />
              <button
                type="button"
                onClick={handleLoadDirectUrl}
                disabled={isLoadingDirect || !directUrl.trim()}
                className="px-4 py-2 rounded-lg bg-paper hover:bg-paper-dark border border-paper-line text-xs font-medium text-forest flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
              >
                {isLoadingDirect ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Fetching...</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Load PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3. Official University Portals */}
          {result.portals.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-ink-muted uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5 text-forest" />
                <span>Official {result.universityLabel} Portals</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.portals.map((portal) => (
                  <a
                    key={portal.url}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-lg bg-paper border border-paper-line hover:border-forest hover:bg-sage/20 transition-all flex items-start justify-between gap-2 group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-ink group-hover:text-forest truncate">
                        {portal.label}
                      </div>
                      <div className="text-[11px] text-ink-muted truncate">{portal.note}</div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-ink-muted group-hover:text-forest shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
              {result.portalTip && (
                <p className="text-[11px] text-ink-soft italic flex items-start gap-1.5 pt-0.5">
                  <Info className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                  <span>{result.portalTip}</span>
                </p>
              )}
            </div>
          )}

          {/* 4. Filtered Web PDF Search Shortcuts */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-ink-muted uppercase tracking-wider">
                <Search className="w-3.5 h-3.5 text-terracotta" />
                <span>Backup Web PDF Search (University-Filtered)</span>
              </div>
              <div className="inline-flex items-center bg-paper border border-paper-line rounded-lg p-0.5 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => setEngine('google')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    engine === 'google'
                      ? 'bg-forest text-paper-light font-semibold'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => setEngine('duckduckgo')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    engine === 'duckduckgo'
                      ? 'bg-forest text-paper-light font-semibold'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  DuckDuckGo
                </button>
              </div>
            </div>

            {!result.hasSubject ? (
              <div className="p-3.5 rounded-lg bg-mustard-light/50 border border-mustard-border text-xs text-ink-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>
                  Enter your <strong className="text-ink">Subject Name</strong> in Curriculum Details to search real PDFs for your exact subject.
                </span>
                {onFocusSubject && (
                  <button
                    type="button"
                    onClick={onFocusSubject}
                    className="px-3 py-1.5 rounded-lg bg-forest hover:bg-forest-dark text-paper-light font-medium text-xs shrink-0"
                  >
                    Enter Subject →
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {result.actions.map((action) => (
                  <div
                    key={action.id}
                    className="p-3 rounded-lg bg-paper border border-paper-line flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-serif font-bold text-ink">{action.title}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-paper-dark text-ink-muted border border-paper-line">
                          {action.badge}
                        </span>
                      </div>
                      <code className="block text-[10px] font-mono text-ink-muted bg-paper-light px-2 py-0.5 rounded border border-paper-line/70 truncate">
                        {action.query}
                      </code>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleCopy(action.id, action.query)}
                        className="px-2.5 py-1.5 rounded-lg bg-paper-light hover:bg-paper-dark border border-paper-line text-[11px] font-mono text-ink-soft flex items-center gap-1"
                      >
                        {copiedKey === action.id ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === action.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <a
                        href={action.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-forest hover:bg-forest-dark text-paper-light text-xs font-medium flex items-center gap-1.5"
                      >
                        <Globe className="w-3.5 h-3.5 text-mustard" />
                        <span>Search</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
