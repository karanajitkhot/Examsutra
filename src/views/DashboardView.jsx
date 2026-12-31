import React from 'react';
import { 
  FileText, 
  BarChart3, 
  PieChart, 
  Clock, 
  Layers, 
  Repeat, 
  HelpCircle, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  TrendingUp,
  Download,
  BookOpen,
  ChevronRight,
  RotateCcw,
  Info,
  Pencil
} from 'lucide-react';

export default function DashboardView({ 
  analysisData, 
  setView, 
  setSelectedQuestion,
  availableSubjects = [],
  currentSubjectId,
  onSelectSubject,
  onClearAnalysis,
  onOpenReview
}) {
  if (!analysisData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-paper-light border border-paper-line flex items-center justify-center mx-auto text-ink-muted shadow-paper">
          <BarChart3 className="w-10 h-10 text-forest" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-bold text-ink">No Analysis Active Yet</h2>
          <p className="text-sm text-ink-soft max-w-md mx-auto leading-relaxed">
            Upload your university previous-year question papers to generate your live analysis, use <strong>Find My PYQs</strong> to locate official PDFs, or explore our pre-indexed demo benchmarks.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={() => setView('upload')}
            className="bg-forest hover:bg-forest-dark text-paper-light px-6 py-3 rounded-xl text-sm font-medium transition-all shadow-paper transform hover:-translate-y-0.5"
          >
            Upload Past Papers Now
          </button>
          {availableSubjects.length > 0 && (
            <button
              onClick={() => onSelectSubject && onSelectSubject(availableSubjects[0].id)}
              className="bg-paper hover:bg-paper-dark border border-paper-line text-ink px-5 py-3 rounded-xl text-sm font-medium transition-colors"
            >
              Explore Sample Demo Benchmark
            </button>
          )}
        </div>
      </div>
    );
  }

  const {
    id,
    name,
    code,
    university,
    course,
    branch,
    semester,
    papersAnalyzedCount,
    paperYears,
    totalQuestionsExtracted,
    uniqueQuestionsCount,
    exactRepeatedCount,
    similarGroupsCount,
    repeatQuestionRatio,
    strategicPreparednessIndex,
    universityPattern,
    syllabusMapped,
    syllabusUnitCount,
    processingTimeMs,
    isDemo = false,
    hasPartialWeightage = false,
    units = [],
    questions = []
  } = analysisData;

  const tier1Questions = questions.filter(q => q.priority === 'Tier 1');
  const tier2Questions = questions.filter(q => q.priority === 'Tier 2');
  const tier3Questions = questions.filter(q => q.priority === 'Tier 3');

  const handleDownloadAnalysisJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysisData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${name.replace(/\s+/g, '_')}_ExamSutra_Analysis.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Live vs Demo Distinction Banner */}
      {isDemo ? (
        <div className="bg-mustard-light/80 border border-mustard-border p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-paper-sm">
          <div className="flex items-center gap-2.5">
            <span className="editorial-stamp text-[10px]">Demo Benchmark Preview</span>
            <span className="text-ink-soft">
              You are currently viewing pre-indexed sample analysis for <strong>{name}</strong>. Real student analyses are generated dynamically from uploaded PDFs.
            </span>
          </div>
          <button
            onClick={() => setView('upload')}
            className="text-forest font-semibold hover:underline flex items-center gap-1 shrink-0 self-start sm:self-auto"
          >
            <span>Upload Your Own Papers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="bg-sage/40 border border-sage-border p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-paper-sm">
        {/* Live Verified header text */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <CheckCircle2 className="w-4 h-4 text-forest shrink-0" />
            <span className="font-serif font-bold text-forest">Live Verified Past Papers Analysis:</span>
            <span className="text-ink-soft">
              Calculated from {papersAnalyzedCount} uploaded PDF paper(s)
              {processingTimeMs ? ` in ${(processingTimeMs / 1000).toFixed(2)}s` : ''}.
              {syllabusMapped ? ` · Mapped to ${syllabusUnitCount} syllabus unit(s).` : ''}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto">
            {onOpenReview && !isDemo && (
              <>
                <button
                  onClick={onOpenReview}
                  className="text-forest hover:underline font-mono text-[11px] flex items-center gap-1 font-semibold"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Review Extracted</span>
                </button>
                <span className="text-paper-line">|</span>
              </>
            )}
            <button
              onClick={handleDownloadAnalysisJson}
              className="text-ink hover:text-forest flex items-center gap-1 font-mono text-[11px] underline underline-offset-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            <span className="text-paper-line">|</span>
            <button
              onClick={onClearAnalysis}
              className="text-terracotta hover:underline font-mono text-[11px] flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Analysis</span>
            </button>
          </div>
        </div>
      )}

      {/* Editorial Header / Subject Banner */}
      <div className="bg-paper-light border border-paper-line rounded-2xl p-6 sm:p-8 shadow-paper space-y-4 relative overflow-hidden">
        
        {/* Decorative corner stitch */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-sage/30 to-transparent pointer-events-none rounded-tr-2xl"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
              <span className="editorial-stamp-forest">{code || 'EXAM'}</span>
              <span>{university}</span>
              {isDemo && <span className="text-terracotta font-semibold">· Sample Dataset</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-ink">
              {name}
            </h1>
            <p className="text-xs sm:text-sm text-ink-soft">
              {course} · {branch} · {semester}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setView('mock')}
              className="bg-forest hover:bg-forest-dark text-paper-light px-4 py-2 rounded-lg text-xs font-medium shadow-sm flex items-center gap-2 transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-mustard" />
              <span>Generate Mock Paper</span>
            </button>
            <button
              onClick={() => setView('questions')}
              className="bg-paper hover:bg-paper-dark text-ink border border-paper-line px-4 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <span>View All Questions</span>
              <ArrowRight className="w-3.5 h-3.5 text-terracotta" />
            </button>
          </div>
        </div>

        {/* Papers Analyzed Tags */}
        <div className="pt-3 border-t border-paper-line/70 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-ink-muted">Exam Sessions Indexed:</span>
          {paperYears?.map((year, i) => (
            <span key={i} className="bg-paper px-2.5 py-0.5 rounded border border-paper-line text-ink-soft font-mono text-[11px]">
              {year}
            </span>
          ))}
          {paperYears?.length === 0 && (
            <span className="text-ink-muted italic">Uploaded session</span>
          )}
        </div>

      </div>

      {/* University Exam Pattern Reference Card (when matched) */}
      {universityPattern && (
        <div className="bg-paper-light border border-sage-border rounded-xl p-4 sm:p-5 shadow-paper-sm space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-serif font-bold text-sm text-forest">
              {universityPattern.shortName} Exam Pattern Reference · {universityPattern.totalMarks} Marks ({universityPattern.duration})
            </div>
            <span className="font-mono text-[10px] text-ink-muted">
              {universityPattern.internalBreakdown}
            </span>
          </div>
          <p className="text-ink-soft leading-relaxed">{universityPattern.structureSummary}</p>
          <p className="text-[11px] font-mono text-ink-muted">
            Passing: {universityPattern.passingCriteria}
          </p>
        </div>
      )}

      {/* Scanned / Partially Unreadable PDF Report Banner */}
      {(analysisData.unreadableFiles?.length > 0 ||
        analysisData.extractionReports?.some((r) => r.scannedPages?.length > 0)) && (
        <div className="bg-mustard-light/70 border border-mustard-border p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-ink-soft">
          <AlertCircle className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
          <div className="space-y-1">
            {analysisData.extractionReports
              ?.filter((r) => r.scannedPages?.length > 0)
              .map((r, i) => (
                <div key={i}>
                  <strong className="text-ink">{r.file}:</strong> Page(s){' '}
                  {r.scannedPages.join(', ')} had little/no selectable text (likely scanned).
                </div>
              ))}
            {analysisData.unreadableFiles?.map((u, i) => (
              <div key={`un-${i}`}>
                <strong className="text-ink">{u.file}:</strong> {u.reason}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Partial Weightage Warning if applicable */}
      {hasPartialWeightage && (
        <div className="bg-mustard-light/60 border border-mustard-border p-3 rounded-lg flex items-start gap-2.5 text-xs text-ink-soft">
          <Info className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
          <span>
            <strong>Note on Historical Weightage:</strong> Some uploaded questions did not declare explicit marks in the text stream. Topic marks distributions are derived from all questions with verifiable marks.
          </span>
        </div>
      )}

      {/* Distinction Between Frequency vs Strategic Preparedness Note */}
      <div className="bg-mustard-light/40 border border-mustard-border/70 p-4 rounded-xl flex items-start gap-3.5 text-xs text-ink-soft">
        <AlertCircle className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-ink font-serif text-sm">Academic Methodology Note: </strong>
          ExamSutra strictly distinguishes <em>Historical Frequency</em> (factual paper appearances across indexed exam sessions) from <em>Strategic Priority</em>. We do not gamble on speculative prediction guarantees; we present empirical curriculum weightage and recurring question archetypes so your revision hours yield maximum mastery.
        </div>
      </div>

      {/* 4 Core Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Stat 1 */}
        <div className="bg-paper-light p-5 rounded-xl border border-paper-line shadow-paper space-y-1">
          <div className="text-[11px] font-mono text-ink-muted uppercase">Papers Analyzed</div>
          <div className="text-3xl font-serif font-bold text-forest">
            {papersAnalyzedCount || 1}
          </div>
          <div className="text-xs text-ink-soft">Indexed examination cycles</div>
        </div>

        {/* Stat 2 */}
        <div className="bg-paper-light p-5 rounded-xl border border-paper-line shadow-paper space-y-1">
          <div className="text-[11px] font-mono text-ink-muted uppercase">Unique Concepts</div>
          <div className="text-3xl font-serif font-bold text-ink">
            {uniqueQuestionsCount || questions.length}
          </div>
          <div className="text-xs text-ink-soft">From {totalQuestionsExtracted || questions.length} raw questions</div>
        </div>

        {/* Stat 3 */}
        <div className="bg-paper-light p-5 rounded-xl border border-paper-line shadow-paper space-y-1">
          <div className="text-[11px] font-mono text-ink-muted uppercase">Exact Repeats</div>
          <div className="text-3xl font-serif font-bold text-terracotta">
            {exactRepeatedCount ?? repeatQuestionRatio ?? '0'}
          </div>
          <div className="text-xs text-ink-soft">
            {typeof similarGroupsCount === 'number'
              ? `${similarGroupsCount} rephrased concept group(s)`
              : `Recurrence: ${repeatQuestionRatio || '0.0%'}`}
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-paper-light p-5 rounded-xl border border-paper-line shadow-paper space-y-1">
          <div className="text-[11px] font-mono text-ink-muted uppercase">Preparedness Index</div>
          <div className="text-3xl font-serif font-bold text-mustard-dark">
            {strategicPreparednessIndex || 85}<span className="text-sm font-sans font-normal text-ink-muted">/100</span>
          </div>
          <div className="text-xs text-ink-soft">Coverage via Tier 1 topics</div>
        </div>

      </div>

      {/* Analytical Breakdown: Topic Weightage & Question Priority Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Topic-Wise Weightage Summary */}
        <div className="lg:col-span-7 bg-paper-light p-6 sm:p-7 rounded-xl border border-paper-line shadow-paper space-y-6">
          <div className="flex items-center justify-between border-b border-paper-line pb-3">
            <div>
              <h2 className="font-serif font-bold text-lg text-ink">Unit-Wise Weightage Matrix</h2>
              <p className="text-xs text-ink-muted">Historical share of examination marks by syllabus unit</p>
            </div>
            <button
              onClick={() => setView('weightage')}
              className="text-xs text-forest hover:underline font-mono flex items-center gap-1"
            >
              <span>Full Details</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-4">
            {units.map((unit) => (
              <div key={unit.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="font-medium text-ink flex items-center gap-2">
                    <span className="font-mono text-[11px] text-ink-muted">{unit.number}</span>
                    <span>{unit.name}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-forest">{unit.marksShare}% Marks</span>
                    <span className="text-ink-muted">({unit.historicalFrequency}% Freq)</span>
                  </div>
                </div>

                {/* Editorial Progress Bar */}
                <div className="w-full bg-paper-dark h-2.5 rounded-full overflow-hidden border border-paper-line flex">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      unit.priority === 'High' ? 'bg-forest' : unit.priority === 'Medium' ? 'bg-mustard' : 'bg-sage-dark'
                    }`}
                    style={{ width: `${Math.min(100, unit.marksShare * 2.5)}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-ink-muted pt-0.5">
                  <span className="truncate max-w-xs">Vital: {unit.vitalTopics?.slice(0, 2).join(', ') || 'Core concepts'}</span>
                  <span className="font-mono text-ink-soft">~{unit.recommendedHours} hrs study</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-paper-line flex items-center justify-between text-xs text-ink-muted">
            <span>Historical observed weightage computed from uploaded examination papers.</span>
          </div>
        </div>

        {/* Right: Priority Distribution & Quick Actions */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Priority Tiers Overview Card */}
          <div className="bg-paper-light p-6 sm:p-7 rounded-xl border border-paper-line shadow-paper space-y-5">
            <div className="border-b border-paper-line pb-3">
              <h2 className="font-serif font-bold text-lg text-ink">Priority Question Tiers</h2>
              <p className="text-xs text-ink-muted">Categorized by recurrence rate and syllabus gravity</p>
            </div>

            <div className="space-y-3">
              
              {/* Tier 1 Card */}
              <div 
                onClick={() => setView('questions')}
                className="p-3.5 rounded-lg bg-paper border border-paper-line hover:border-forest/50 transition-colors cursor-pointer group flex items-start justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="editorial-stamp">Tier 1 · Vital</span>
                    <span className="text-xs font-mono text-terracotta font-semibold">
                      {tier1Questions.length} Questions
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft">
                    Appeared in high proportion of past papers. Mandatory core mastery.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-forest transition-transform group-hover:translate-x-1" />
              </div>

              {/* Tier 2 Card */}
              <div 
                onClick={() => setView('questions')}
                className="p-3.5 rounded-lg bg-paper border border-paper-line hover:border-mustard/60 transition-colors cursor-pointer group flex items-start justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded border border-mustard text-mustard-dark font-semibold">
                      Tier 2 · Frequent
                    </span>
                    <span className="text-xs font-mono text-ink-muted">
                      {tier2Questions.length} Questions
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft">
                    Rotates every 1.5 to 2 exam cycles. Solid marks boost.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-forest transition-transform group-hover:translate-x-1" />
              </div>

              {/* Tier 3 Card */}
              <div 
                onClick={() => setView('questions')}
                className="p-3.5 rounded-lg bg-paper border border-paper-line hover:border-sage-dark transition-colors cursor-pointer group flex items-start justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded border border-ink-muted/30 text-ink-soft">
                      Tier 3 · Rotational
                    </span>
                    <span className="text-xs font-mono text-ink-muted">
                      {tier3Questions.length} Questions
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft">
                    Niche or peripheral syllabus questions asked occasionally.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-forest transition-transform group-hover:translate-x-1" />
              </div>

            </div>
          </div>

          {/* Quick Study Navigation Card */}
          {questions.length > 0 && (
            <div className="bg-sage/40 border border-sage-border p-5 rounded-xl space-y-3">
              <h3 className="font-serif font-bold text-sm text-forest flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Next Recommended Study Step</span>
              </h3>
              <p className="text-xs text-ink-soft leading-relaxed">
                Review the <strong>Model Answer</strong> for the top-priority question: <em>{questions[0]?.text?.slice(0, 70)}...</em>
              </p>
              <div className="pt-1">
                <button
                  onClick={() => {
                    setSelectedQuestion(questions[0]);
                  }}
                  className="w-full bg-forest hover:bg-forest-dark text-paper-light py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Open Master Model Answer ({questions[0]?.number})</span>
                  <ArrowRight className="w-3.5 h-3.5 text-mustard" />
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Featured Questions Table Preview */}
      <div className="bg-paper-light rounded-xl border border-paper-line p-6 sm:p-7 shadow-paper space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-paper-line pb-4">
          <div>
            <h2 className="font-serif font-bold text-lg text-ink">
              Top Ranked Historical Questions ({questions.length})
            </h2>
            <p className="text-xs text-ink-muted">
              Ranked transparently by historical recurrence count, marks weightage, and year spread
            </p>
          </div>

          <button
            onClick={() => setView('questions')}
            className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-3 py-1.5 rounded-lg font-medium text-forest transition-colors self-start sm:self-auto"
          >
            Explore all {questions.length} questions →
          </button>
        </div>

        <div className="space-y-3">
          {questions.slice(0, 8).map((q) => (
            <div
              key={q.id}
              className="p-4 rounded-lg bg-paper border border-paper-line hover:border-forest/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-bold text-forest">{q.number}</span>
                  <span className="editorial-stamp text-[10px]">{q.priority}</span>
                  <span className="font-mono text-ink-muted">
                    · {q.marks !== null && q.marks !== undefined ? `${q.marks} Marks` : 'Marks N/A'}
                  </span>
                  <span className="text-[11px] font-sans text-ink-soft bg-paper-dark px-2 py-0.5 rounded">
                    {q.unitName?.split(':')[0]}
                  </span>
                  <span className="text-[11px] text-terracotta font-mono font-medium">
                    Appeared {q.appearancesCount}x{q.years?.length ? ` (${q.years.join(', ')})` : ''}
                  </span>
                </div>
                <p className="text-sm font-sans text-ink leading-relaxed font-medium">
                  {q.text}
                </p>
                {q.priorityReason && (
                  <p className="text-[11px] text-ink-muted italic">
                    Reason: {q.priorityReason}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSelectedQuestion(q)}
                  className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-3.5 py-1.5 rounded-md font-medium transition-colors flex items-center gap-1"
                >
                  <span>Model Answer</span>
                  <ArrowRight className="w-3 h-3 text-mustard" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
