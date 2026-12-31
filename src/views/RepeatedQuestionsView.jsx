import React, { useState, useMemo, useEffect } from 'react';
import {
  Repeat,
  ArrowRight,
  BookmarkCheck,
  Search,
  Info
} from 'lucide-react';

export default function RepeatedQuestionsView({ analysisData, setSelectedQuestion, setView }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('ALL');
  const [matchFilter, setMatchFilter] = useState('ALL'); // ALL, EXACT, CONCEPTUAL
  const repeatedClusters = analysisData?.repeatedClusters || [];
  const questions = analysisData?.questions || [];
  const units = analysisData?.units || [];

  const [activeClusterId, setActiveClusterId] = useState(
    repeatedClusters[0]?.id || null
  );

  // Reset active cluster smoothly when subject/analysis changes
  useEffect(() => {
    setActiveClusterId(repeatedClusters[0]?.id || null);
  }, [analysisData?.id, repeatedClusters.length]);

  if (!analysisData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center mx-auto text-ink-muted">
          <Repeat className="w-8 h-8 text-forest" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-ink">No Repeated Explorer Data Active</h2>
        <p className="text-sm text-ink-soft max-w-md mx-auto">
          Upload 2 or more previous-year question papers to compare exact wordings vs. rephrased conceptual repeats across years.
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

  const filteredClusters = useMemo(() => {
    return repeatedClusters.filter((c) => {
      if (matchFilter === 'EXACT' && !c.hasExactRepeat) return false;
      if (matchFilter === 'CONCEPTUAL' && !c.hasConceptualVariant) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchesTitle = c.title?.toLowerCase().includes(term);
        const matchesRep = c.representativeQuestion?.toLowerCase().includes(term);
        const matchesVar = c.variations?.some((v) => v.text?.toLowerCase().includes(term));
        if (!matchesTitle && !matchesRep && !matchesVar) return false;
      }
      if (selectedUnit !== 'ALL' && !String(c.unit || '').toLowerCase().includes(selectedUnit.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [repeatedClusters, searchTerm, selectedUnit, matchFilter]);

  const activeCluster =
    filteredClusters.find((c) => c.id === activeClusterId) || filteredClusters[0];

  const exactClustersCount = repeatedClusters.filter((c) => c.hasExactRepeat).length;
  const conceptualClustersCount = repeatedClusters.filter((c) => c.hasConceptualVariant).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-2 border-b border-paper-line pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
          <span className="editorial-stamp">EXACT VS. CONCEPTUAL EXPLORER</span>
          <span>{analysisData.name}</span>
          {analysisData.papersAnalyzedCount && (
            <span className="bg-paper-dark px-2 py-0.5 rounded border border-paper-line">
              {analysisData.papersAnalyzedCount} paper(s)
            </span>
          )}
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
          Repeated Question Explorer
        </h1>
        <p className="text-ink-soft text-sm sm:text-base max-w-2xl leading-relaxed">
          Clearly separates <strong>Exact Wording Repetitions</strong> from <strong>Conceptually Similar Rephrasings</strong>, showing every original wording, marks shift, and source PDF page reference.
        </p>
      </div>

      {/* Single-paper guidance note */}
      {analysisData.papersAnalyzedCount === 1 && !analysisData.isDemo && (
        <div className="bg-mustard-light/60 border border-mustard-border p-4 rounded-xl flex items-start gap-2.5 text-xs text-ink-soft">
          <Info className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
          <span>
            You analyzed <strong>1 paper</strong>. Repeated cluster detection becomes much stronger when you upload <strong>2–5 years of past papers</strong> for the same subject.
          </span>
        </div>
      )}

      {/* Match-type Quick Pills */}
      {repeatedClusters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { key: 'ALL', label: `All Clusters (${repeatedClusters.length})` },
            { key: 'EXACT', label: `✓ Exact Wording (${exactClustersCount})` },
            { key: 'CONCEPTUAL', label: `≈ Rephrased Concepts (${conceptualClustersCount})` }
          ].map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={() => setMatchFilter(pill.key)}
              className={`px-3.5 py-1.5 rounded-full font-medium border transition-colors ${
                matchFilter === pill.key
                  ? 'bg-forest text-paper-light border-forest'
                  : 'bg-paper-light text-ink-soft border-paper-line hover:border-forest'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-paper-light p-4 rounded-xl border border-paper-line shadow-paper flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search recurring concepts, topics, or original wordings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-paper border border-paper-line rounded-lg pl-9 pr-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-forest"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-ink-muted uppercase text-[10px]">Unit:</span>
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="bg-paper border border-paper-line rounded-lg px-2.5 py-2 text-xs text-ink focus:outline-none focus:border-forest"
          >
            <option value="ALL">All Units</option>
            {units.map((u) => (
              <option key={u.id} value={u.number}>
                {u.number}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredClusters.length === 0 ? (
        <div className="bg-paper-light p-12 text-center rounded-xl border border-paper-line space-y-3">
          <p className="font-serif text-lg text-ink font-bold">No repeated clusters matching criteria</p>
          <p className="text-xs text-ink-muted">
            {repeatedClusters.length === 0
              ? 'Upload question papers from 2 or more exam sessions to reveal exact & conceptual repetition.'
              : 'Try clearing your search query or switching the match-type filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Cluster List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-mono font-semibold text-ink-muted uppercase tracking-wider">
              Recurring Clusters ({filteredClusters.length})
            </div>
            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {filteredClusters.map((cluster) => {
                const isSelected = cluster.id === activeCluster?.id;
                return (
                  <div
                    key={cluster.id}
                    onClick={() => setActiveClusterId(cluster.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer text-left space-y-2 ${
                      isSelected
                        ? 'bg-paper-light border-forest shadow-paper ring-1 ring-forest/20'
                        : 'bg-paper border-paper-line hover:border-forest/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-mono">
                      <span className="text-forest font-semibold">
                        {cluster.unit?.split(':')[0] || 'Topic'}
                      </span>
                      <span className="text-terracotta font-semibold bg-terracotta-light/60 px-2 py-0.5 rounded text-[10px]">
                        {cluster.frequencyRatio}
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-sm text-ink leading-snug">
                      {cluster.title}
                    </h3>
                    <div className="flex items-center justify-between gap-2 text-[10px] pt-1 border-t border-paper-line/60">
                      <span
                        className={`font-mono px-1.5 py-0.5 rounded ${
                          cluster.hasExactRepeat
                            ? 'bg-forest/10 text-forest border border-forest/20'
                            : 'bg-mustard-light text-mustard-dark border border-mustard-border'
                        }`}
                      >
                        {cluster.matchType || (cluster.hasExactRepeat ? 'Exact' : 'Rephrased')}
                      </span>
                      <span className="text-ink-muted">{cluster.variations?.length || 0}×</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Side-by-side / Timeline Details */}
          {activeCluster && (
            <div className="lg:col-span-8 bg-paper-light rounded-xl border border-paper-line p-6 sm:p-8 shadow-paper space-y-6">
              <div className="border-b border-paper-line pb-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="editorial-stamp">{activeCluster.frequencyRatio}</span>
                    <span className="text-[11px] font-mono bg-paper px-2 py-0.5 rounded border border-paper-line text-ink-soft">
                      {activeCluster.matchType || 'Grouped Concept'}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-ink-muted">{activeCluster.unit}</span>
                </div>
                <h2 className="text-2xl font-serif font-bold text-ink">{activeCluster.title}</h2>
                <p className="text-xs sm:text-sm text-ink-soft italic font-serif">
                  Primary wording: “{activeCluster.representativeQuestion}”
                </p>
              </div>

              {activeCluster.sutraInsight && (
                <div className="bg-sage/40 border border-sage-border p-4 rounded-xl text-xs space-y-1.5 text-ink-soft">
                  <div className="font-serif font-bold text-forest flex items-center gap-1.5 text-sm">
                    <BookmarkCheck className="w-4 h-4 text-forest" />
                    <span>Why These Questions Are Grouped Together</span>
                  </div>
                  <p className="leading-relaxed">{activeCluster.sutraInsight}</p>
                </div>
              )}

              <div className="space-y-4 pt-2">
                <h3 className="font-serif font-bold text-base text-ink flex items-center justify-between">
                  <span>All Original Appearances</span>
                  <span className="text-xs font-mono text-ink-muted font-normal">
                    {activeCluster.variations?.length || 0} recorded
                  </span>
                </h3>

                <div className="relative border-l-2 border-paper-line ml-3 pl-6 space-y-5">
                  {activeCluster.variations?.map((variant, idx) => (
                    <div key={idx} className="relative space-y-2">
                      <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-forest border-2 border-paper-light"></div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-ink text-sm">
                            {variant.year || 'Year unspecified'}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                              variant.isExact
                                ? 'bg-forest/10 text-forest border border-forest/30 font-semibold'
                                : 'bg-mustard-light text-mustard-dark border border-mustard-border'
                            }`}
                          >
                            {variant.isExact
                              ? '✓ Exact Repetition'
                              : `≈ Rephrased${typeof variant.similarityScore === 'number' ? ` (${variant.similarityScore}% overlap)` : ''}`}
                          </span>
                          {variant.co && (
                            <span className="text-[10px] font-mono bg-sage/50 text-forest px-1.5 py-0.5 rounded">
                              {variant.co}
                            </span>
                          )}
                          {variant.bl && (
                            <span className="text-[10px] font-mono bg-paper px-1.5 py-0.5 rounded border border-paper-line">
                              {variant.bl}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-forest font-semibold text-xs">
                            {variant.marks !== null && variant.marks !== undefined
                              ? `${variant.marks} Marks`
                              : 'Marks N/A'}
                          </span>
                          {variant.sourceFile && (
                            <span className="text-[10px] font-mono text-ink-muted">
                              [{variant.sourceFile} · p.{variant.sourcePage || 1}]
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="bg-paper p-4 rounded-lg border border-paper-line text-xs font-sans text-ink leading-relaxed space-y-2">
                        <div className="font-medium">“{variant.text}”</div>
                        {!variant.isExact && variant.sharedKeywords?.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-ink-muted">
                            <span>Matched terms:</span>
                            {variant.sharedKeywords.map((kw) => (
                              <span
                                key={kw}
                                className="px-1.5 py-0.5 rounded bg-paper-light border border-paper-line text-forest"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-paper-line flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-ink-muted">
                  Prepare one strong blueprint answer covering all wording variants:
                </span>
                <button
                  onClick={() => {
                    const matchedQ =
                      questions.find((q) => q.text === activeCluster.representativeQuestion) ||
                      questions.find((q) =>
                        q.text.toLowerCase().includes(activeCluster.title.split(' ')[0].toLowerCase())
                      ) ||
                      questions[0];
                    if (matchedQ) setSelectedQuestion(matchedQ);
                  }}
                  className="bg-forest hover:bg-forest-dark text-paper-light px-4 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <span>Open Model Answer</span>
                  <ArrowRight className="w-3.5 h-3.5 text-mustard" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
