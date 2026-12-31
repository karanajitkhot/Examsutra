import React, { useState, useMemo } from 'react';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  FileWarning
} from 'lucide-react';
import { reanalyzeQuestions } from '../services/api';

export default function ReviewExtractedModal({
  analysisData,
  onClose,
  onApplyReanalysis
}) {
  const initialRaw = useMemo(() => {
    if (Array.isArray(analysisData?.rawQuestions) && analysisData.rawQuestions.length > 0) {
      return analysisData.rawQuestions.map((q, idx) => ({
        _key: `raw-${idx}`,
        questionNumber: q.questionNumber || `Q${idx + 1}`,
        questionText: q.questionText || '',
        marks: q.marks === null || q.marks === undefined ? '' : String(q.marks),
        year: q.year || '',
        unit: q.unit || '',
        topic: q.topic || '',
        co: q.co || '',
        bl: q.bl || '',
        sourceFile: q.sourceFile || 'Uploaded Paper',
        sourcePage: q.sourcePage || 1,
        extractionConfidence: q.extractionConfidence ?? 0.85
      }));
    }
    return (analysisData?.questions || []).map((q, idx) => ({
      _key: `cur-${idx}`,
      questionNumber: q.originalNumber || q.number || `Q${idx + 1}`,
      questionText: q.text || '',
      marks: q.marks === null || q.marks === undefined ? '' : String(q.marks),
      year: q.years?.[0] || '',
      unit: q.unitName || '',
      topic: q.tags?.[0] || '',
      co: q.co || '',
      bl: q.bl || '',
      sourceFile: q.sourceFile || 'Uploaded Paper',
      sourcePage: q.sourcePage || 1,
      extractionConfidence: q.extractionConfidence ?? 0.85
    }));
  }, [analysisData]);

  const [rows, setRows] = useState(initialRaw);
  const [filterText, setFilterText] = useState('');
  const [filterMode, setFilterMode] = useState('ALL'); // ALL, MISSING_MARKS, MISSING_YEAR, LOW_CONF
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const missingMarksCount = rows.filter((r) => r.marks === '').length;
  const missingYearCount = rows.filter((r) => !String(r.year).trim()).length;

  const visibleRows = useMemo(() => {
    return rows.filter((r) => {
      if (filterMode === 'MISSING_MARKS' && r.marks !== '') return false;
      if (filterMode === 'MISSING_YEAR' && String(r.year).trim() !== '') return false;
      if (filterMode === 'LOW_CONF' && (r.extractionConfidence ?? 1) >= 0.85) return false;
      if (filterText.trim()) {
        const term = filterText.toLowerCase();
        return (
          r.questionText.toLowerCase().includes(term) ||
          r.sourceFile.toLowerCase().includes(term) ||
          r.questionNumber.toLowerCase().includes(term) ||
          r.unit.toLowerCase().includes(term)
        );
      }
      return true;
    });
  }, [rows, filterText, filterMode]);

  const updateRow = (key, field, value) => {
    setRows((prev) => prev.map((r) => (r._key === key ? { ...r, [field]: value } : r)));
  };

  const deleteRow = (key) => {
    setRows((prev) => prev.filter((r) => r._key !== key));
  };

  const addBlankRow = () => {
    const newRow = {
      _key: `manual-${Date.now()}`,
      questionNumber: `Q${rows.length + 1}`,
      questionText: '',
      marks: '',
      year: analysisData?.paperYears?.[0] || '',
      unit: '',
      topic: '',
      co: '',
      bl: '',
      sourceFile: 'Manual Entry',
      sourcePage: 1,
      extractionConfidence: 1
    };
    setRows((prev) => [newRow, ...prev]);
    setFilterMode('ALL');
    setFilterText('');
  };

  const handleApply = async () => {
    setErrorMsg('');
    const valid = rows
      .filter((r) => r.questionText.trim().length >= 5)
      .map((r) => ({
        questionNumber: r.questionNumber,
        questionText: r.questionText.trim(),
        marks: r.marks === '' ? null : Number(r.marks),
        year: r.year.trim() || null,
        unit: r.unit.trim() || null,
        topic: r.topic.trim() || undefined,
        co: r.co.trim() || null,
        bl: r.bl.trim() || null,
        sourceFile: r.sourceFile,
        sourcePage: r.sourcePage,
        extractionConfidence: r.extractionConfidence
      }));

    if (valid.length === 0) {
      setErrorMsg('Please keep at least one valid question (5+ characters) before re-analyzing.');
      return;
    }

    setIsSubmitting(true);
    const res = await reanalyzeQuestions(valid, {
      university: analysisData?.university,
      course: analysisData?.course,
      branch: analysisData?.branch,
      semester: analysisData?.semester,
      subject: analysisData?.name,
      examPattern: analysisData?.examPattern,
      syllabusMapped: analysisData?.syllabusMapped,
      syllabusUnitCount: analysisData?.syllabusUnitCount
    });
    setIsSubmitting(false);

    if (res.success && res.data) {
      onApplyReanalysis({
        ...res.data,
        rawQuestions: res.rawQuestions,
        extractionReports: analysisData?.extractionReports || [],
        unreadableFiles: analysisData?.unreadableFiles || [],
        processingTimeMs: res.processingTimeMs
      });
      onClose();
    } else {
      setErrorMsg(res.error || 'Failed to re-analyze edited questions.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div
        className="bg-paper-light w-full max-w-5xl rounded-2xl border border-paper-line shadow-paper-lift max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-paper-line bg-paper flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-ink-muted">
              <span className="editorial-stamp-forest">REVIEW &amp; QUICK EDIT</span>
              <span>{rows.length} extracted item(s)</span>
              {missingMarksCount > 0 && (
                <span className="text-mustard-dark bg-mustard-light px-2 py-0.5 rounded border border-mustard-border">
                  {missingMarksCount} without marks
                </span>
              )}
              {missingYearCount > 0 && (
                <span className="text-terracotta bg-terracotta-light px-2 py-0.5 rounded border border-terracotta-border">
                  {missingYearCount} without year
                </span>
              )}
            </div>
            <h2 className="text-xl font-serif font-bold text-ink">
              Clean Up Extracted Questions
            </h2>
            <p className="text-xs text-ink-soft">
              Fix typos, fill missing marks/years, remove noisy header lines, or add skipped questions — then click <strong>Apply &amp; Re-Analyze</strong> to refresh all rankings &amp; repeat clusters.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-paper-dark shrink-0"
            aria-label="Close review modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Add Toolbar */}
        <div className="px-5 py-3 border-b border-paper-line bg-paper-light flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Filter by wording, file, Q#..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded-lg pl-8 pr-3 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
              />
            </div>
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
              className="bg-paper border border-paper-line rounded-lg px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
            >
              <option value="ALL">All ({rows.length})</option>
              <option value="MISSING_MARKS">Missing Marks ({missingMarksCount})</option>
              <option value="MISSING_YEAR">Missing Year ({missingYearCount})</option>
              <option value="LOW_CONF">Low Confidence</option>
            </select>
          </div>

          <button
            type="button"
            onClick={addBlankRow}
            className="px-3 py-1.5 rounded-lg bg-sage/50 hover:bg-sage border border-sage-border text-forest font-medium flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Missing Question</span>
          </button>
        </div>

        {/* Extraction Warnings (if any) */}
        {(analysisData?.extractionReports?.some((r) => r.scannedPages?.length > 0) ||
          analysisData?.unreadableFiles?.length > 0) && (
          <div className="mx-5 mt-3 p-3 rounded-lg bg-mustard-light/60 border border-mustard-border text-[11px] text-ink-soft flex items-start gap-2">
            <FileWarning className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              {analysisData?.extractionReports
                ?.filter((r) => r.scannedPages?.length > 0)
                .map((r, i) => (
                  <div key={i}>
                    <strong>{r.file}:</strong> page(s) {r.scannedPages.join(', ')} had little/no selectable text (likely scanned). Add any missed questions manually above.
                  </div>
                ))}
              {analysisData?.unreadableFiles?.map((u, i) => (
                <div key={`u-${i}`}>
                  <strong>{u.file}:</strong> {u.reason}
                </div>
              ))}
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mx-5 mt-3 p-3 rounded-lg bg-terracotta-light border border-terracotta-border text-xs text-terracotta-dark flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Editable Question Rows */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {visibleRows.length === 0 ? (
            <div className="text-center py-10 text-xs text-ink-muted">
              No extracted questions match this filter.
            </div>
          ) : (
            visibleRows.map((row) => (
              <div
                key={row._key}
                className="p-3.5 rounded-xl bg-paper border border-paper-line space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-ink-muted">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={row.questionNumber}
                      onChange={(e) => updateRow(row._key, 'questionNumber', e.target.value)}
                      className="w-20 bg-paper-light border border-paper-line rounded px-2 py-0.5 text-[11px] font-bold text-forest focus:outline-none focus:border-forest"
                      title="Question number"
                    />
                    <span className="truncate max-w-[200px] sm:max-w-xs">
                      {row.sourceFile} · p.{row.sourcePage}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-paper-dark text-ink-soft">
                      {Math.round((row.extractionConfidence ?? 0.85) * 100)}% conf
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRow(row._key)}
                    className="text-ink-muted hover:text-terracotta p-1 flex items-center gap-1"
                    title="Delete noisy or duplicate item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={row.questionText}
                  onChange={(e) => updateRow(row._key, 'questionText', e.target.value)}
                  placeholder="Enter exact question text..."
                  className="w-full bg-paper-light border border-paper-line rounded-lg p-2.5 text-xs text-ink font-sans leading-relaxed focus:outline-none focus:border-forest"
                />

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="Marks (blank=N/A)"
                    value={row.marks}
                    onChange={(e) => updateRow(row._key, 'marks', e.target.value)}
                    className="bg-paper-light border border-paper-line rounded px-2 py-1 text-ink font-mono focus:outline-none focus:border-forest"
                  />
                  <input
                    type="text"
                    placeholder="Year (e.g. 2023 Winter)"
                    value={row.year}
                    onChange={(e) => updateRow(row._key, 'year', e.target.value)}
                    className="bg-paper-light border border-paper-line rounded px-2 py-1 text-ink font-mono focus:outline-none focus:border-forest"
                  />
                  <input
                    type="text"
                    placeholder="Unit (optional)"
                    value={row.unit}
                    onChange={(e) => updateRow(row._key, 'unit', e.target.value)}
                    className="bg-paper-light border border-paper-line rounded px-2 py-1 text-ink focus:outline-none focus:border-forest"
                  />
                  <input
                    type="text"
                    placeholder="CO (e.g. CO1)"
                    value={row.co}
                    onChange={(e) => updateRow(row._key, 'co', e.target.value)}
                    className="bg-paper-light border border-paper-line rounded px-2 py-1 text-ink font-mono focus:outline-none focus:border-forest"
                  />
                  <input
                    type="text"
                    placeholder="BL (e.g. BL2)"
                    value={row.bl}
                    onChange={(e) => updateRow(row._key, 'bl', e.target.value)}
                    className="bg-paper-light border border-paper-line rounded px-2 py-1 text-ink font-mono focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-paper-line bg-paper flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-ink-muted">
            Edits re-run exact repeat matching, conceptual clustering, priority ranking &amp; unit weightage immediately.
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-paper-light hover:bg-paper-dark border border-paper-line text-xs font-medium text-ink-soft"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg bg-forest hover:bg-forest-dark text-paper-light text-xs font-medium flex items-center gap-2 shadow-sm disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Re-Analyzing...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-mustard" />
                  <span>Apply &amp; Re-Analyze ({rows.length})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

