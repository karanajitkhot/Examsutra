import React, { useState, useMemo } from 'react';
import {
  Search,
  FileText,
  Check,
  Copy,
  Download,
  ArrowRight,
  Zap,
  BarChart3,
  Pencil,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Info,
  Layers
} from 'lucide-react';
import { downloadImportantQuestionsPdf } from '../utils/pdfExport';

function getMarksBucket(marks) {
  if (marks === null || marks === undefined) return { id: 'unspecified', label: 'Marks Unspecified' };
  if (marks <= 4) return { id: 'short', label: 'Short / Objective (1–4 Marks · Q.1 Prep)' };
  if (marks <= 8) return { id: 'medium', label: 'Medium Analytical (5–8 Marks)' };
  return { id: 'long', label: 'Long Descriptive / Numerical (10+ Marks)' };
}

export default function ImportantQuestionsView({
  analysisData,
  setSelectedQuestion,
  setView,
  onOpenReview
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [selectedMarks, setSelectedMarks] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [sortBy, setSortBy] = useState('priority');
  const [groupBy, setGroupBy] = useState('none'); // none, unit, marks
  const [expandedIds, setExpandedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  if (!analysisData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center mx-auto text-ink-muted">
          <FileText className="w-8 h-8 text-forest" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-ink">No Question Archive Loaded</h2>
        <p className="text-sm text-ink-soft max-w-md mx-auto">
          Upload your previous-year question papers (DBATU, SPPU, Shivaji, MU, RTMNU, or any university) to get ranked important questions in seconds.
        </p>
        <button
          onClick={() => setView('upload')}
          className="bg-forest hover:bg-forest-dark text-paper-light px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Upload Past Papers
        </button>
      </div>
    );
  }

  const questions = analysisData?.questions || [];
  const units = analysisData?.units || [];
  const paperYears = analysisData?.paperYears || [];

  const tier1Count = questions.filter((q) => q.priority === 'Tier 1').length;
  const tier2Count = questions.filter((q) => q.priority === 'Tier 2').length;
  const tier3Count = questions.filter((q) => q.priority === 'Tier 3').length;

  const filteredQuestions = useMemo(() => {
    return questions
      .filter((q) => {
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchesText = q.text.toLowerCase().includes(term);
          const matchesUnit = q.unitName?.toLowerCase().includes(term);
          const matchesTags = q.tags?.some((t) => t.toLowerCase().includes(term));
          const matchesFile = q.sourceFile?.toLowerCase().includes(term);
          if (!matchesText && !matchesUnit && !matchesTags && !matchesFile) return false;
        }
        if (selectedUnit !== 'ALL' && q.unitId !== selectedUnit) return false;
        if (selectedPriority !== 'ALL' && q.priority !== selectedPriority) return false;
        if (selectedMarks === 'SHORT' && (q.marks === null || q.marks > 4)) return false;
        if (selectedMarks === 'MEDIUM' && (q.marks === null || q.marks < 5 || q.marks > 8)) return false;
        if (selectedMarks === 'LONG' && (q.marks === null || q.marks < 10)) return false;
        if (selectedMarks === 'UNSPECIFIED' && q.marks !== null) return false;
        if (selectedYear !== 'ALL') {
          const yrToken = selectedYear.split(' ')[0];
          const yearMatch = q.years?.some((y) => y.includes(yrToken));
          if (!yearMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return (b.priorityScore || 0) - (a.priorityScore || 0);
        if (sortBy === 'recurrence') return (b.appearancesCount || 0) - (a.appearancesCount || 0);
        if (sortBy === 'marks') return (b.marks || 0) - (a.marks || 0);
        if (sortBy === 'unit') return (a.unitName || '').localeCompare(b.unitName || '');
        if (sortBy === 'year') {
          const yA = a.years?.[a.years.length - 1] || '0';
          const yB = b.years?.[b.years.length - 1] || '0';
          return yB.localeCompare(yA);
        }
        return 0;
      });
  }, [questions, searchTerm, selectedUnit, selectedPriority, selectedMarks, selectedYear, sortBy]);

  const groupedSections = useMemo(() => {
    if (groupBy === 'none') {
      return [{ id: 'all', title: null, items: filteredQuestions }];
    }
    const map = new Map();
    if (groupBy === 'marks') {
      const order = ['short', 'medium', 'long', 'unspecified'];
      filteredQuestions.forEach((q) => {
        const b = getMarksBucket(q.marks);
        if (!map.has(b.id)) map.set(b.id, { id: b.id, title: b.label, items: [] });
        map.get(b.id).items.push(q);
      });
      return order.filter((id) => map.has(id)).map((id) => map.get(id));
    }
    // groupBy === 'unit'
    filteredQuestions.forEach((q) => {
      const key = q.unitName || 'Unassigned Unit';
      if (!map.has(key)) map.set(key, { id: key, title: key, items: [] });
      map.get(key).items.push(q);
    });
    return Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title));
  }, [filteredQuestions, groupBy]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyQuestion = (q) => {
    const marksText = q.marks !== null && q.marks !== undefined ? `${q.marks} Marks` : 'Marks unspecified';
    navigator.clipboard.writeText(`${q.number}: ${q.text} [${marksText}, ${q.unitName}]`);
    setCopiedId(q.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const buildListText = () => {
    const header = [
      `ExamSutra — Important Questions List`,
      `Subject: ${analysisData.name}`,
      `University: ${analysisData.university || 'Unspecified'}`,
      `Papers Analyzed: ${analysisData.papersAnalyzedCount}`,
      `Showing: ${filteredQuestions.length} of ${questions.length} question(s)`,
      `Note: Priority reflects historical paper evidence, not an exam guarantee.`,
      `------------------------------------------------------------`,
      ''
    ].join('\n');

    const body = filteredQuestions
      .map((q, idx) => {
        const marksText = q.marks !== null && q.marks !== undefined ? `${q.marks}M` : 'Marks N/A';
        const yrs = q.years?.length ? ` · Years: ${q.years.join(', ')}` : '';
        return `${idx + 1}. [${q.priority} | Score ${q.priorityScore || '-'} | ${marksText} | ${q.appearancesCount}x${yrs}]\n   ${q.text}\n   Unit/Topic: ${q.unitName} | Source: ${q.sourceFile || 'N/A'} (p.${q.sourcePage || 1})`;
      })
      .join('\n\n');

    return header + body;
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(buildListText());
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadPdf = async () => {
    if (filteredQuestions.length === 0) return;
    setIsExportingPdf(true);
    try {
      await downloadImportantQuestionsPdf(analysisData, filteredQuestions);
    } catch (err) {
      console.error('[ExamSutra PDF] Failed to export Important Questions:', err);
      alert('Could not generate PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadList = () => {
    const blob = new Blob([buildListText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(analysisData.name || 'Exam').replace(/\s+/g, '_')}_Important_Questions.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const renderQuestionCard = (q) => {
    const isExpanded = Boolean(expandedIds[q.id]);
    const hasHistory = Array.isArray(q.variations) && q.variations.length > 1;

    return (
      <div
        key={q.id}
        className="bg-paper-light rounded-xl border border-paper-line p-5 sm:p-6 shadow-paper space-y-3 hover:border-forest/50 transition-colors"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-paper-line pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-bold text-forest bg-paper px-2.5 py-0.5 rounded border border-paper-line">
              {q.number}
            </span>
            <span className={q.priority === 'Tier 1' ? 'editorial-stamp' : 'editorial-stamp-forest'}>
              {q.priority}
              {q.priorityScore !== undefined ? ` · ${q.priorityScore}` : ''}
            </span>
            <span className="font-mono text-ink font-semibold">
              {q.marks !== null && q.marks !== undefined ? `${q.marks} Marks` : 'Marks N/A'}
            </span>
            {q.co && (
              <span className="font-mono text-[10px] bg-sage/50 text-forest px-1.5 py-0.5 rounded border border-sage-border">
                {q.co}
              </span>
            )}
            {q.bl && (
              <span className="font-mono text-[10px] bg-mustard-light text-mustard-dark px-1.5 py-0.5 rounded border border-mustard-border">
                {q.bl}
              </span>
            )}
            <span className="text-ink-soft bg-paper px-2 py-0.5 rounded border border-paper-line text-[11px]">
              {q.unitName}
            </span>
            <span className="text-terracotta font-mono font-medium text-[11px]">
              {q.appearancesCount}×{q.years?.length ? ` (${q.years.join(', ')})` : ''}
            </span>
            {q.hasExactRepeat && (
              <span className="text-[10px] font-mono bg-forest/10 text-forest px-1.5 py-0.5 rounded border border-forest/30">
                Exact Repeat
              </span>
            )}
            {!q.hasExactRepeat && q.hasConceptualVariant && (
              <span className="text-[10px] font-mono bg-mustard-light text-mustard-dark px-1.5 py-0.5 rounded border border-mustard-border">
                Rephrased Repeat
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={() => handleCopyQuestion(q)}
              className="p-1.5 text-ink-muted hover:text-ink rounded transition-colors"
              title="Copy question"
            >
              {copiedId === q.id ? (
                <Check className="w-3.5 h-3.5 text-forest" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              onClick={() => setSelectedQuestion(q)}
              className="bg-forest hover:bg-forest-dark text-paper-light px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>Model Answer</span>
              <ArrowRight className="w-3 h-3 text-mustard" />
            </button>
          </div>
        </div>

        <p className="text-sm sm:text-base font-serif font-medium text-ink leading-relaxed">
          {q.text}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted pt-1">
          <span>
            {q.priorityReason && (
              <>
                <strong className="text-ink-soft">Why ranked here:</strong> {q.priorityReason}
              </>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {hasHistory && (
              <button
                type="button"
                onClick={() => toggleExpand(q.id)}
                className="inline-flex items-center gap-1 font-mono text-[11px] text-forest font-semibold hover:underline"
              >
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>
                  {isExpanded ? 'Hide appearances' : `Why grouped? (${q.variations.length} appearances)`}
                </span>
              </button>
            )}
            {q.sourceFile && (
              <span className="font-mono text-[10px]">
                {q.originalNumber ? `${q.originalNumber} · ` : ''}
                {q.sourceFile} (p.{q.sourcePage || 1})
              </span>
            )}
          </div>
        </div>

        {/* Expandable "Why Grouped?" & Original Appearances Drawer */}
        {isExpanded && hasHistory && (
          <div className="mt-2 pt-3 border-t border-paper-line space-y-2.5">
            {q.groupingExplanation && (
              <div className="text-[11px] bg-sage/30 border border-sage-border rounded-lg px-3 py-2 text-forest">
                <strong>Grouping reason:</strong> {q.groupingExplanation}
              </div>
            )}
            <div className="space-y-2">
              {q.variations.map((v, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-paper border border-paper-line text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-ink">{v.year || 'Year unspecified'}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          v.isExact
                            ? 'bg-forest/10 text-forest border border-forest/20 font-semibold'
                            : 'bg-mustard-light text-mustard-dark border border-mustard-border'
                        }`}
                      >
                        {v.isExact
                          ? '✓ Exact Match'
                          : `≈ Rephrased${typeof v.similarityScore === 'number' ? ` (${v.similarityScore}% overlap)` : ''}`}
                      </span>
                    </div>
                    <span className="text-ink-muted">
                      {v.marks !== null && v.marks !== undefined ? `${v.marks}M · ` : ''}
                      {v.sourceFile} (p.{v.sourcePage || 1})
                    </span>
                  </div>
                  <div className="text-ink leading-relaxed">“{v.text}”</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-paper-line pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
            <span className="editorial-stamp-forest">IMPORTANT QUESTIONS</span>
            <span>{analysisData.name}</span>
            {analysisData.universityPattern?.shortName && (
              <span className="bg-sage/50 text-forest px-2 py-0.5 rounded border border-sage-border">
                {analysisData.universityPattern.shortName} Pattern
              </span>
            )}
            {analysisData.processingTimeMs && (
              <span className="inline-flex items-center gap-1 text-terracotta">
                <Zap className="w-3 h-3" />
                {(analysisData.processingTimeMs / 1000).toFixed(2)}s
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
            Ranked Important Questions
          </h1>
          <p className="text-ink-soft text-sm max-w-2xl leading-relaxed">
            Sorted transparently by historical repetition across your {analysisData.papersAnalyzedCount} uploaded paper(s), marks weightage, and recency. Historical evidence — not a guarantee.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenReview && !analysisData.isDemo && (
            <button
              type="button"
              onClick={onOpenReview}
              className="text-xs bg-sage/50 hover:bg-sage border border-sage-border px-3 py-2 rounded-lg text-forest font-medium flex items-center gap-1.5"
              title="Edit, delete noisy items, or add missed questions"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Review / Edit</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyAll}
            className="text-xs bg-paper-light hover:bg-paper-dark border border-paper-line px-3 py-2 rounded-lg text-ink font-medium flex items-center gap-1.5"
          >
            {copiedAll ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedAll ? 'Copied List' : 'Copy List'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf || filteredQuestions.length === 0}
            className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-3.5 py-2 rounded-lg font-medium flex items-center gap-1.5 shadow-sm disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5 text-mustard" />
            <span>{isExportingPdf ? 'Building PDF...' : 'Download PDF'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadList}
            className="text-xs bg-paper-light hover:bg-paper-dark border border-paper-line px-2.5 py-2 rounded-lg text-ink-soft font-mono"
            title="Download as plain text"
          >
            TXT
          </button>
          <button
            type="button"
            onClick={() => setView && setView('dashboard')}
            className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-3 py-2 rounded-lg text-ink-soft font-medium flex items-center gap-1.5"
          >
            <BarChart3 className="w-3.5 h-3.5 text-forest" />
            <span>Dashboard</span>
          </button>
        </div>
      </div>

      {/* Single-Paper Guidance Banner */}
      {analysisData.papersAnalyzedCount === 1 && !analysisData.isDemo && (
        <div className="bg-sage/30 border border-sage-border p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ink-soft">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
            <span>
              <strong className="text-forest">Single-paper mode:</strong> Rankings are based mainly on marks allocation within this paper. Upload <strong>2–5 past papers</strong> to unlock cross-year exact &amp; rephrased repeat detection.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setView('upload')}
            className="text-forest font-semibold underline shrink-0 self-start sm:self-auto"
          >
            Add more PDFs →
          </button>
        </div>
      )}

      {/* Scanned / Unreadable File Warning */}
      {(analysisData.unreadableFiles?.length > 0 ||
        analysisData.extractionReports?.some((r) => r.scannedPages?.length > 0)) && (
        <div className="bg-mustard-light/70 border border-mustard-border p-3 rounded-xl flex items-start gap-2 text-xs text-ink-soft">
          <AlertCircle className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            {analysisData.extractionReports
              ?.filter((r) => r.scannedPages?.length > 0)
              .map((r, i) => (
                <div key={i}>
                  <strong className="text-ink">{r.file}:</strong> Page(s) {r.scannedPages.join(', ')} appeared scanned/empty.
                </div>
              ))}
            {analysisData.unreadableFiles?.map((u, i) => (
              <div key={`u-${i}`}>
                <strong className="text-ink">{u.file}:</strong> {u.reason}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Priority Pills + Grouping Toggle Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'ALL', label: `All (${questions.length})` },
            { key: 'Tier 1', label: `High Priority · Tier 1 (${tier1Count})` },
            { key: 'Tier 2', label: `Medium · Tier 2 (${tier2Count})` },
            { key: 'Tier 3', label: `Low · Tier 3 (${tier3Count})` }
          ].map((pill) => {
            const active = selectedPriority === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setSelectedPriority(pill.key)}
                className={`px-3.5 py-1.5 rounded-full font-medium border transition-colors ${
                  active
                    ? pill.key === 'Tier 1'
                      ? 'bg-terracotta text-paper-light border-terracotta'
                      : 'bg-forest text-paper-light border-forest'
                    : 'bg-paper-light text-ink-soft border-paper-line hover:border-forest'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1 bg-paper-light border border-paper-line rounded-lg p-1 self-start sm:self-auto">
          <Layers className="w-3.5 h-3.5 text-ink-muted ml-1.5 mr-0.5" />
          {[
            { id: 'none', label: 'Flat' },
            { id: 'unit', label: 'By Unit' },
            { id: 'marks', label: 'By Marks' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setGroupBy(opt.id)}
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors ${
                groupBy === opt.id
                  ? 'bg-forest text-paper-light font-semibold'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-paper-light p-5 rounded-xl border border-paper-line shadow-paper space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search questions by keyword, unit, topic, or PDF filename..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-paper border border-paper-line rounded-lg pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-forest"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-[10px] font-mono font-semibold text-ink-muted uppercase mb-1">
              Unit / Topic
            </label>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-md px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
            >
              <option value="ALL">All Units & Topics</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.number}: {u.name.slice(0, 26)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-mono font-semibold text-ink-muted uppercase mb-1">
              Marks
            </label>
            <select
              value={selectedMarks}
              onChange={(e) => setSelectedMarks(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-md px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
            >
              <option value="ALL">All Marks</option>
              <option value="SHORT">Short (1–4 Marks)</option>
              <option value="MEDIUM">Medium (5–8 Marks)</option>
              <option value="LONG">Long (10+ Marks)</option>
              <option value="UNSPECIFIED">Marks Unspecified</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-mono font-semibold text-ink-muted uppercase mb-1">
              Exam Session
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-md px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
            >
              <option value="ALL">All Sessions</option>
              {paperYears.map((yr, idx) => (
                <option key={idx} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-mono font-semibold text-ink-muted uppercase mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-md px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
            >
              <option value="priority">Priority Score (Highest)</option>
              <option value="recurrence">Frequency / Appearances</option>
              <option value="marks">Marks Allocation</option>
              <option value="year">Most Recent Year</option>
              <option value="unit">Unit / Topic</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-ink-muted pt-2 border-t border-paper-line/60">
          <span>
            Showing <strong className="text-ink font-mono">{filteredQuestions.length}</strong> of{' '}
            {questions.length} question(s)
          </span>
          {(searchTerm ||
            selectedUnit !== 'ALL' ||
            selectedPriority !== 'ALL' ||
            selectedMarks !== 'ALL' ||
            selectedYear !== 'ALL') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedUnit('ALL');
                setSelectedPriority('ALL');
                setSelectedMarks('ALL');
                setSelectedYear('ALL');
              }}
              className="text-terracotta hover:underline font-mono"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Grouped or Flat Questions */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-paper-light p-12 text-center rounded-xl border border-paper-line space-y-3">
          <p className="font-serif text-lg text-ink font-bold">No questions match current filters</p>
          <p className="text-xs text-ink-muted">Try resetting filters or broadening your search.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedSections.map((section) => (
            <div key={section.id} className="space-y-4">
              {section.title && (
                <div className="flex items-center justify-between border-b border-paper-line pb-2">
                  <h2 className="font-serif font-bold text-lg text-forest">{section.title}</h2>
                  <span className="text-xs font-mono text-ink-muted">
                    {section.items.length} question(s)
                  </span>
                </div>
              )}
              <div className="space-y-4">{section.items.map(renderQuestionCard)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
