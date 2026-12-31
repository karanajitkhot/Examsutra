import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  AlertCircle,
  ArrowRight,
  BookOpen,
  FileCheck,
  Info,
  Clock,
  Award,
  CheckCircle2,
  Zap,
  GraduationCap
} from 'lucide-react';
import { analyzePapers } from '../services/api';
import FindMyPyqsCard from '../components/FindMyPyqsCard';
import {
  UNIVERSITY_PATTERNS,
  CUSTOM_UNIVERSITY_OPTION,
  findUniversityPattern
} from '../data/universityPatterns';

export default function UploadView({
  setView,
  setAnalysisData,
  loadSampleSubject,
  availableSubjects = [],
  currentSubjectId
}) {
  // Curriculum Metadata (no permanent hardcoded subject!)
  const [university, setUniversity] = useState('Auto-detect from PDF');
  const [customUniversity, setCustomUniversity] = useState('');
  const [course, setCourse] = useState('B.Tech / B.E.');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('Semester 5');
  const [subject, setSubject] = useState('');
  const [examPattern, setExamPattern] = useState('');
  const [syllabusFile, setSyllabusFile] = useState(null);
  const [goStraightToImportant, setGoStraightToImportant] = useState(true);

  // File Upload State
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatusText, setAnalysisStatusText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [unreadableReports, setUnreadableReports] = useState([]);

  const fileInputRef = useRef(null);
  const syllabusInputRef = useRef(null);
  const subjectInputRef = useRef(null);

  const maharashtraUniversities = UNIVERSITY_PATTERNS.filter(
    (u) => u.region === 'Maharashtra'
  );
  const nationalUniversities = UNIVERSITY_PATTERNS.filter(
    (u) => u.region !== 'Maharashtra'
  );

  const selectedPattern =
    university !== 'Auto-detect from PDF' && university !== CUSTOM_UNIVERSITY_OPTION
      ? findUniversityPattern(university)
      : null;

  const handleUniversitySelect = (value) => {
    setUniversity(value);
    const matched = findUniversityPattern(value);
    if (matched) {
      setExamPattern(matched.defaultExamPattern);
    } else if (value === 'Auto-detect from PDF' || value === CUSTOM_UNIVERSITY_OPTION) {
      setExamPattern('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
    e.target.value = '';
  };

  const handleSyllabusChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        setSyllabusFile(file);
        setErrorMessage('');
      } else {
        setErrorMessage('Syllabus file must be in PDF format.');
      }
    }
    e.target.value = '';
  };

  const addFiles = (newFiles) => {
    setErrorMessage('');
    setUnreadableReports([]);
    const validPdfs = newFiles.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );

    if (validPdfs.length !== newFiles.length) {
      setErrorMessage('Some files were skipped: only PDF question papers are supported.');
    }
    if (validPdfs.length === 0) return;

    const oversized = validPdfs.filter((f) => f.size > 25 * 1024 * 1024);
    if (oversized.length > 0) {
      setErrorMessage(`Some files exceed the 25 MB limit: ${oversized.map((f) => f.name).join(', ')}`);
    }

    const accepted = validPdfs.filter((f) => f.size <= 25 * 1024 * 1024);
    const combined = [...files];
    accepted.forEach((file) => {
      if (!combined.some((f) => f.name === file.name && f.size === file.size)) {
        combined.push(file);
      }
    });
    setFiles(combined);
  };

  const removeFile = (indexToRemove) => {
    setFiles(files.filter((_, idx) => idx !== indexToRemove));
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleStartAnalysis = async () => {
    if (files.length === 0) {
      setErrorMessage('Please upload at least 1 previous-year question paper PDF to analyze.');
      return;
    }

    if (!subject.trim()) {
      setErrorMessage('Please enter the subject name you are preparing for.');
      return;
    }

    setErrorMessage('');
    setUnreadableReports([]);
    setIsAnalyzing(true);
    setAnalysisStatusText('Extracting text & university pattern from PDF papers...');

    const t1 = setTimeout(() => {
      setAnalysisStatusText('Identifying exact repeats, rephrased concepts & marks...');
    }, 650);
    const t2 = setTimeout(() => {
      setAnalysisStatusText('Ranking high-priority important questions...');
    }, 1300);

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('papers', file);
      });
      if (syllabusFile) {
        formData.append('syllabus', syllabusFile);
      }

      const effectiveUni =
        university === CUSTOM_UNIVERSITY_OPTION
          ? customUniversity.trim() || 'Custom University'
          : university;

      formData.append('university', effectiveUni);
      formData.append('course', course);
      formData.append('branch', branch);
      formData.append('semester', semester);
      formData.append('subject', subject.trim());
      formData.append('examPattern', examPattern);

      const result = await analyzePapers(formData);

      clearTimeout(t1);
      clearTimeout(t2);

      if (result.success && result.data) {
        if (result.unreadableFiles && result.unreadableFiles.length > 0) {
          setUnreadableReports(result.unreadableFiles);
        }
        setAnalysisData({
          ...result.data,
          rawQuestions: result.rawQuestions || [],
          extractionReports: result.reports || [],
          unreadableFiles: result.unreadableFiles || [],
          processingTimeMs: result.processingTimeMs || null
        });
        setIsAnalyzing(false);
        setView(goStraightToImportant ? 'questions' : 'dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setIsAnalyzing(false);
        setErrorMessage(
          result.error || 'Could not complete analysis on the provided question papers.'
        );
        if (result.unreadableFiles) {
          setUnreadableReports(result.unreadableFiles);
        }
      }
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      console.error(err);
      setIsAnalyzing(false);
      setErrorMessage(
        'An unexpected error occurred during paper analysis. Please check file format and try again.'
      );
    }
  };

  const loadPresetDemo = (presetKey) => {
    loadSampleSubject(presetKey);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-ink-muted">
          <span className="editorial-stamp-forest">STAGE 01</span>
          <span>ALL UNIVERSITIES · MAHARASHTRA & NATIONAL PATTERNS</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
          Upload Past Papers & Get Important Questions Fast
        </h1>
        <p className="text-ink-soft text-base max-w-3xl leading-relaxed">
          Select your university (or let ExamSutra auto-detect it from the PDF header), upload your PYQs, and instantly get ranked important questions, exact vs. rephrased repeats, and historical marks weightage.
        </p>
      </div>

      {/* Quick Select Maharashtra Universities Bar */}
      <div className="bg-paper-light border border-paper-line rounded-xl p-4 sm:p-5 shadow-paper space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-serif font-bold text-sm text-ink flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-forest" />
            <span>Quick Select Maharashtra University Pattern</span>
          </div>
          <span className="text-[11px] font-mono text-ink-muted">
            Supports DBATU · SPPU · Shivaji · MU · RTMNU · Dr. BAMU · SGBAU & Any Custom University
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleUniversitySelect('Auto-detect from PDF')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              university === 'Auto-detect from PDF'
                ? 'bg-forest text-paper-light border-forest font-semibold'
                : 'bg-paper text-ink-soft border-paper-line hover:border-forest'
            }`}
          >
            Auto-Detect
          </button>
          {maharashtraUniversities.map((u) => {
            const active = selectedPattern?.id === u.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => handleUniversitySelect(u.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-forest text-paper-light border-forest shadow-sm'
                    : 'bg-paper text-ink border-paper-line hover:border-forest hover:bg-sage/30'
                }`}
              >
                {u.shortName}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleUniversitySelect(CUSTOM_UNIVERSITY_OPTION)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              university === CUSTOM_UNIVERSITY_OPTION
                ? 'bg-terracotta text-paper-light border-terracotta'
                : 'bg-paper text-ink-soft border-paper-line hover:border-terracotta'
            }`}
          >
            + Other University
          </button>
        </div>

        {/* Live University Paper Pattern Info Card */}
        {selectedPattern && (
          <div className="mt-3 p-4 rounded-xl bg-sage/30 border border-sage-border space-y-2.5 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sage-border/70 pb-2">
              <div className="font-serif font-bold text-sm text-forest">
                {selectedPattern.name}
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <span className="inline-flex items-center gap-1 bg-paper px-2 py-0.5 rounded border border-paper-line text-ink">
                  <Award className="w-3 h-3 text-terracotta" />
                  {selectedPattern.totalMarks} Marks
                </span>
                <span className="inline-flex items-center gap-1 bg-paper px-2 py-0.5 rounded border border-paper-line text-ink">
                  <Clock className="w-3 h-3 text-forest" />
                  {selectedPattern.duration}
                </span>
              </div>
            </div>
            <p className="text-ink leading-relaxed">
              <strong>Paper Structure:</strong> {selectedPattern.structureSummary}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-ink-soft">
              <div>
                <strong className="text-ink">Scheme:</strong> {selectedPattern.internalBreakdown}
              </div>
              <div>
                <strong className="text-ink">Passing Note:</strong> {selectedPattern.passingCriteria}
              </div>
            </div>
            {selectedPattern.studyTips?.length > 0 && (
              <div className="pt-1 space-y-1">
                <div className="font-mono text-[10px] uppercase text-forest font-semibold">
                  How to target important questions for {selectedPattern.shortName}:
                </div>
                <ul className="space-y-0.5 text-[11px] text-ink-soft">
                  {selectedPattern.studyTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-forest shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="text-[10px] font-mono text-ink-muted italic">
              {selectedPattern.sourceNote} Always confirm with your latest exam circular or cover page.
            </div>
          </div>
        )}
      </div>

      {/* Main Form & Upload Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Academic Metadata */}
        <div className="lg:col-span-5 bg-paper-light p-6 sm:p-7 rounded-xl border border-paper-line shadow-paper space-y-4">
          <div className="border-b border-paper-line pb-3">
            <h2 className="font-serif font-bold text-lg text-ink">Curriculum Details</h2>
            <p className="text-xs text-ink-muted">
              Guides PDF structure parsing, CO/BL stripping, and syllabus unit mapping.
            </p>
          </div>

          {/* University Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
              University / Institution
            </label>
            <select
              value={selectedPattern ? selectedPattern.id : university}
              onChange={(e) => handleUniversitySelect(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
            >
              <option value="Auto-detect from PDF">Auto-detect from uploaded PDF</option>
              <optgroup label="Maharashtra Universities">
                {maharashtraUniversities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Other Indian Universities">
                {nationalUniversities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </optgroup>
              <option value={CUSTOM_UNIVERSITY_OPTION}>{CUSTOM_UNIVERSITY_OPTION}</option>
            </select>
          </div>

          {university === CUSTOM_UNIVERSITY_OPTION && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
                Enter University Name
              </label>
              <input
                type="text"
                placeholder="e.g. KBCNMU Jalgaon, Solapur Univ, State University..."
                value={customUniversity}
                onChange={(e) => setCustomUniversity(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
              />
            </div>
          )}

          {/* Subject Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider flex items-center justify-between">
              <span>Subject Name *</span>
              <span className="text-[10px] font-mono text-terracotta lowercase">required</span>
            </label>
            <input
              ref={subjectInputRef}
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink font-serif font-semibold focus:outline-none focus:border-forest"
              placeholder="e.g. Blockchain Technology, DBMS, Operating Systems, Mechanics..."
            />
          </div>

          {/* Degree & Semester */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
                Degree / Course
              </label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
                placeholder="B.Tech, B.E., B.Sc, LL.B..."
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
                Semester / Year
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={`Semester ${n}`}>
                    Semester {n}
                  </option>
                ))}
                <option value="Annual Year 1">Annual Year 1</option>
                <option value="Annual Year 2">Annual Year 2</option>
                <option value="Annual Year 3">Annual Year 3</option>
              </select>
            </div>
          </div>

          {/* Branch */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
              Department / Branch (Optional)
            </label>
            <input
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-forest"
              placeholder="e.g. CSE, IT, Mechanical, Civil, E&TC..."
            />
          </div>

          {/* Optional Pattern override */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
              Exam Pattern (Auto-filled / Optional)
            </label>
            <input
              type="text"
              value={examPattern}
              onChange={(e) => setExamPattern(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded-lg px-3 py-2 text-xs text-ink focus:outline-none focus:border-forest"
              placeholder="e.g. 60M ESE (3 Hrs) or 70M End-Sem (2.5 Hrs)"
            />
          </div>

          {/* Syllabus PDF Upload */}
          <div className="space-y-1.5 pt-1">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider flex items-center justify-between">
              <span>Syllabus PDF (Optional)</span>
              <span className="text-[10px] text-ink-muted">auto-maps units</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={syllabusInputRef}
                onChange={handleSyllabusChange}
                accept="application/pdf"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => syllabusInputRef.current?.click()}
                className="w-full py-2 px-3 bg-paper border border-paper-line rounded-lg text-xs font-medium text-ink-soft hover:text-ink hover:border-forest flex items-center justify-center gap-2 transition-colors"
              >
                <FileCheck className="w-3.5 h-3.5 text-forest shrink-0" />
                <span className="truncate">
                  {syllabusFile ? syllabusFile.name : 'Upload Official Syllabus PDF'}
                </span>
              </button>
              {syllabusFile && (
                <button
                  type="button"
                  onClick={() => setSyllabusFile(null)}
                  className="p-2 text-terracotta hover:bg-paper-dark rounded"
                  title="Remove syllabus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="pt-1 text-xs text-ink-muted bg-paper p-3 rounded-lg border border-paper-line flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-forest shrink-0 mt-1.5"></span>
            <span>
              100% Free · No login or email. PDFs are processed temporarily in server memory and never permanently stored.
            </span>
          </div>
        </div>

        {/* Right Column: Drag & Drop PDF Zone & Fast Action */}
        <div className="lg:col-span-7 space-y-5">
          {/* Drag & Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
              isDragging
                ? 'border-forest bg-sage/30 scale-[1.01]'
                : 'border-paper-line bg-paper-light hover:border-forest/60 hover:bg-paper'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              multiple
              accept="application/pdf"
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-paper border border-paper-line flex items-center justify-center text-forest shadow-paper">
                <UploadCloud className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-lg text-ink">
                  Drag & drop PYQ PDFs here
                </h3>
                <p className="text-xs text-ink-soft">
                  or{' '}
                  <span className="text-forest font-semibold underline underline-offset-2">
                    browse files
                  </span>{' '}
                  (tip: include the year in filename, e.g. <code>DBATU_OS_2023_Winter.pdf</code>)
                </p>
              </div>
              <div className="text-[11px] font-mono text-ink-muted bg-paper-dark px-3 py-1 rounded-full border border-paper-line">
                Upload 1 to 20 past papers in PDF format (Max 25 MB each)
              </div>
            </div>
          </div>

          {/* Validation Error Message */}
          {errorMessage && (
            <div className="p-3.5 bg-terracotta-light border border-terracotta-border text-terracotta-dark text-xs rounded-lg flex items-start gap-2.5 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Unreadable Documents Report */}
          {unreadableReports.length > 0 && (
            <div className="p-4 bg-mustard-light/70 border border-mustard-border rounded-xl space-y-2 text-xs text-ink-soft">
              <div className="font-serif font-bold text-ink flex items-center gap-1.5">
                <Info className="w-4 h-4 text-mustard-dark" />
                <span>Extraction Notice for Uploaded Files:</span>
              </div>
              <ul className="space-y-1 list-disc list-inside">
                {unreadableReports.map((item, idx) => (
                  <li key={idx}>
                    <strong className="text-ink">{item.file}</strong>: {item.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Uploaded File List */}
          {files.length > 0 && (
            <div className="bg-paper-light rounded-xl border border-paper-line p-5 space-y-3 shadow-paper">
              <div className="flex items-center justify-between border-b border-paper-line pb-3">
                <div className="font-serif font-bold text-sm text-ink">
                  Queued Question Papers ({files.length})
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-forest hover:underline font-mono"
                  >
                    + Add More
                  </button>
                  <span className="text-paper-line">|</span>
                  <button
                    type="button"
                    onClick={() => setFiles([])}
                    className="text-xs text-terracotta hover:underline font-mono"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {files.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between p-3 rounded-lg bg-paper border border-paper-line text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-forest shrink-0" />
                      <div className="truncate">
                        <div className="font-medium text-ink truncate">{file.name}</div>
                        <div className="text-[10px] text-ink-muted">
                          {formatFileSize(file.size)} · Ready for extraction
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[10px] font-mono text-forest bg-sage px-2 py-0.5 rounded">
                        PDF
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(idx);
                        }}
                        className="text-ink-muted hover:text-terracotta transition-colors p-1"
                        title="Remove file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Fast-track option */}
          <label className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-paper-light border border-paper-line cursor-pointer text-xs text-ink-soft hover:border-forest/50 transition-colors">
            <input
              type="checkbox"
              checked={goStraightToImportant}
              onChange={(e) => setGoStraightToImportant(e.target.checked)}
              className="rounded text-forest focus:ring-forest"
            />
            <Zap className="w-3.5 h-3.5 text-terracotta shrink-0" />
            <span>
              <strong className="text-ink">Fast-track:</strong> Open ranked{' '}
              <strong>Important Questions</strong> immediately after analysis
            </span>
          </label>

          {/* Action Trigger */}
          <button
            type="button"
            onClick={handleStartAnalysis}
            disabled={isAnalyzing || files.length === 0}
            className={`w-full py-4 rounded-xl font-sans font-medium text-base shadow-paper-lg flex items-center justify-center gap-3 transition-all ${
              isAnalyzing
                ? 'bg-ink-muted text-paper-light cursor-wait'
                : files.length === 0
                ? 'bg-paper-dark text-ink-faint border border-paper-line cursor-not-allowed'
                : 'bg-forest hover:bg-forest-dark text-paper-light transform hover:-translate-y-0.5 active:translate-y-0'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-paper-light border-t-transparent rounded-full animate-spin"></div>
                <span>{analysisStatusText || 'Extracting & Analyzing Papers...'}</span>
              </>
            ) : (
              <>
                <span>
                  Analyse Papers & Get Important Questions ({files.length}{' '}
                  {files.length === 1 ? 'Paper' : 'Papers'})
                </span>
                <ArrowRight className="w-5 h-5 text-mustard" />
              </>
            )}
          </button>

          {/* Module 1: Smart In-App PYQ Finder & Safe PDF Loader */}
          <FindMyPyqsCard
            university={university}
            customUniversity={customUniversity}
            selectedPattern={selectedPattern}
            subject={subject}
            course={course}
            branch={branch}
            semester={semester}
            defaultOpen={true}
            hasQueuedFiles={files.length > 0}
            queuedFileNames={files.map((f) => f.name)}
            onFocusSubject={() => {
              subjectInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              subjectInputRef.current?.focus();
            }}
            onLoadPdfFile={(file) => {
              setErrorMessage('');
              setFiles((prev) =>
                prev.some((f) => f.name === file.name && f.size === file.size)
                  ? prev
                  : [...prev, file]
              );
            }}
            onLoadSyllabusFile={(file) => {
              setErrorMessage('');
              setSyllabusFile(file);
            }}
          />
        </div>
      </div>

      {/* Clearly Separated Demo Preview Section */}
      <div className="bg-paper-light border border-paper-line rounded-xl p-5 shadow-paper space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-paper-line pb-2">
          <div className="font-serif font-bold text-sm text-ink flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-forest" />
            <span>Explore Demo Analysis (Sample Data Only)</span>
          </div>
          <span className="text-[11px] font-mono text-terracotta font-semibold">
            Not real student upload data
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {availableSubjects.map((sub) => {
            const isCurrent = sub.id === currentSubjectId;
            return (
              <div
                key={sub.id}
                onClick={() => loadPresetDemo(sub.id)}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all space-y-1.5 ${
                  isCurrent
                    ? 'bg-sage/40 border-forest shadow-sm'
                    : 'bg-paper border-paper-line hover:border-forest/60 hover:bg-paper-dark'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="font-bold text-forest">{sub.code}</span>
                  <span className="text-ink-muted">Demo</span>
                </div>
                <div className="font-serif font-bold text-xs text-ink truncate">
                  {sub.name}
                </div>
                <div className="text-[10px] text-ink-muted truncate">
                  {sub.course}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
