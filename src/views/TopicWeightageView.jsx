import React, { useState, useMemo } from 'react';
import {
  Layers,
  Compass,
  Info,
  BarChart3
} from 'lucide-react';

const CHART_COLORS = ['#315447', '#BE684D', '#D5A64E', '#5B7C6F', '#8F6A4A'];

export default function TopicWeightageView({ analysisData, setView, setSelectedQuestion }) {
  const [hoveredUnitId, setHoveredUnitId] = useState(null);

  if (!analysisData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center mx-auto text-ink-muted">
          <Layers className="w-8 h-8 text-forest" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-ink">No Weightage Data Active</h2>
        <p className="text-sm text-ink-soft max-w-md mx-auto">
          Please upload your previous-year question papers or load our sample benchmark to view syllabus weightage.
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

  const units = analysisData?.units || [];
  const questions = analysisData?.questions || [];
  const hasPartial = analysisData?.hasPartialWeightage;
  const anyEstimatedByCount = units.some((u) => u.isMarksEstimatedFromCount);

  const sortedUnits = useMemo(
    () => [...units].sort((a, b) => (b.marksShare || 0) - (a.marksShare || 0)),
    [units]
  );
  const topUnits = sortedUnits.slice(0, Math.min(3, sortedUnits.length));
  const combinedShare = topUnits.reduce((acc, u) => acc + (u.marksShare || 0), 0);
  const maxShare = Math.max(10, ...sortedUnits.map((u) => u.marksShare || 0));

  // Build year-wise observed marks series across top 4 units
  const yearComparison = useMemo(() => {
    const yearSet = new Set();
    units.forEach((u) => {
      if (u.yearMarks) {
        Object.keys(u.yearMarks).forEach((yr) => yearSet.add(yr));
      }
    });
    const years = Array.from(yearSet).sort();
    const chartUnits = sortedUnits.slice(0, 4);
    let maxYearVal = 0;
    years.forEach((yr) => {
      chartUnits.forEach((u) => {
        const val = u.yearMarks?.[yr] || 0;
        if (val > maxYearVal) maxYearVal = val;
      });
    });
    return { years, chartUnits, maxYearVal: maxYearVal || 1 };
  }, [units, sortedUnits]);

  const scrollToUnit = (unitId) => {
    const el = document.getElementById(`weightage-unit-${unitId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHoveredUnitId(unitId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="space-y-2 border-b border-paper-line pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
          <span className="editorial-stamp-forest">HISTORICAL OBSERVED WEIGHTAGE</span>
          <span>{analysisData.name}</span>
          {typeof analysisData.totalObservedMarks === 'number' && analysisData.totalObservedMarks > 0 && (
            <span className="bg-paper-dark px-2 py-0.5 rounded border border-paper-line">
              {analysisData.totalObservedMarks} Total Observed Marks
            </span>
          )}
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
          Topic-Wise Weightage &amp; Strategy
        </h1>
        <p className="text-ink-soft text-sm sm:text-base max-w-2xl leading-relaxed">
          {anyEstimatedByCount
            ? 'Explicit marks were not found in the uploaded papers, so shares below reflect observed question appearances.'
            : 'Observed historical marks distribution across units/topics found in your uploaded question papers.'}
        </p>
      </div>

      {/* Partial Weightage Alert */}
      {(hasPartial || anyEstimatedByCount) && (
        <div className="bg-mustard-light/70 border border-mustard-border p-4 rounded-xl flex items-start gap-3 text-xs text-ink-soft">
          <Info className="w-4 h-4 text-mustard-dark shrink-0 mt-0.5" />
          <div>
            <strong className="text-ink font-serif">Partial Weightage Notice: </strong>
            {anyEstimatedByCount
              ? 'No explicit marks were detected in the extracted papers, so percentages reflect question frequency instead of marks. You can fill in marks using Review / Edit.'
              : 'Some uploaded questions did not declare explicit marks. Percentages are calculated strictly from questions with verifiable observed marks.'}
          </div>
        </div>
      )}

      {/* Pareto Recommendation */}
      {topUnits.length > 0 && (
        <div className="bg-sage/40 border border-sage-border rounded-xl p-5 sm:p-6 space-y-2.5">
          <div className="flex items-center gap-2 font-serif font-bold text-base text-forest">
            <Compass className="w-5 h-5 text-forest" />
            <span>High-Yield Focus Summary (Historical Evidence)</span>
          </div>
          <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
            In the analyzed papers,{' '}
            {topUnits.map((u, i) => (
              <span key={u.id}>
                <strong>
                  {u.number} ({u.name})
                </strong>
                {i < topUnits.length - 1 ? ', ' : ''}
              </span>
            ))}{' '}
            account for <strong>{combinedShare}%</strong> of{' '}
            {anyEstimatedByCount ? 'observed question appearances' : 'observed paper marks'}.
          </p>
        </div>
      )}

      {/* Interactive SVG Charts Grid */}
      {sortedUnits.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Horizontal Bar Chart */}
          <div className="lg:col-span-7 bg-paper-light rounded-xl border border-paper-line p-6 shadow-paper space-y-4">
            <div className="flex items-center justify-between border-b border-paper-line pb-3">
              <div>
                <h2 className="font-serif font-bold text-lg text-ink flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-forest" />
                  <span>Observed Share by Unit / Topic</span>
                </h2>
                <p className="text-[11px] text-ink-muted">
                  Hover or click any bar to jump to its detailed breakdown below.
                </p>
              </div>
              <span className="text-[10px] font-mono text-ink-muted uppercase">
                {anyEstimatedByCount ? '% Questions' : '% Marks'}
              </span>
            </div>

            <div className="space-y-3">
              {sortedUnits.slice(0, 8).map((u, idx) => {
                const isHovered = hoveredUnitId === u.id;
                const widthPct = Math.max(4, Math.round(((u.marksShare || 0) / maxShare) * 100));
                const color = CHART_COLORS[idx % CHART_COLORS.length];
                return (
                  <button
                    key={u.id}
                    type="button"
                    onMouseEnter={() => setHoveredUnitId(u.id)}
                    onMouseLeave={() => setHoveredUnitId(null)}
                    onClick={() => scrollToUnit(u.id)}
                    className={`w-full text-left p-2 rounded-lg transition-colors ${
                      isHovered ? 'bg-paper' : 'hover:bg-paper/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1 gap-2">
                      <span className="font-medium text-ink truncate">
                        <span className="font-mono text-[11px] text-ink-muted mr-1.5">
                          {u.number}
                        </span>
                        {u.name}
                      </span>
                      <span className="font-mono text-[11px] font-bold shrink-0" style={{ color }}>
                        {u.marksShare}%
                        {u.totalMarksObserved > 0 ? ` (${u.totalMarksObserved}M)` : ` (${u.questionCount}Q)`}
                      </span>
                    </div>
                    <div className="w-full h-3.5 bg-paper-dark rounded-full overflow-hidden border border-paper-line">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%`, backgroundColor: color }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Year-Wise Observed Marks SVG Chart */}
          <div className="lg:col-span-5 bg-paper-light rounded-xl border border-paper-line p-6 shadow-paper space-y-4 flex flex-col justify-between">
            <div className="border-b border-paper-line pb-3">
              <h2 className="font-serif font-bold text-lg text-ink">
                Year-Wise Marks Comparison
              </h2>
              <p className="text-[11px] text-ink-muted">
                Top units compared across exam years with verifiable marks.
              </p>
            </div>

            {yearComparison.years.length >= 2 ? (
              <div className="space-y-4">
                <svg
                  viewBox="0 0 360 190"
                  className="w-full h-auto"
                  role="img"
                  aria-label="Year-wise observed marks chart"
                >
                  {/* Baseline & grid */}
                  {[0, 0.5, 1].map((frac) => {
                    const y = 155 - frac * 125;
                    const val = Math.round(yearComparison.maxYearVal * frac);
                    return (
                      <g key={frac}>
                        <line x1="34" y1={y} x2="348" y2={y} stroke="#E2D9C8" strokeDasharray="3 3" />
                        <text x="28" y={y + 3} textAnchor="end" fontSize="9" fill="#6F7A74" fontFamily="monospace">
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Grouped bars per year */}
                  {yearComparison.years.map((yr, yi) => {
                    const groupWidth = 310 / yearComparison.years.length;
                    const groupX = 38 + yi * groupWidth;
                    const nUnits = Math.max(1, yearComparison.chartUnits.length);
                    const barW = Math.max(6, Math.min(20, (groupWidth - 16) / nUnits - 2));
                    const totalGroupBarsW = nUnits * (barW + 2);
                    const startX = groupX + (groupWidth - totalGroupBarsW) / 2;
                    return (
                      <g key={yr}>
                        {yearComparison.chartUnits.map((u, ui) => {
                          const val = u.yearMarks?.[yr] || 0;
                          const h = (val / yearComparison.maxYearVal) * 125;
                          return (
                            <rect
                              key={u.id}
                              x={startX + ui * (barW + 2)}
                              y={155 - h}
                              width={barW}
                              height={Math.max(0, h)}
                              rx="2"
                              fill={CHART_COLORS[ui % CHART_COLORS.length]}
                              opacity={hoveredUnitId && hoveredUnitId !== u.id ? 0.35 : 0.92}
                            >
                              <title>{`${u.number} (${yr}): ${val} Marks`}</title>
                            </rect>
                          );
                        })}
                        <text
                          x={groupX + groupWidth / 2}
                          y="174"
                          textAnchor="middle"
                          fontSize="10"
                          fill="#29332F"
                          fontFamily="monospace"
                        >
                          {yr}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Legend */}
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-ink-soft">
                  {yearComparison.chartUnits.map((u, ui) => (
                    <span key={u.id} className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-sm inline-block"
                        style={{ backgroundColor: CHART_COLORS[ui % CHART_COLORS.length] }}
                      />
                      <span className="truncate max-w-[130px]">
                        {u.number}: {u.name}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 rounded-lg bg-paper border border-paper-line text-center text-xs text-ink-muted leading-relaxed">
                Upload papers with verifiable marks from <strong>2 or more exam years</strong> (include years in filenames like <code>2022</code>, <code>2023</code>) to unlock the year-wise comparison chart.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Readable Summary Table */}
      {sortedUnits.length > 0 && (
        <div className="bg-paper-light rounded-xl border border-paper-line p-5 sm:p-6 shadow-paper overflow-x-auto">
          <h2 className="font-serif font-bold text-lg text-ink mb-4">
            Weightage Summary Table
          </h2>
          <table className="w-full text-left text-xs border-collapse min-w-[560px]">
            <thead>
              <tr className="border-b border-paper-line text-[10px] font-mono uppercase text-ink-muted">
                <th className="py-2 pr-3">Unit / Topic</th>
                <th className="py-2 px-3">Observed Marks</th>
                <th className="py-2 px-3">Appearances</th>
                <th className="py-2 px-3">Observed Share</th>
                <th className="py-2 pl-3">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line/60">
              {sortedUnits.map((u) => (
                <tr
                  key={u.id}
                  onClick={() => scrollToUnit(u.id)}
                  className="hover:bg-paper cursor-pointer transition-colors"
                >
                  <td className="py-2.5 pr-3 font-medium text-ink">
                    <span className="font-mono text-[11px] text-ink-muted mr-1.5">{u.number}</span>
                    {u.name}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-ink-soft">
                    {u.totalMarksObserved > 0 ? `${u.totalMarksObserved} M` : 'N/A'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-ink-soft">
                    {u.appearancesCount ?? u.questionCount}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-forest">
                    {u.marksShare}%
                  </td>
                  <td className="py-2.5 pl-3">
                    <span
                      className={
                        u.priority === 'High' ? 'editorial-stamp text-[10px]' : 'editorial-stamp-forest text-[10px]'
                      }
                    >
                      {u.priority}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detailed Unit Cards */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-paper-line pb-3">
          <h2 className="font-serif font-bold text-xl text-ink">
            Detailed Unit Breakdown ({units.length})
          </h2>
          <span className="text-xs font-mono text-ink-muted">Historical Observed Weightage</span>
        </div>

        <div className="grid grid-cols-1 gap-5">
          {units.map((unit) => {
            const unitQuestions = questions.filter((q) => q.unitId === unit.id);
            const isHighPriority = unit.priority === 'High';
            const isHighlighted = hoveredUnitId === unit.id;

            return (
              <div
                key={unit.id}
                id={`weightage-unit-${unit.id}`}
                className={`bg-paper-light rounded-xl border p-6 shadow-paper space-y-4 transition-colors ${
                  isHighlighted ? 'border-forest ring-1 ring-forest/20' : 'border-paper-line'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-paper-line pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-forest bg-paper px-2.5 py-0.5 rounded border border-paper-line">
                        {unit.number}
                      </span>
                      <span className={isHighPriority ? 'editorial-stamp' : 'editorial-stamp-forest'}>
                        {unit.priority} Yield
                      </span>
                      <span className="text-xs font-mono text-ink-muted">
                        {unit.questionCount} unique Qs
                        {unit.totalMarksObserved > 0 ? ` · ${unit.totalMarksObserved}M observed` : ''}
                      </span>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-ink">{unit.name}</h3>
                  </div>

                  <div className="flex items-center gap-6 sm:text-right">
                    <div>
                      <div className="text-2xl font-serif font-bold text-forest font-mono">
                        {unit.marksShare}%
                      </div>
                      <div className="text-[10px] uppercase font-mono text-ink-muted">
                        {unit.isMarksEstimatedFromCount ? 'Question Share' : 'Observed Share'}
                      </div>
                    </div>
                    <div className="border-l border-paper-line pl-6">
                      <div className="text-2xl font-serif font-bold text-ink font-mono">
                        ~{unit.recommendedHours} hrs
                      </div>
                      <div className="text-[10px] uppercase font-mono text-ink-muted">Study Est.</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 bg-paper p-4 rounded-lg border border-paper-line">
                    <h4 className="text-xs font-mono font-semibold text-ink-muted uppercase">
                      Topics Observed In This Unit
                    </h4>
                    <ul className="space-y-1.5 text-xs text-ink-soft">
                      {unit.vitalTopics?.map((topic, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-forest shrink-0"></span>
                          <span>{topic}</span>
                        </li>
                      ))}
                      {(!unit.vitalTopics || unit.vitalTopics.length === 0) && (
                        <li className="text-ink-muted italic">Observed curriculum content</li>
                      )}
                    </ul>
                  </div>

                  <div className="space-y-2 bg-paper p-4 rounded-lg border border-paper-line">
                    <h4 className="text-xs font-mono font-semibold text-ink-muted uppercase">
                      Top Questions ({unitQuestions.length} Found)
                    </h4>
                    {unitQuestions.length > 0 ? (
                      <ul className="space-y-2 text-xs">
                        {unitQuestions.slice(0, 3).map((uq) => (
                          <li key={uq.id} className="flex items-start justify-between gap-2">
                            <span className="text-ink font-medium truncate">
                              {uq.number}: {uq.text}
                            </span>
                            <button
                              onClick={() => setSelectedQuestion(uq)}
                              className="text-forest hover:underline font-mono text-[11px] shrink-0"
                            >
                              Answer →
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-xs text-ink-muted italic">No questions mapped yet.</div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
