import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Copy, 
  Check, 
  BookOpen, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  Tag, 
  HelpCircle,
  Download,
  Share2,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { fetchModelAnswer } from '../services/api';
import { downloadModelAnswerPdf } from '../utils/pdfExport';

export default function ModelAnswerModal({ question, analysisData = {}, onClose }) {
  if (!question) return null;

  const [activeTab, setActiveTab] = useState('medium'); // short, medium, detailed, custom
  const [customLength, setCustomLength] = useState('4 Marks (~180 words)');
  const [copied, setCopied] = useState(false);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiNotice, setAiNotice] = useState('');
  const [model, setModel] = useState(question.modelAnswer || {
    shortAnswer: "Model answer structured based on university syllabus standards.",
    mediumAnswer: "Standard university model answer.",
    detailedAnswer: "Full comprehensive academic response.",
    customAnswer: "",
    keywords: ['Key Concept', 'Definition', 'Operational Criteria'],
    examinerChecklist: ['Ensure clear definitions', 'Provide diagrams wherever applicable'],
    diagramSuggestion: "Draw standard block diagram with labeled arrows."
  });
  const [isAiGenerated, setIsAiGenerated] = useState(Boolean(question.isAiGenerated));
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleElaborateWithAi = async () => {
    setIsLoadingAi(true);
    setAiNotice('');
    try {
      const result = await fetchModelAnswer(
        question,
        analysisData,
        activeTab,
        activeTab === 'custom' ? customLength : ''
      );
      if (result && result.modelAnswer) {
        setModel(result.modelAnswer);
        setIsAiGenerated(Boolean(result.isAiGenerated));
      }
      if (result && !result.isAiGenerated && result.aiMessage) {
        setAiNotice(result.aiMessage);
      }
    } catch (e) {
      console.warn('Failed to elaborate answer:', e);
      setAiNotice('Unable to generate AI answer right now. Showing blueprint.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleCopy = () => {
    let contentToCopy = `Question: ${question.number} - ${question.text}\nAllocated Marks: ${question.marks ?? 'N/A'}\n\n`;
    if (activeTab === 'short') contentToCopy += `Short Answer:\n${model.shortAnswer}\n\n`;
    if (activeTab === 'medium') contentToCopy += `Standard Answer:\n${model.mediumAnswer}\n\n`;
    if (activeTab === 'detailed') contentToCopy += `Comprehensive Blueprint:\n${model.detailedAnswer}\n\n`;
    if (activeTab === 'custom') contentToCopy += `Custom Answer (${customLength}):\n${model.customAnswer || 'Click Elaborate with AI to generate.'}\n\n`;
    if (model.keywords?.length) contentToCopy += `Keywords: ${model.keywords.join(', ')}\n\n`;
    if (model.examinerChecklist?.length) contentToCopy += `Examiner Checklist:\n${model.examinerChecklist.map(c => `- ${c}`).join('\n')}\n`;

    navigator.clipboard.writeText(contentToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadAnswerSheet = async () => {
    setIsExportingPdf(true);
    try {
      await downloadModelAnswerPdf(question, model, analysisData, isAiGenerated);
    } catch (err) {
      console.error('[ExamSutra PDF] Failed to export Model Answer:', err);
      alert('Could not generate Answer Sheet PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6 transition-all">
      <div 
        className="bg-paper-light w-full max-w-4xl rounded-2xl border border-paper-line shadow-paper-lift max-h-[94vh] sm:max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-paper-line bg-paper/80 flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-forest bg-paper-light px-2.5 py-0.5 rounded border border-paper-line">
                {question.number}
              </span>
              <span className="editorial-stamp text-[10px]">
                {question.priority}
              </span>
              <span className="font-mono text-ink-muted">
                {question.marks !== null && question.marks !== undefined ? `${question.marks} Marks` : 'Marks N/A'}
              </span>
              <span className="text-ink-soft bg-paper-light px-2 py-0.5 rounded border border-paper-line">
                {question.unitName}
              </span>
              <span className="text-terracotta font-mono font-medium text-[11px]">
                Appeared {question.appearancesCount}x{question.years?.length ? ` (${question.years.join(', ')})` : ''}
              </span>

              {/* Source vs AI distinction pill */}
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 ${
                isAiGenerated
                  ? 'bg-sage/40 text-forest border-sage-border'
                  : 'bg-paper text-ink-muted border-paper-line'
              }`}>
                <Cpu className="w-3 h-3" />
                <span>{isAiGenerated ? 'Gemini AI Elaborated' : 'Academic Blueprint Engine'}</span>
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-ink leading-snug pt-1">
              {question.text}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-paper-dark transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Answer Level Selector Tabs & Actions */}
        <div className="px-4 sm:px-6 pt-3 border-b border-paper-line bg-paper-light flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setActiveTab('short')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-medium font-mono transition-colors border-b-2 ${
                activeTab === 'short'
                  ? 'border-forest text-forest bg-paper font-semibold'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Short Answer (2–3M)
            </button>

            <button
              onClick={() => setActiveTab('medium')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-medium font-mono transition-colors border-b-2 ${
                activeTab === 'medium'
                  ? 'border-forest text-forest bg-paper font-semibold'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Standard 5–8M Answer
            </button>

            <button
              onClick={() => setActiveTab('detailed')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-medium font-mono transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'detailed'
                  ? 'border-forest text-forest bg-paper font-semibold'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              10–15M Blueprint
            </button>

            <button
              onClick={() => setActiveTab('custom')}
              className={`px-3 py-1.5 rounded-t-lg text-xs font-medium font-mono transition-colors border-b-2 whitespace-nowrap ${
                activeTab === 'custom'
                  ? 'border-forest text-forest bg-paper font-semibold'
                  : 'border-transparent text-ink-muted hover:text-ink'
              }`}
            >
              Custom Length
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pb-2">
            <button
              onClick={handleElaborateWithAi}
              disabled={isLoadingAi}
              className="text-xs bg-sage/60 hover:bg-sage border border-sage-border px-2.5 py-1 rounded text-forest flex items-center gap-1 transition-colors font-medium disabled:opacity-50"
              title="Request Gemini to generate a live customized answer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAi ? 'animate-spin' : ''}`} />
              <span>{isLoadingAi ? 'Elaborating...' : 'Elaborate with AI'}</span>
            </button>

            <button
              onClick={handleDownloadAnswerSheet}
              disabled={isExportingPdf}
              className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-2.5 py-1 rounded flex items-center gap-1 transition-colors disabled:opacity-60"
              title="Download answer sheet as PDF"
            >
              <Download className="w-3.5 h-3.5 text-mustard" />
              <span>{isExportingPdf ? 'PDF...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={handleCopy}
              className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-2.5 py-1 rounded text-ink-soft flex items-center gap-1 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-2.5 py-1 rounded text-ink-soft flex items-center gap-1 transition-colors"
              title="Print formatted answer card"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-ink font-sans">
          
          {/* Honest AI Status / Error Notice */}
          {aiNotice && (
            <div className="p-3 rounded-lg bg-mustard-light/70 border border-mustard-border text-xs text-ink-soft">
              <strong className="text-ink">AI Status: </strong>
              {aiNotice}
            </div>
          )}

          {/* Custom Length Control */}
          {activeTab === 'custom' && (
            <div className="p-3 rounded-lg bg-paper border border-paper-line flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
              <span className="font-mono text-ink-muted shrink-0">Target length:</span>
              <input
                type="text"
                value={customLength}
                onChange={(e) => setCustomLength(e.target.value)}
                placeholder="e.g. 4 Marks (~180 words) or 6 bullet points"
                className="flex-1 bg-paper-light border border-paper-line rounded px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:border-forest"
              />
              <button
                type="button"
                onClick={handleElaborateWithAi}
                disabled={isLoadingAi}
                className="px-3 py-1.5 rounded bg-forest hover:bg-forest-dark text-paper-light text-xs font-medium shrink-0 disabled:opacity-60"
              >
                {isLoadingAi ? 'Generating...' : 'Generate'}
              </button>
            </div>
          )}

          {/* Main Answer Text */}
          <div className="bg-paper p-5 sm:p-6 rounded-xl border border-paper-line space-y-3 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-ink-muted uppercase tracking-wider">
              <span>
                {activeTab === 'short' && 'Quick Revision Summary (2–3 Marks)'}
                {activeTab === 'medium' && 'Structured University Response (5–8 Marks)'}
                {activeTab === 'detailed' && 'Comprehensive Academic Blueprint (10–15 Marks)'}
                {activeTab === 'custom' && `Custom Length (${customLength || 'Specified'})`}
              </span>
              <span className="text-[10px] text-forest lowercase">calibrated to {analysisData?.university || 'University'} standards</span>
            </div>

            <div className="prose prose-stone max-w-none text-ink leading-relaxed whitespace-pre-line font-sans">
              {activeTab === 'short' && model.shortAnswer}
              {activeTab === 'medium' && model.mediumAnswer}
              {activeTab === 'detailed' && model.detailedAnswer}
              {activeTab === 'custom' &&
                (model.customAnswer ||
                  'Enter your desired answer length above (for example "4 Marks" or "250 words") and click Generate. Requires GEMINI_API_KEY in backend .env.')}
            </div>
          </div>

          {/* Keywords & Marking Scheme Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Keywords */}
            <div className="bg-mustard-light/50 border border-mustard-border p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 font-serif font-bold text-xs text-mustard-dark">
                <Tag className="w-3.5 h-3.5" />
                <span>Mandatory Examiner Keywords</span>
              </div>
              <p className="text-[11px] text-ink-muted">
                Include these specific academic terms to secure full marks:
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {model.keywords?.map((kw, i) => (
                  <span
                    key={i}
                    className="bg-paper text-ink font-mono text-xs px-2 py-0.5 rounded border border-mustard-border/60"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Examiner Checklist */}
            <div className="bg-sage/40 border border-sage-border p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 font-serif font-bold text-xs text-forest">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Evaluation Checklist</span>
              </div>
              <p className="text-[11px] text-ink-muted">
                What university professors look for when grading:
              </p>
              <ul className="space-y-1.5 text-xs text-ink-soft pt-1">
                {model.examinerChecklist?.map((item, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-forest mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Diagram Suggestions */}
          {model.diagramSuggestion && (
            <div className="bg-paper-light border border-paper-line p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 font-serif font-bold text-xs text-terracotta">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Recommended Exam Diagram / Schematic</span>
              </div>
              <p className="text-xs text-ink-soft leading-relaxed italic font-serif">
                "{model.diagramSuggestion}"
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-paper-line bg-paper flex items-center justify-between text-xs text-ink-muted">
          <span>Free Academic Resource · ExamSutra</span>
          <button
            onClick={onClose}
            className="bg-forest hover:bg-forest-dark text-paper-light px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
          >
            Done Reading
          </button>
        </div>

      </div>
    </div>
  );
}
