import React from 'react';
import Logo from './Logo';
import { ShieldCheck, HeartHandshake, Sparkles, BookOpenCheck, Github, ArrowUpRight } from 'lucide-react';

export default function Footer({ setView }) {
  return (
    <footer className="bg-paper-dark border-t border-paper-line mt-24 text-ink font-sans transition-colors">
      {/* Free Access Guarantee Banner */}
      <div className="border-b border-paper-line/80 bg-paper-light/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-forest/10 flex items-center justify-center shrink-0 mt-0.5 text-forest">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-ink">Zero Login or Registration</h4>
                <p className="text-ink-muted text-xs mt-1 leading-relaxed">
                  No accounts, emails, passwords or student profiles. Open the site, upload papers, and begin preparing immediately.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-terracotta/10 flex items-center justify-center shrink-0 mt-0.5 text-terracotta">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-ink">Completely Free for Every Student</h4>
                <p className="text-ink-muted text-xs mt-1 leading-relaxed">
                  No paywalls, subscriptions, credit cards, or hidden limits. Built with the conviction that exam intelligence belongs to all students.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-mustard/20 flex items-center justify-center shrink-0 mt-0.5 text-mustard-dark">
                <BookOpenCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-ink">Academic Editorial Integrity</h4>
                <p className="text-ink-muted text-xs mt-1 leading-relaxed">
                  Designed like an academic journal, not a synthetic SaaS template. Respectful of your attention, paper, and focus.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Footer Links & Colophon */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          
          {/* Brand Colophon */}
          <div className="md:col-span-2 space-y-4">
            <Logo size="default" showTagline={true} />
            <p className="text-ink-soft text-sm leading-relaxed max-w-sm pt-2">
              ExamSutra untangles university examination papers into clear recurring threads, unit weightage matrices, and structured model answers.
            </p>
            <div className="pt-2 text-xs font-mono text-ink-muted flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-forest"></span>
              <span>Open Academic Initiative · Crafted with Care</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h5 className="font-serif font-bold text-sm text-forest uppercase tracking-wider mb-3">
              Study Tools
            </h5>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li>
                <button onClick={() => { setView('upload'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Upload Past Papers
                </button>
              </li>
              <li>
                <button onClick={() => { setView('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Analysis Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => { setView('questions'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Important Questions
                </button>
              </li>
              <li>
                <button onClick={() => { setView('repeated'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Repeated Explorer
                </button>
              </li>
              <li>
                <button onClick={() => { setView('mock'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Mock Paper Generator
                </button>
              </li>
            </ul>
          </div>

          {/* Editorial Links */}
          <div>
            <h5 className="font-serif font-bold text-sm text-forest uppercase tracking-wider mb-3">
              Editorial
            </h5>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li>
                <button onClick={() => { setView('about'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Brand Manifesto
                </button>
              </li>
              <li>
                <button onClick={() => { setView('about'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  The Philosophy of Sutra
                </button>
              </li>
              <li>
                <button onClick={() => { setView('about'); window.scrollTo({ top: 0, behavior: 'smooth'}); }} className="hover:text-forest transition-colors">
                  Privacy & Data Pledge
                </button>
              </li>
              <li>
                <a href="#faq" onClick={() => { setView('home'); }} className="hover:text-forest transition-colors">
                  Student FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Stationery & Colophon Note */}
          <div className="bg-paper-light/70 p-4 rounded-lg border border-paper-line text-xs space-y-2">
            <div className="editorial-stamp text-[10px]">Colophon Note</div>
            <p className="text-ink-soft leading-relaxed">
              Typeset in <em>Fraunces</em> and <em>DM Sans</em>. Palette drawn from archival paper stocks, natural foliage pigments, and terracotta brickwork.
            </p>
            <div className="pt-2 border-t border-paper-line/60 text-ink-muted text-[11px]">
              No cookies. No telemetry cookies. No vendor scripts.
            </div>
          </div>

        </div>

        {/* Bottom copyright & attribution */}
        <div className="mt-12 pt-6 border-t border-paper-line flex flex-col sm:flex-row items-center justify-between text-xs text-ink-muted gap-4">
          <p>© {new Date().getFullYear()} ExamSutra. Past papers. Clear priorities. Better preparation.</p>
          <div className="flex items-center gap-6">
            <span>Free Academic Resource</span>
            <span>·</span>
            <span className="text-forest font-medium">For University Students Everywhere</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

