import React, { useState } from 'react';
import Logo from './Logo';
import { 
  FileText, 
  BarChart3, 
  HelpCircle, 
  Layers, 
  Repeat, 
  BookOpen, 
  FileCheck, 
  Info, 
  Menu, 
  X, 
  UploadCloud,
  ChevronDown,
  RotateCcw,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export default function Navbar({ 
  currentView, 
  setView, 
  analysisData, 
  availableSubjects = [], 
  currentSubjectId, 
  onSelectSubject,
  onClearAnalysis 
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: BookOpen },
    { id: 'upload', label: 'Upload Papers', icon: UploadCloud, badge: 'PDF' },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, requiresData: true },
    { id: 'questions', label: 'Important Questions', icon: HelpCircle, requiresData: true },
    { id: 'weightage', label: 'Topic Weightage', icon: Layers, requiresData: true },
    { id: 'repeated', label: 'Repeated Explorer', icon: Repeat, requiresData: true },
    { id: 'notes', label: 'Revision Notes', icon: FileText, requiresData: true },
    { id: 'mock', label: 'Mock Generator', icon: FileCheck },
    { id: 'about', label: 'About', icon: Info },
  ];

  const handleNavClick = (id) => {
    setView(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubjectChange = (id) => {
    onSelectSubject(id);
    setSubjectDropdownOpen(false);
  };

  const isDemo = analysisData?.isDemo === true;
  const hasAnalysis = Boolean(analysisData && analysisData.questions && analysisData.questions.length > 0);

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-paper-line shadow-paper-sm transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Subject Quick Switcher */}
          <div className="flex items-center gap-4">
            <div 
              onClick={() => handleNavClick('home')}
              className="cursor-pointer group py-2"
            >
              <Logo size="default" showTagline={false} />
            </div>

            {/* Subject Status Pill / Switcher */}
            {hasAnalysis ? (
              <div className="relative hidden md:flex items-center gap-2">
                <button
                  onClick={() => setSubjectDropdownOpen(!subjectDropdownOpen)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors shadow-paper-sm ${
                    isDemo
                      ? 'bg-mustard-light/50 border-mustard-border text-ink hover:bg-mustard-light'
                      : 'bg-sage/40 border-sage-border text-forest hover:bg-sage/60'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${isDemo ? 'bg-mustard-dark' : 'bg-forest'}`}></span>
                  <span className="font-mono text-ink-muted text-[10px] uppercase">
                    {isDemo ? 'Demo:' : 'Live:'}
                  </span>
                  <span className="font-serif font-bold truncate max-w-[150px] lg:max-w-[200px]">
                    {analysisData.name}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-ink-muted transition-transform ${subjectDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Clear Analysis Action */}
                <button
                  onClick={onClearAnalysis}
                  title="Clear current analysis & start new subject"
                  className="p-1.5 text-ink-muted hover:text-terracotta hover:bg-paper-dark rounded-md transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {subjectDropdownOpen && (
                  <div className="absolute left-0 top-10 mt-1 w-72 bg-paper-light rounded-xl border border-paper-line shadow-paper-lift p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="text-[10px] font-mono text-ink-muted uppercase px-2 py-1 border-b border-paper-line flex items-center justify-between">
                      <span>Curated Benchmarks</span>
                      <button
                        onClick={onClearAnalysis}
                        className="text-terracotta hover:underline font-mono"
                      >
                        Reset All
                      </button>
                    </div>
                    <div className="space-y-1 mt-1 max-h-64 overflow-y-auto">
                      {availableSubjects.map((sub) => {
                        const isCurrent = sub.id === (currentSubjectId || analysisData?.id);
                        return (
                          <button
                            key={sub.id}
                            onClick={() => handleSubjectChange(sub.id)}
                            className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex items-start justify-between ${
                              isCurrent
                                ? 'bg-sage/40 text-forest font-semibold'
                                : 'text-ink-soft hover:bg-paper hover:text-ink'
                            }`}
                          >
                            <div>
                              <div className="font-serif font-bold">{sub.name}</div>
                              <div className="text-[10px] text-ink-muted">{sub.code} · {sub.course}</div>
                            </div>
                            {isCurrent && (
                              <span className="w-1.5 h-1.5 rounded-full bg-forest mt-1.5 shrink-0"></span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-1.5 text-xs text-ink-muted font-mono bg-paper-light px-2.5 py-1 rounded-md border border-paper-line">
                <span className="w-1.5 h-1.5 rounded-full bg-terracotta"></span>
                <span>No active analysis</span>
              </div>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              const isLocked = item.requiresData && !hasAnalysis;

              return (
                <button
                  key={item.id}
                  onClick={() => !isLocked && handleNavClick(item.id)}
                  disabled={isLocked}
                  className={`relative px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'text-forest font-semibold'
                      : isLocked
                      ? 'text-ink-faint/60 cursor-not-allowed opacity-60'
                      : 'text-ink-soft hover:text-forest hover:bg-paper-dark/60'
                  }`}
                  title={isLocked ? 'Upload past papers first to unlock this view' : item.label}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-forest' : isLocked ? 'text-ink-faint/50' : 'text-ink-muted'}`} />
                  <span>{item.label}</span>

                  {item.badge && (
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-sage text-forest font-semibold">
                      {item.badge}
                    </span>
                  )}

                  {/* Active bottom thread underline indicator */}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2.5px] bg-terracotta rounded-full"></span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Button & Free Pledge */}
          <div className="hidden sm:flex items-center gap-3">
            {hasAnalysis && (
              <button
                onClick={onClearAnalysis}
                className="text-xs font-mono text-ink-muted hover:text-terracotta px-2 py-1 rounded border border-paper-line bg-paper-light transition-colors"
              >
                Clear Analysis
              </button>
            )}

            <button
              onClick={() => handleNavClick('upload')}
              className="inline-flex items-center gap-2 bg-forest hover:bg-forest-dark text-paper-light font-sans font-medium text-sm px-4 py-2.5 rounded-lg shadow-paper transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Analyse My Papers</span>
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="xl:hidden flex items-center gap-2">
            <button
              onClick={() => handleNavClick('upload')}
              className="text-xs bg-forest text-paper-light px-3 py-1.5 rounded-md font-medium"
            >
              Analyse
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-ink-soft hover:text-forest hover:bg-paper-dark"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-b border-paper-line bg-paper-light/98 px-4 pt-3 pb-6 shadow-paper-lg space-y-3">
          
          {/* Active status info */}
          {hasAnalysis && (
            <div className="p-3 bg-paper rounded-lg border border-paper-line flex items-center justify-between text-xs">
              <div>
                <span className="font-mono text-ink-muted text-[10px] uppercase block">Current Subject:</span>
                <span className="font-serif font-bold text-ink">{analysisData.name}</span>
              </div>
              <button
                onClick={() => {
                  onClearAnalysis();
                  setMobileMenuOpen(false);
                }}
                className="text-terracotta font-mono text-xs hover:underline"
              >
                Clear
              </button>
            </div>
          )}

          {/* Nav Items */}
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              const isLocked = item.requiresData && !hasAnalysis;

              return (
                <button
                  key={item.id}
                  onClick={() => !isLocked && handleNavClick(item.id)}
                  disabled={isLocked}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium flex items-center justify-between ${
                    isActive
                      ? 'bg-sage/40 text-forest font-semibold'
                      : isLocked
                      ? 'text-ink-faint/50 cursor-not-allowed opacity-60'
                      : 'text-ink-soft hover:bg-paper-dark'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {isLocked ? (
                    <span className="text-[10px] text-ink-faint italic font-serif">Upload papers</span>
                  ) : item.badge ? (
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-sage text-forest">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

        </div>
      )}
    </header>
  );
}
