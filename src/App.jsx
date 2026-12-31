import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ModelAnswerModal from './components/ModelAnswerModal';
import ReviewExtractedModal from './components/ReviewExtractedModal';

// Views
import HomeView from './views/HomeView';
import UploadView from './views/UploadView';
import DashboardView from './views/DashboardView';
import ImportantQuestionsView from './views/ImportantQuestionsView';
import TopicWeightageView from './views/TopicWeightageView';
import RepeatedQuestionsView from './views/RepeatedQuestionsView';
import RevisionNotesView from './views/RevisionNotesView';
import MockPaperView from './views/MockPaperView';
import AboutView from './views/AboutView';

// Sample data (available exclusively for "Explore Demo Analysis")
import { SAMPLE_SUBJECTS } from './data/sampleData';
import { fetchServerStatus } from './services/api';
import {
  loadAnalysisSync,
  loadAnalysisFallback,
  saveAnalysis,
  clearAnalysisStorage
} from './utils/storage';

export default function App() {
  const [currentView, setView] = useState('home');
  const [currentSubjectId, setCurrentSubjectId] = useState('');
  const [analysisData, setAnalysisDataState] = useState(() => loadAnalysisSync());
  const [storageWarning, setStorageWarning] = useState('');

  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const [serverStatus, setServerStatus] = useState({ checked: false, offline: false, geminiConfigured: false });
  const [isRetryingServer, setIsRetryingServer] = useState(false);

  const checkBackend = useCallback(async () => {
    setIsRetryingServer(true);
    const status = await fetchServerStatus();
    setServerStatus({
      checked: true,
      offline: Boolean(status.offline),
      geminiConfigured: Boolean(status.geminiConfigured)
    });
    setIsRetryingServer(false);
  }, []);

  // Hydrate from IndexedDB fallback if sessionStorage was empty (large multi-paper session)
  useEffect(() => {
    if (!analysisData) {
      loadAnalysisFallback().then((saved) => {
        if (saved) setAnalysisDataState(saved);
      });
    }
    checkBackend();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mark all sample subjects clearly with isDemo: true
  const availableSubjects = Object.values(SAMPLE_SUBJECTS).map((sub) => ({
    ...sub,
    isDemo: true
  }));

  const setAnalysisData = (data) => {
    setAnalysisDataState(data);
    setStorageWarning('');
    saveAnalysis(data).then((res) => {
      if (res.backend === 'memory') {
        setStorageWarning(
          'Your browser blocked local storage for this large analysis. Results stay available until you refresh—download the PDF or JSON to keep a copy.'
        );
      }
    });
  };

  const handleSelectSampleSubject = (subjectKey) => {
    const data = SAMPLE_SUBJECTS[subjectKey] || SAMPLE_SUBJECTS['operating-systems'];
    const demoData = {
      ...data,
      isDemo: true
    };
    setCurrentSubjectId(subjectKey);
    setAnalysisData(demoData);
  };

  const handleClearAnalysis = () => {
    setAnalysisDataState(null);
    setCurrentSubjectId('');
    setSelectedQuestion(null);
    setIsReviewModalOpen(false);
    setStorageWarning('');
    clearAnalysisStorage();
    setView('upload');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col justify-between overflow-x-hidden selection:bg-terracotta selection:text-paper-light">
      {/* Top Brand Navigation with Subject Switcher */}
      <Navbar
        currentView={currentView}
        setView={setView}
        analysisData={analysisData}
        availableSubjects={availableSubjects}
        currentSubjectId={currentSubjectId}
        onSelectSubject={handleSelectSampleSubject}
        onClearAnalysis={handleClearAnalysis}
      />

      {/* Offline Backend Warning Banner (honest status + retry) */}
      {serverStatus.checked && serverStatus.offline && (
        <div className="bg-terracotta-light border-b border-terracotta-border px-4 py-2.5 text-xs text-terracotta-dark no-print">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>Analysis backend is offline.</strong> Start the server with{' '}
                <code className="bg-paper px-1.5 py-0.5 rounded border border-terracotta-border font-mono">
                  npm run dev
                </code>{' '}
                to extract PDFs and generate mock papers.
              </span>
            </div>
            <button
              type="button"
              onClick={checkBackend}
              disabled={isRetryingServer}
              className="px-3 py-1 rounded bg-paper hover:bg-paper-dark border border-terracotta-border text-ink font-mono text-[11px] flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-3 h-3 ${isRetryingServer ? 'animate-spin' : ''}`} />
              <span>{isRetryingServer ? 'Checking...' : 'Retry'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Storage Quota Warning Banner (only if both sessionStorage & IndexedDB blocked) */}
      {storageWarning && (
        <div className="bg-mustard-light/80 border-b border-mustard-border px-4 py-2 text-xs text-ink-soft no-print">
          <div className="max-w-7xl mx-auto flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-mustard-dark shrink-0" />
            <span>{storageWarning}</span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            setView={setView}
            loadSampleSubject={handleSelectSampleSubject}
            availableSubjects={availableSubjects}
            currentSubjectId={currentSubjectId}
          />
        )}

        {currentView === 'upload' && (
          <UploadView
            setView={setView}
            setAnalysisData={setAnalysisData}
            loadSampleSubject={handleSelectSampleSubject}
            availableSubjects={availableSubjects}
            currentSubjectId={currentSubjectId}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardView
            analysisData={analysisData}
            setView={setView}
            setSelectedQuestion={setSelectedQuestion}
            availableSubjects={availableSubjects}
            currentSubjectId={currentSubjectId}
            onSelectSubject={handleSelectSampleSubject}
            onClearAnalysis={handleClearAnalysis}
            onOpenReview={() => setIsReviewModalOpen(true)}
          />
        )}

        {currentView === 'questions' && (
          <ImportantQuestionsView
            analysisData={analysisData}
            setSelectedQuestion={setSelectedQuestion}
            setView={setView}
            onOpenReview={() => setIsReviewModalOpen(true)}
          />
        )}

        {currentView === 'weightage' && (
          <TopicWeightageView
            analysisData={analysisData}
            setView={setView}
            setSelectedQuestion={setSelectedQuestion}
          />
        )}

        {currentView === 'repeated' && (
          <RepeatedQuestionsView
            analysisData={analysisData}
            setSelectedQuestion={setSelectedQuestion}
            setView={setView}
          />
        )}

        {currentView === 'notes' && (
          <RevisionNotesView analysisData={analysisData} setView={setView} />
        )}

        {currentView === 'mock' && (
          <MockPaperView
            analysisData={analysisData}
            setSelectedQuestion={setSelectedQuestion}
            setView={setView}
          />
        )}

        {currentView === 'about' && <AboutView setView={setView} />}
      </main>

      {/* Comprehensive Model Answer Modal */}
      {selectedQuestion && (
        <ModelAnswerModal
          question={selectedQuestion}
          analysisData={analysisData}
          onClose={() => setSelectedQuestion(null)}
        />
      )}

      {/* Review & Quick-Edit Extracted Questions Modal */}
      {isReviewModalOpen && analysisData && (
        <ReviewExtractedModal
          analysisData={analysisData}
          onClose={() => setIsReviewModalOpen(false)}
          onApplyReanalysis={(updated) => setAnalysisData(updated)}
        />
      )}

      {/* Editorial Footer with Free Access Pledge */}
      <Footer setView={setView} />
    </div>
  );
}
