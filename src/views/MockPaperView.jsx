import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  Clock, 
  Printer, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  RotateCcw, 
  Play, 
  Pause, 
  Award, 
  BookOpen, 
  ArrowRight, 
  Eye, 
  EyeOff,
  Download,
  Sliders,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { generateMockPaper } from '../services/api';
import { downloadMockPaperPdf } from '../utils/pdfExport';

export default function MockPaperView({ analysisData, setSelectedQuestion, setView }) {
  const defaultMarks = analysisData?.universityPattern?.totalMarks || 100;
  const defaultHours = parseFloat(analysisData?.universityPattern?.duration) || 3;
  const [totalMarks, setTotalMarks] = useState(defaultMarks);
  const [durationHours, setDurationHours] = useState(defaultHours);
  const [difficulty, setDifficulty] = useState('Standard University');
  const [questionCount, setQuestionCount] = useState(10);
  const [mockError, setMockError] = useState('');
  const [selectedUnits, setSelectedUnits] = useState(
    analysisData?.units?.map(u => u.id) || ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5']
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPaper, setGeneratedPaper] = useState(null);

  // Live Exam Mode State
  const [timerSeconds, setTimerSeconds] = useState(3 * 3600);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [userNotes, setUserNotes] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const units = analysisData?.units || [
    { id: 'unit-1', name: 'Unit I: Core Architecture' },
    { id: 'unit-2', name: 'Unit II: Primary Mechanics' },
    { id: 'unit-3', name: 'Unit III: Synchronization & Invariants' },
    { id: 'unit-4', name: 'Unit IV: Memory & Hierarchies' },
    { id: 'unit-5', name: 'Unit V: Systems & Optimization' },
  ];

  // Sync selected units & university pattern defaults if analysisData updates
  useEffect(() => {
    if (analysisData?.units?.length > 0) {
      setSelectedUnits(analysisData.units.map(u => u.id));
    }
    if (analysisData?.universityPattern?.totalMarks) {
      setTotalMarks(analysisData.universityPattern.totalMarks);
    }
    if (analysisData?.universityPattern?.duration) {
      const hrs = parseFloat(analysisData.universityPattern.duration);
      if (!Number.isNaN(hrs)) setDurationHours(hrs);
    }
  }, [analysisData]);

  // Timer countdown
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      alert('Examination time has expired!');
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setMockError('');
    try {
      const result = await generateMockPaper({
        university: analysisData?.university || 'State University',
        subject: analysisData?.name || 'Curriculum Subject',
        code: analysisData?.code || 'EXAM-PAPER',
        totalMarks,
        duration: `${durationHours} Hours`,
        units: selectedUnits,
        difficulty,
        syllabusSummary: analysisData?.syllabusSummary || '',
        questionsSample: analysisData?.questions || []
      });

      setGeneratedPaper(result);
      setTimerSeconds(durationHours * 3600);
      setIsTimerRunning(false);
      setIsCompleted(false);
    } catch (e) {
      console.warn('Error generating mock paper:', e);
      setMockError(e.message || 'Could not reach backend to generate mock paper. Please ensure server is running.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinishAttempt = () => {
    setIsTimerRunning(false);
    setIsCompleted(true);
    setShowAnswerKey(true);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPaper = async () => {
    if (!generatedPaper) return;
    setIsExportingPdf(true);
    try {
      await downloadMockPaperPdf(generatedPaper, analysisData);
    } catch (err) {
      console.error('[ExamSutra PDF] Failed to export Mock Paper:', err);
      alert('Could not generate Mock Paper PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  if (!analysisData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center mx-auto text-ink-muted">
          <FileCheck className="w-8 h-8 text-forest" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-ink">Upload Papers to Calibrate Mock Generator</h2>
        <p className="text-sm text-ink-soft max-w-md mx-auto">
          ExamSutra builds practice papers modeled on historical exam patterns extracted from your syllabus papers.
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Editorial Header */}
      <div className="space-y-2 border-b border-paper-line pb-6 no-print">
        <div className="flex items-center gap-2 text-xs font-mono text-ink-muted">
          <span className="editorial-stamp-forest">SIMULATION & ATTEMPT SUITE</span>
          <span>{analysisData?.name || 'Operating Systems'}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
          Mock Examination Paper Generator
        </h1>
        <p className="text-ink-soft text-sm sm:text-base max-w-2xl leading-relaxed">
          Configure an authentic university question paper calibrated to historical mark allocations. Attempt under real exam timing or print for physical practice.
        </p>
      </div>

      {/* Generator Configuration Card */}
      {!generatedPaper && (
        <div className="bg-paper-light rounded-xl border border-paper-line p-6 sm:p-8 shadow-paper space-y-6">
          <div className="flex items-center justify-between border-b border-paper-line pb-3">
            <div>
              <h2 className="font-serif font-bold text-xl text-ink">
                Paper Parameters & Pattern
              </h2>
              <p className="text-xs text-ink-muted">Tailor the simulation to your university's examination standard</p>
            </div>
            <span className="editorial-stamp text-[10px]">
              {analysisData?.name}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
            {/* Marks */}
            <div className="space-y-1.5">
              <label className="block font-mono font-semibold text-ink uppercase text-[11px]">
                Maximum Marks
              </label>
              <select
                value={totalMarks}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
              >
                <option value={100}>100 Marks (Standard / VTU / Anna)</option>
                <option value={80}>80 Marks (Mumbai Univ / Dr. BAMU / SGBAU)</option>
                <option value={75}>75 Marks (JNTU / Select Schemes)</option>
                <option value={70}>70 Marks (SPPU / Shivaji / RTMNU / AKTU)</option>
                <option value={60}>60 Marks (DBATU Lonere ESE)</option>
                <option value={50}>50 Marks (Mid-Term / Internal)</option>
                <option value={30}>30 Marks (SPPU In-Sem)</option>
              </select>
            </div>

            {/* Duration */}
            <div className="space-y-1.5">
              <label className="block font-mono font-semibold text-ink uppercase text-[11px]">
                Examination Duration
              </label>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
              >
                <option value={3}>3 Hours (180 Minutes)</option>
                <option value={2.5}>2.5 Hours (SPPU End-Sem)</option>
                <option value={2}>2 Hours (120 Minutes)</option>
                <option value={1.5}>1.5 Hours (90 Minutes)</option>
                <option value={1}>1 Hour (SPPU In-Sem)</option>
              </select>
            </div>

            {/* Difficulty Level */}
            <div className="space-y-1.5">
              <label className="block font-mono font-semibold text-ink uppercase text-[11px]">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
              >
                <option value="Standard University">Standard University Pattern</option>
                <option value="Analytical & Problems">Analytical & Numerical Focus</option>
                <option value="High-Yield Repetition">High-Yield Repetition Benchmark</option>
              </select>
            </div>
          </div>

          {/* Unit selection checklist */}
          <div className="space-y-2 pt-2">
            <label className="block font-mono font-semibold text-ink uppercase text-[11px]">
              Include Syllabus Units in Question Pool
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
              {units.map((u) => {
                const checked = selectedUnits.includes(u.id);
                return (
                  <label
                    key={u.id}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked ? 'bg-sage/40 border-forest text-forest font-medium' : 'bg-paper border-paper-line text-ink-soft'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        if (checked) {
                          setSelectedUnits(selectedUnits.filter(id => id !== u.id));
                        } else {
                          setSelectedUnits([...selectedUnits, u.id]);
                        }
                      }}
                      className="rounded text-forest focus:ring-forest"
                    />
                    <span className="truncate">{u.number || ''}: {u.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {mockError && (
            <div className="p-3 bg-terracotta-light border border-terracotta-border text-terracotta-dark text-xs rounded-lg">
              {mockError}
            </div>
          )}

          {/* Generate Button */}
          <div className="pt-4 border-t border-paper-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">
              Models questions after observed historical mark structures.
            </span>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="bg-forest hover:bg-forest-dark text-paper-light px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 shadow-paper transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-paper-light border-t-transparent rounded-full animate-spin"></div>
                  <span>Composing Practice Paper...</span>
                </>
              ) : (
                <>
                  <span>Generate Examination Paper</span>
                  <ArrowRight className="w-4 h-4 text-mustard" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Generated Examination Paper View */}
      {generatedPaper && (
        <div className="space-y-6">
          
          {/* Live Attempt Control Toolbar */}
          <div className="bg-paper-light border border-paper-line p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-paper no-print">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-paper px-3 py-1.5 rounded-lg border border-paper-line font-mono text-base font-bold text-forest">
                <Clock className="w-4 h-4 text-terracotta" />
                <span>{formatTimer(timerSeconds)}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                  className="p-2 rounded-lg bg-paper hover:bg-paper-dark border border-paper-line text-xs font-mono text-ink flex items-center gap-1"
                  title={isTimerRunning ? 'Pause examination timer' : 'Start examination timer'}
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5 text-terracotta" /> : <Play className="w-3.5 h-3.5 text-forest" />}
                  <span>{isTimerRunning ? 'Pause' : 'Start Timer'}</span>
                </button>
                <button
                  onClick={() => setTimerSeconds(durationHours * 3600)}
                  className="p-2 rounded-lg bg-paper hover:bg-paper-dark border border-paper-line text-xs font-mono text-ink-muted"
                  title="Reset timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowAnswerKey(!showAnswerKey)}
                className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-3 py-2 rounded-lg text-ink font-medium flex items-center gap-1.5"
              >
                {showAnswerKey ? <EyeOff className="w-3.5 h-3.5 text-terracotta" /> : <Eye className="w-3.5 h-3.5 text-forest" />}
                <span>{showAnswerKey ? 'Hide Answer Key' : 'Reveal Answer Key'}</span>
              </button>

              <button
                onClick={handleDownloadPaper}
                disabled={isExportingPdf}
                className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-3 py-2 rounded-lg font-medium flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                title="Download formatted PDF question paper"
              >
                <Download className="w-3.5 h-3.5 text-mustard" />
                <span>{isExportingPdf ? 'Building PDF...' : 'Download PDF'}</span>
              </button>

              <button
                onClick={handlePrint}
                className="text-xs bg-paper hover:bg-paper-dark border border-paper-line px-3 py-2 rounded-lg text-ink font-medium flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5 text-forest" />
                <span>Print</span>
              </button>

              <button
                onClick={handleFinishAttempt}
                className="text-xs bg-forest hover:bg-forest-dark text-paper-light px-4 py-2 rounded-lg font-medium flex items-center gap-1.5 shadow-sm"
              >
                <Award className="w-3.5 h-3.5 text-mustard" />
                <span>Finish & Review</span>
              </button>

              <button
                onClick={() => setGeneratedPaper(null)}
                className="text-xs text-ink-muted hover:text-terracotta underline font-mono ml-2"
              >
                Configure New
              </button>
            </div>
          </div>

          {/* Authentic Examination Paper Sheet */}
          <div className="bg-paper-light rounded-xl border border-paper-line p-5 sm:p-10 shadow-paper-lg space-y-6 sm:space-y-8 paper-card">
            
            {/* Official University Header */}
            <div className="text-center space-y-2 border-b-2 border-ink pb-6">
              <div className="text-[11px] font-mono tracking-widest uppercase text-ink-muted">
                EXAMINATION PAPER CODE: {generatedPaper.code || 'EXAM-301'} · {analysisData.course || 'DEGREE COURSE'}
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink uppercase tracking-wide">
                {generatedPaper.university}
              </h2>
              <div className="text-sm font-serif font-bold text-forest">
                {generatedPaper.title}
              </div>

              <div className="pt-3 flex items-center justify-between text-xs font-mono border-t border-paper-line text-ink-soft">
                <span>TIME ALLOWED: {generatedPaper.duration}</span>
                <span>MAXIMUM MARKS: {generatedPaper.totalMarks}</span>
              </div>
            </div>

            {/* Pattern & AI Source Note */}
            {(generatedPaper.patternNote || generatedPaper.aiMessage || generatedPaper.isAiGenerated) && (
              <div className={`border p-3 rounded-lg text-xs text-ink-soft no-print space-y-1 ${
                generatedPaper.isAiGenerated
                  ? 'bg-sage/40 border-sage-border'
                  : 'bg-mustard-light/60 border-mustard-border'
              }`}>
                <div>
                  <strong className={generatedPaper.isAiGenerated ? 'text-forest' : 'text-ink'}>
                    {generatedPaper.isAiGenerated ? 'AI-Generated Original Paper: ' : 'Pattern Note (Non-AI Pool): '}
                  </strong>
                  {generatedPaper.isAiGenerated
                    ? `Fresh practice questions generated by Gemini matching your ${analysisData?.universityPattern?.shortName || 'selected'} paper pattern.`
                    : generatedPaper.patternNote}
                </div>
                {!generatedPaper.isAiGenerated && generatedPaper.aiMessage && (
                  <div className="text-[11px] font-mono text-ink-muted">
                    AI Status: {generatedPaper.aiMessage}
                  </div>
                )}
              </div>
            )}

            {/* General Instructions Box */}
            <div className="bg-paper p-4 rounded-lg border border-paper-line text-xs text-ink-soft space-y-1.5">
              <div className="font-mono font-semibold uppercase text-ink text-[11px]">
                General Examination Instructions:
              </div>
              <ul className="list-decimal list-inside space-y-1 text-ink-soft">
                {generatedPaper.instructions?.map((inst, i) => (
                  <li key={i}>{inst}</li>
                ))}
              </ul>
            </div>

            {/* Paper Sections */}
            <div className="space-y-8">
              {generatedPaper.sections?.map((section, sIdx) => (
                <div key={sIdx} className="space-y-4">
                  
                  {/* Section Title Header */}
                  <div className="border-b border-paper-line pb-2 flex items-baseline justify-between">
                    <h3 className="font-serif font-bold text-base text-ink uppercase tracking-wider">
                      {section.name}
                    </h3>
                    <span className="text-xs font-mono text-ink-muted">
                      [{section.totalSectionMarks} Marks]
                    </span>
                  </div>

                  {/* Section Questions */}
                  <div className="space-y-4">
                    {section.questions?.map((qText, qIdx) => {
                      const qNumber = sIdx === 0 ? `Q.${qIdx + 1}` : sIdx === 1 ? `Q.${qIdx + 6}` : `Q.${qIdx + 9}`;

                      return (
                        <div key={qIdx} className="p-4 rounded-lg bg-paper border border-paper-line space-y-2">
                          <div className="flex items-start justify-between gap-4">
                            <div className="text-sm font-sans font-medium text-ink leading-relaxed">
                              <span className="font-mono font-bold mr-2 text-forest">{qNumber}.</span>
                              {qText}
                            </div>
                            <span className="text-xs font-mono text-ink-muted shrink-0">
                              [{section.marksPerQuestion} Marks]
                            </span>
                          </div>

                          {/* Scratchpad Note during attempt */}
                          <div className="pt-2 no-print">
                            <textarea
                              rows={2}
                              placeholder="Write rough steps, outline points or working notes here..."
                              value={userNotes[`${sIdx}-${qIdx}`] || ''}
                              onChange={(e) => setUserNotes({ ...userNotes, [`${sIdx}-${qIdx}`]: e.target.value })}
                              className="w-full bg-paper-light border border-paper-line rounded p-2 text-xs text-ink font-mono focus:outline-none focus:border-forest"
                            />
                          </div>

                          {/* Answer Key Reveal */}
                          {showAnswerKey && (
                            <div className="p-3 bg-sage/40 rounded border border-sage-border text-xs text-ink-soft space-y-1 animate-fadeIn no-print">
                              <div className="font-serif font-bold text-forest text-[11px] flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Key Points to Include:</span>
                              </div>
                              <p className="text-[11px] leading-relaxed">
                                State textbook definition clearly, present formal operational flow, and provide labeled schematics/matrices for full marks.
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                </div>
              ))}
            </div>

            {/* Paper End Mark */}
            <div className="text-center pt-8 border-t border-paper-line text-xs font-mono text-ink-muted uppercase tracking-widest">
              — END OF EXAMINATION QUESTION PAPER —
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
