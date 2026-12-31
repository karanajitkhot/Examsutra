import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Copy, 
  Check, 
  Download, 
  BookOpen, 
  Sparkles, 
  Bookmark, 
  ChevronRight,
  Layers,
  Zap
} from 'lucide-react';
import { downloadRevisionNotePdf } from '../utils/pdfExport';

export default function RevisionNotesView({ analysisData, setView }) {
  if (!analysisData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center mx-auto text-ink-muted">
          <FileText className="w-8 h-8 text-forest" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-ink">No Revision Notes Active</h2>
        <p className="text-sm text-ink-soft max-w-md mx-auto">
          Please upload your previous-year question papers or load our sample benchmark to access revision materials.
        </p>
        <button
          onClick={() => setView('upload')}
          className="bg-forest hover:bg-forest-dark text-paper-light px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Go to Upload Papers
        </button>
      </div>
    );
  }

  const notes = analysisData?.revisionNotes || [];
  const units = analysisData?.units || [];
  const questions = analysisData?.questions || [];

  const [activeNoteId, setActiveNoteId] = useState(notes[0]?.id || 'last-minute');
  const [copied, setCopied] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  useEffect(() => {
    setActiveNoteId('last-minute');
  }, [analysisData?.id]);

  // Synthesize last minute cheat sheet
  const tier1Questions = questions.filter(q => q.priority === 'Tier 1');

  const lastMinuteSheet = {
    id: 'last-minute',
    title: 'Last-Minute High-Yield Cheat Sheet',
    unit: 'All Units',
    category: 'Rapid Recall',
    summary: 'Consolidated summary of all Tier 1 vital topics and mandatory exam keywords.',
    content: `## ⚡ Last-Minute High-Yield Cheat Sheet

### 1. Mandatory Syllabus Anchors (${tier1Questions.length} Vital Topics)
${tier1Questions.map(q => `- **${q.number}: ${q.tags?.[0] || q.unitName}** (${q.marks || 10} Marks, Appeared ${q.appearancesCount}x)\n  ${q.text}`).join('\n\n')}

### 2. High-Yield Unit Focus
${units.slice(0, 3).map(u => `- **${u.number} (${u.name})**: ${u.marksShare}% Historical Marks. Vital concepts: ${u.vitalTopics?.join(', ')}`).join('\n')}

### 3. Golden Examination Presentation Rules
1. **The 3-Sentence Rule**: Always begin every descriptive question with a crisp formal textbook definition before drawing diagrams.
2. **Formula Box**: In numerical or algorithmic derivations, draw a distinct box around final equations and state all assumed variable names.
3. **Margin Annotations**: Clearly number sub-parts ((a), (b), (i)) and write final answers with appropriate physical or computational units.`
  };

  const allModules = [lastMinuteSheet, ...notes];
  const activeNote = allModules.find(n => n.id === activeNoteId) || allModules[0];

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    if (!activeNote) return;
    navigator.clipboard.writeText(`${activeNote.title}\n\n${activeNote.content}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!activeNote) return;
    setIsExportingPdf(true);
    try {
      await downloadRevisionNotePdf(activeNote, analysisData);
    } catch (err) {
      console.error('[ExamSutra PDF] Failed to export Revision Note:', err);
      alert('Could not generate Revision Note PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Editorial Header */}
      <div className="space-y-2 border-b border-paper-line pb-6">
        <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
          <span className="editorial-stamp-forest">HIGH-YIELD REVISION SUITE</span>
          <span>{analysisData?.name || 'Curriculum Subject'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
          Revision Notes & Formula Sheets
        </h1>
        <p className="text-ink-soft text-sm sm:text-base max-w-2xl leading-relaxed">
          Condensed formula sheets, comparison tables, and golden exam rules designed for last-minute review. Formatted with academic margins ready for print or export.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Note Selection Column */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-mono font-semibold text-ink-muted uppercase tracking-wider mb-2">
            Curated Revision Modules ({allModules.length})
          </div>

          <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
            {allModules.map((n) => {
              const isSelected = n.id === activeNote?.id;
              const isSpecial = n.id === 'last-minute';

              return (
                <div
                  key={n.id}
                  onClick={() => setActiveNoteId(n.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer text-left space-y-2 ${
                    isSelected
                      ? 'bg-paper-light border-forest shadow-paper ring-1 ring-forest/20'
                      : isSpecial
                      ? 'bg-mustard-light/40 border-mustard-border hover:bg-mustard-light'
                      : 'bg-paper border-paper-line hover:border-forest/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-forest font-semibold flex items-center gap-1">
                      {isSpecial && <Zap className="w-3 h-3 text-terracotta" />}
                      <span>{n.unit}</span>
                    </span>
                    <span className="text-ink-muted bg-paper-dark px-2 py-0.5 rounded text-[10px]">
                      {n.category}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-sm text-ink leading-snug">
                    {n.title}
                  </h3>

                  <p className="text-xs text-ink-soft line-clamp-2">
                    {n.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Note Editorial Sheet */}
        {activeNote && (
          <div className="lg:col-span-8 bg-paper-light rounded-xl border border-paper-line p-6 sm:p-8 shadow-paper space-y-6">
            
            {/* Header and Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-paper-line pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
                  <span className="editorial-stamp text-[10px]">{activeNote.unit}</span>
                  <span>{activeNote.category}</span>
                </div>
                <h2 className="text-2xl font-serif font-bold text-ink">
                  {activeNote.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleDownload}
                  disabled={isExportingPdf}
                  className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-60"
                  title="Download revision note as PDF"
                >
                  <Download className="w-3.5 h-3.5 text-mustard" />
                  <span>{isExportingPdf ? 'Building...' : 'Download PDF'}</span>
                </button>

                <button
                  onClick={handleCopy}
                  className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-3 py-1.5 rounded-lg text-ink-soft flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-mustard" />
                  <span>Print Sheet</span>
                </button>
              </div>
            </div>

            {/* Note Content (Ruled Academic Styling) */}
            <div className="bg-paper p-6 sm:p-8 rounded-xl border border-paper-line shadow-inner space-y-4">
              <div className="text-xs font-mono text-ink-muted uppercase border-b border-paper-line/70 pb-2 flex items-center justify-between">
                <span>EXAMSUTRA HIGH-YIELD DIGEST</span>
                <span>PREPARATION REFERENCE</span>
              </div>

              <div className="prose prose-stone max-w-none text-ink text-sm sm:text-base leading-relaxed whitespace-pre-line font-sans">
                {activeNote.content}
              </div>

              <div className="pt-4 border-t border-paper-line/70 flex items-center justify-between text-xs font-mono text-ink-muted">
                <span>{analysisData.name} · {analysisData.university}</span>
                <span>Page 1 of 1</span>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
