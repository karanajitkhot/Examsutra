import React from 'react';
import { 
  ShieldCheck, 
  HeartHandshake, 
  BookOpen, 
  Sparkles, 
  Layers, 
  BookmarkCheck, 
  CheckCircle2, 
  ArrowRight,
  Compass
} from 'lucide-react';
import Logo from '../components/Logo';

export default function AboutView({ setView }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      
      {/* Editorial Title Banner */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-ink-muted">
          <span className="editorial-stamp-forest">ACADEMIC ESSAY & MANIFESTO</span>
          <span>EST. 2024</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-ink leading-tight">
          The Philosophy of ExamSutra
        </h1>
        <p className="text-base sm:text-lg font-serif italic text-forest max-w-xl mx-auto">
          "Past papers. Clear priorities. Better preparation."
        </p>
      </div>

      {/* Main Editorial Essay */}
      <article className="prose prose-stone max-w-none space-y-8 text-ink text-base sm:text-lg leading-relaxed font-sans">
        
        {/* Section 1: The Problem with Gatekept Education */}
        <div className="bg-paper-light p-8 sm:p-10 rounded-2xl border border-paper-line shadow-paper space-y-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink tracking-tight">
            I. Why Past Papers Matter, and Why They Are Gatekept
          </h2>
          <p className="text-ink-soft leading-relaxed">
            Every semester, millions of university students face the same anxious rite of passage: hunting through chaotic WhatsApp groups, dusty photocopy stalls near college gates, and fragmented senior Google Drives just to find previous-year question papers.
          </p>
          <p className="text-ink-soft leading-relaxed">
            Worse still, predatory ed-tech platforms lock these public university examination papers behind paywalls, subscription memberships, forced account registrations, and intrusive ads.
          </p>
          <p className="text-ink font-serif italic text-forest font-medium border-l-2 border-forest pl-4 py-1">
            "We believe that past university papers belong to students, not to commercial paywalls."
          </p>
        </div>

        {/* Section 2: What "Sutra" Means */}
        <div className="bg-paper-light p-8 sm:p-10 rounded-2xl border border-paper-line shadow-paper space-y-4">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink tracking-tight">
            II. The Meaning of "Sutra"
          </h2>
          <p className="text-ink-soft leading-relaxed">
            In Sanskrit, <strong>Sūtra (सूत्र)</strong> translates literally to a thread, string, or connecting aphorism that holds together a constellation of ideas.
          </p>
          <p className="text-ink-soft leading-relaxed">
            When you examine 5 or 10 years of past exam papers, you discover that examination boards do not invent questions randomly. There is a deep, recurring thread that ties the syllabus to the professor's priorities. One topic represents 30% of your marks year after year, while another is an occasional footnote.
          </p>
          <p className="text-ink-soft leading-relaxed">
            ExamSutra exists to reveal this thread. Not to promote rote cramming, but to give students structural clarity so they can study with calm, focused intellect.
          </p>
        </div>

        {/* Section 3: The Free Access Covenant */}
        <div className="bg-paper-light p-8 sm:p-10 rounded-2xl border border-paper-line shadow-paper space-y-6">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink tracking-tight">
            III. Our Permanent Covenant to Students
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            
            <div className="p-4 rounded-xl bg-paper border border-paper-line space-y-2">
              <div className="w-8 h-8 rounded-full bg-forest/10 text-forest flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink">Zero Authentication</h4>
              <p className="text-xs text-ink-soft leading-relaxed">
                No sign-up forms, no passwords to forget, no login walls. Access is instantaneous and friction-free.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-paper border border-paper-line space-y-2">
              <div className="w-8 h-8 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink">Zero Paywalls or Subscriptions</h4>
              <p className="text-xs text-ink-soft leading-relaxed">
                ExamSutra is 100% free and will remain free for all students. No credit cards, tokens, or locked tiers.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-paper border border-paper-line space-y-2">
              <div className="w-8 h-8 rounded-full bg-mustard/20 text-mustard-dark flex items-center justify-center">
                <BookmarkCheck className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink">Human-Crafted Editorial Design</h4>
              <p className="text-xs text-ink-soft leading-relaxed">
                Designed like an archival academic publication with warm ivory parchment, forest ink, and classic typography.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-paper border border-paper-line space-y-2">
              <div className="w-8 h-8 rounded-full bg-sage text-forest flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-base text-ink">Zero Telemetry & Tracking</h4>
              <p className="text-xs text-ink-soft leading-relaxed">
                We do not track your identity, your email, or sell your study behavior. Your papers are analyzed privately.
              </p>
            </div>

          </div>
        </div>

      </article>

      {/* Action Footer Callout */}
      <div className="bg-forest text-paper-light rounded-2xl p-8 text-center space-y-4 shadow-paper-lg">
        <h3 className="text-2xl font-serif font-bold">
          Ready to prepare for your next exam with clarity?
        </h3>
        <p className="text-sage text-sm max-w-md mx-auto">
          Upload your question papers now or test our pre-indexed Operating Systems suite in one click.
        </p>
        <div className="pt-2">
          <button
            onClick={() => {
              setView('upload');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="bg-paper-light hover:bg-paper text-forest font-medium text-sm px-6 py-3 rounded-lg shadow-paper transition-all inline-flex items-center gap-2"
          >
            <span>Begin Analysis (Completely Free)</span>
            <ArrowRight className="w-4 h-4 text-terracotta" />
          </button>
        </div>
      </div>

    </div>
  );
}

