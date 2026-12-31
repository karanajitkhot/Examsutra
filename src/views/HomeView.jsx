import React from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  FileText, 
  Layers, 
  CheckCircle2, 
  Repeat, 
  BarChart3, 
  Clock, 
  ShieldCheck, 
  BookOpen, 
  ChevronRight,
  TrendingUp,
  BookmarkCheck
} from 'lucide-react';

export default function HomeView({ 
  setView, 
  loadSampleSubject,
  availableSubjects = [],
  currentSubjectId 
}) {
  return (
    <div className="space-y-24 py-8">
      
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden pt-6 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Academic Label / Kicker */}
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-paper-dark border border-paper-line text-xs font-mono text-ink-soft">
                <span className="w-2 h-2 rounded-full bg-terracotta animate-pulse"></span>
                <span>ACADEMIC STRATEGY PLATFORM · ZERO SIGN-IN</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-ink tracking-tight leading-[1.15]">
                Every question paper <br className="hidden sm:inline" />
                <span className="italic font-normal text-forest underline decoration-mustard/60 decoration-wavy decoration-2 underline-offset-8">
                  tells a story.
                </span>
              </h1>

              {/* Supporting Text */}
              <p className="text-lg sm:text-xl font-sans text-ink-soft max-w-2xl leading-relaxed">
                Find the patterns. Discover important questions. Prepare for your next examination with clarity.
              </p>

              {/* Editorial Call-to-Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <button
                  onClick={() => setView('upload')}
                  className="inline-flex items-center justify-center gap-3 bg-forest hover:bg-forest-dark text-paper-light font-sans font-medium text-base px-7 py-3.5 rounded-lg shadow-paper-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>Analyse My Papers</span>
                  <ArrowRight className="w-5 h-5 text-mustard" />
                </button>

                <button
                  onClick={() => {
                    loadSampleSubject('operating-systems');
                    setView('dashboard');
                  }}
                  className="inline-flex items-center justify-center gap-2.5 bg-paper-light hover:bg-paper-dark text-ink border border-paper-line font-sans font-medium text-base px-6 py-3.5 rounded-lg shadow-paper transition-all"
                >
                  <BookOpen className="w-4 h-4 text-forest" />
                  <span>Explore Demo Analysis</span>
                </button>
              </div>

              <div className="text-xs text-ink-muted">
                Don’t have past paper PDFs yet?{' '}
                <button
                  type="button"
                  onClick={() => setView('upload')}
                  className="text-forest font-semibold underline underline-offset-2 hover:text-terracotta transition-colors"
                >
                  Use Find My PYQs (DBATU, SPPU, Shivaji, MU &amp; more) →
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-4 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs font-sans text-ink-muted">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest" />
                  <span>No account or sign up required</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest" />
                  <span>Completely free for students</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-forest" />
                  <span>All universities & branches supported</span>
                </div>
              </div>

            </div>

            {/* Right Editorial Illustration — The Annotated Question Paper */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md">
                
                {/* Background Shadow Cards */}
                <div className="absolute inset-0 bg-sage/60 rounded-xl transform rotate-3 translate-x-3 translate-y-3 border border-forest/20"></div>
                <div className="absolute inset-0 bg-mustard/20 rounded-xl transform -rotate-2 -translate-x-2 -translate-y-2 border border-mustard/30"></div>

                {/* Main Annotated Paper Card */}
                <div className="relative bg-paper-light p-6 sm:p-7 rounded-xl border border-paper-line shadow-notebook-spine space-y-5">
                  
                  {/* Paper Header / Metadata Stamp */}
                  <div className="flex items-center justify-between border-b border-paper-line pb-3">
                    <div>
                      <div className="text-[10px] uppercase font-mono tracking-wider text-ink-muted">
                        B.TECH UNIVERSITY EXAM · SEMESTER V
                      </div>
                      <div className="text-base font-serif font-bold text-ink">
                        Operating Systems (CS-304)
                      </div>
                    </div>
                    <div className="editorial-stamp">
                      Tier 1 Vital
                    </div>
                  </div>

                  {/* Question 1 with Marginalia & Annotations */}
                  <div className="relative pl-3 border-l-2 border-forest space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono text-ink-muted">
                      <span>Q.3 [A] · 10 MARKS</span>
                      <span className="text-terracotta font-semibold">Appeared 4 of last 5 years</span>
                    </div>

                    <p className="text-sm font-sans text-ink leading-relaxed">
                      Explain <span className="highlight-mustard font-semibold text-ink">Banker's Algorithm</span> for deadlock avoidance. Given allocation and max matrices, demonstrate safety sequence determination.
                    </p>

                    {/* Editorial Hand-written Note Pill */}
                    <div className="bg-sage-light/80 p-2.5 rounded border border-sage-border text-xs text-forest space-y-1">
                      <div className="font-serif italic font-bold flex items-center gap-1">
                        <BookmarkCheck className="w-3.5 h-3.5 text-forest" />
                        <span>Sutra Pattern Insight:</span>
                      </div>
                      <p className="text-[11px] text-ink-soft leading-normal">
                        Always followed by a 10-mark matrix table. Memorize Safety Algorithm Work vector formulas.
                      </p>
                    </div>
                  </div>

                  {/* Question 2 Preview */}
                  <div className="relative pl-3 border-l-2 border-terracotta/40 space-y-1.5 opacity-90">
                    <div className="flex items-center justify-between text-xs font-mono text-ink-muted">
                      <span>Q.4 [B] · 8 MARKS</span>
                      <span className="text-mustard-dark font-medium">100% Recurrence</span>
                    </div>

                    <p className="text-xs font-sans text-ink leading-relaxed">
                      Differentiate between <span className="highlight-terracotta font-medium">Paging and Segmentation</span> with address translation schematics.
                    </p>
                  </div>

                  {/* Quick Stats Pill */}
                  <div className="pt-2 grid grid-cols-3 gap-2 border-t border-paper-line text-center text-xs">
                    <div className="bg-paper p-2 rounded border border-paper-line">
                      <div className="font-serif font-bold text-forest text-base">5</div>
                      <div className="text-[10px] text-ink-muted">Papers Studied</div>
                    </div>
                    <div className="bg-paper p-2 rounded border border-paper-line">
                      <div className="font-serif font-bold text-terracotta text-base">48.5%</div>
                      <div className="text-[10px] text-ink-muted">Repeat Ratio</div>
                    </div>
                    <div className="bg-paper p-2 rounded border border-paper-line">
                      <div className="font-serif font-bold text-mustard-dark text-base">34</div>
                      <div className="text-[10px] text-ink-muted">Unique Concepts</div>
                    </div>
                  </div>

                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* The 3-Step Editorial Process */}
      <section className="bg-paper-light border-y border-paper-line py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="editorial-stamp-forest">Methodology</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
              How ExamSutra untangles your past papers
            </h2>
            <p className="text-ink-soft text-base">
              A disciplined, three-stage academic pipeline that replaces chaotic guessing with structural certainty.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Step 1 */}
            <div className="bg-paper p-7 rounded-xl border border-paper-line shadow-paper space-y-4 relative">
              <div className="w-10 h-10 rounded-lg bg-forest text-paper-light flex items-center justify-center font-serif font-bold text-lg">
                1
              </div>
              <h3 className="text-xl font-serif font-bold text-ink">
                Deposit Your Past Question Papers
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed">
                Drag and drop 3 to 10 years of PDF question papers from your university. No sign-in, no paywall, and no data harvesting.
              </p>
              <div className="pt-2 text-xs font-mono text-forest flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Supports all Indian & Global universities</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-paper p-7 rounded-xl border border-paper-line shadow-paper space-y-4 relative">
              <div className="w-10 h-10 rounded-lg bg-terracotta text-paper-light flex items-center justify-center font-serif font-bold text-lg">
                2
              </div>
              <h3 className="text-xl font-serif font-bold text-ink">
                Uncover the "Sutra" & Patterns
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed">
                Our analytical engine breaks papers down into units, detects recurring phrasing, isolates frequent numericals, and calculates true topic weightage.
              </p>
              <div className="pt-2 text-xs font-mono text-terracotta flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Historical frequency vs future priority</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-paper p-7 rounded-xl border border-paper-line shadow-paper space-y-4 relative">
              <div className="w-10 h-10 rounded-lg bg-mustard-dark text-paper-light flex items-center justify-center font-serif font-bold text-lg">
                3
              </div>
              <h3 className="text-xl font-serif font-bold text-ink">
                Study with Targeted Precision
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed">
                Review high-priority questions, study structured model answers with examiner checklists, and test yourself with custom mock exam papers.
              </p>
              <div className="pt-2 text-xs font-mono text-mustard-dark flex items-center gap-1">
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Short, medium & full 10-mark answers</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Feature Deep-Dive Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="editorial-stamp mb-2">Designed for Mastery</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
              Everything you need for strategic exam preparation
            </h2>
          </div>
          <p className="text-ink-soft text-sm max-w-md">
            Created for university students who want to study smartly, eliminate exam anxiety, and maximize scoring efficiency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Feature 1 */}
          <div className="bg-paper-light p-6 rounded-xl border border-paper-line shadow-paper space-y-3 hover:border-forest/40 transition-colors">
            <div className="w-9 h-9 rounded-md bg-forest/10 text-forest flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-ink">Topic-Wise Weightage Matrices</h3>
            <p className="text-xs text-ink-soft leading-relaxed">
              Know exactly what percentage of marks each syllabus unit yields historically, so you never waste 20 hours on a unit worth only 8 marks.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-paper-light p-6 rounded-xl border border-paper-line shadow-paper space-y-3 hover:border-forest/40 transition-colors">
            <div className="w-9 h-9 rounded-md bg-terracotta/10 text-terracotta flex items-center justify-center">
              <Repeat className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-ink">Repeated Question Clusters</h3>
            <p className="text-xs text-ink-soft leading-relaxed">
              Explore how professors rephrase the exact same concepts across consecutive exam years with slight linguistic variations.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-paper-light p-6 rounded-xl border border-paper-line shadow-paper space-y-3 hover:border-forest/40 transition-colors">
            <div className="w-9 h-9 rounded-md bg-mustard/20 text-mustard-dark flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-ink">Tiered Model Answers</h3>
            <p className="text-xs text-ink-soft leading-relaxed">
              Short revision summaries (2 mins), standard 5-mark answers, and comprehensive 10-mark blueprints complete with examiner checklists.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-paper-light p-6 rounded-xl border border-paper-line shadow-paper space-y-3 hover:border-forest/40 transition-colors">
            <div className="w-9 h-9 rounded-md bg-forest/10 text-forest flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-ink">Configurable Mock Papers</h3>
            <p className="text-xs text-ink-soft leading-relaxed">
              Generate full-length mock papers styled exactly like real university question papers with live countdown timer and self-grading keys.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="bg-paper-light p-6 rounded-xl border border-paper-line shadow-paper space-y-3 hover:border-forest/40 transition-colors">
            <div className="w-9 h-9 rounded-md bg-terracotta/10 text-terracotta flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-ink">High-Yield Revision Notes</h3>
            <p className="text-xs text-ink-soft leading-relaxed">
              Crisp side-by-side comparison tables, golden formulas, and essential definitions formatted for quick last-night revision.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="bg-paper-light p-6 rounded-xl border border-paper-line shadow-paper space-y-3 hover:border-forest/40 transition-colors">
            <div className="w-9 h-9 rounded-md bg-sage text-forest flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-ink">Zero Data Tracking</h3>
            <p className="text-xs text-ink-soft leading-relaxed">
              No account creation, no email marketing, no tracking cookies. Your uploaded papers are processed securely and privately.
            </p>
          </div>

        </div>

      </section>

      {/* Multi-Subject Showcase Suite */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest text-paper-light rounded-2xl p-8 sm:p-12 shadow-paper-lg relative overflow-hidden space-y-8">
          
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-dark border border-sage/30 text-xs font-mono text-sage">
              <span>EXPLORE UNIVERSITY CURRICULA</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-serif font-bold leading-tight">
              Pre-indexed past papers across engineering & law
            </h2>

            <p className="text-sage text-sm sm:text-base leading-relaxed">
              Test full 5-year recurrence trends, unit weightage matrices, and model answers across multiple university streams with 1 click:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {availableSubjects.map((sub) => (
              <div
                key={sub.id}
                onClick={() => {
                  loadSampleSubject(sub.id);
                  setView('dashboard');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-paper-light/10 hover:bg-paper-light/20 border border-sage/30 rounded-xl p-4 text-left cursor-pointer transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between text-xs font-mono text-sage">
                  <span className="font-bold">{sub.code}</span>
                  <span>5 Papers</span>
                </div>
                <div className="font-serif font-bold text-base text-paper-light group-hover:text-mustard transition-colors">
                  {sub.name}
                </div>
                <div className="text-xs text-sage/80 line-clamp-1">
                  {sub.course} · {sub.branch}
                </div>
                <div className="text-xs text-mustard pt-1 font-mono flex items-center gap-1">
                  <span>Explore Analysis</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Student FAQ Section */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="text-center space-y-2">
          <span className="editorial-stamp-forest">Clarifications</span>
          <h2 className="text-3xl font-serif font-bold text-ink">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-ink-soft">
            Honest answers about the platform and how it operates.
          </p>
        </div>

        <div className="divide-y divide-paper-line bg-paper-light rounded-xl border border-paper-line shadow-paper">
          
          <div className="p-6 space-y-2">
            <h4 className="font-serif font-bold text-base text-ink">
              Is ExamSutra really 100% free? Are there hidden fees?
            </h4>
            <p className="text-sm text-ink-soft leading-relaxed">
              Yes, absolutely free. There are no paid tiers, no subscription locks, and no credit card gates. ExamSutra was built as an open academic initiative to democratize strategic exam preparation for every student.
            </p>
          </div>

          <div className="p-6 space-y-2">
            <h4 className="font-serif font-bold text-base text-ink">
              Can I analyze papers for any subject or university?
            </h4>
            <p className="text-sm text-ink-soft leading-relaxed">
              Yes. You can upload question paper PDFs for any university (Anna, VTU, AKTU, SPPU, Mumbai, Delhi University, NLUs, etc.) and any branch or degree. You can also explore our pre-indexed benchmarks for Operating Systems, Data Structures, DBMS, and Constitutional Law.
            </p>
          </div>

          <div className="p-6 space-y-2">
            <h4 className="font-serif font-bold text-base text-ink">
              Why don't you require student login or sign up?
            </h4>
            <p className="text-sm text-ink-soft leading-relaxed">
              Because exams are stressful enough without having to create an account, verify an email, or remember another password. You can upload question papers, read model answers, and generate mock tests immediately.
            </p>
          </div>

          <div className="p-6 space-y-2">
            <h4 className="font-serif font-bold text-base text-ink">
              How does ExamSutra determine "Tier 1 Vital" questions?
            </h4>
            <p className="text-sm text-ink-soft leading-relaxed">
              We look at mathematical recurrence frequency across consecutive examination cycles, historical mark allocation, syllabus core unit status, and semantic consistency.
            </p>
          </div>

        </div>

      </section>

    </div>
  );
}
