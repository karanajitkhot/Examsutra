/**
 * ExamSutra Question Intelligence Engine
 * - Strictly separates Exact Repetitions vs Conceptual Similarity
 * - Never invents missing marks or examination years
 * - Transparent Priority Scoring (Tier 1 Vital / Tier 2 Frequent / Tier 3 Rotational)
 * - Accurate Topic & Unit Marks Weightage (flagged when partial)
 * - Preserves source file, PDF page, and CO/BL metadata when available
 */

import { findUniversityPattern } from '../src/data/universityPatterns.js';

const STOP_WORDS = new Set([
  'explain', 'describe', 'what', 'is', 'are', 'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'at',
  'to', 'for', 'with', 'by', 'from', 'about', 'between', 'into', 'through', 'after', 'before',
  'state', 'define', 'discuss', 'calculate', 'solve', 'derive', 'illustrate', 'differentiate',
  'distinguish', 'compare', 'contrast', 'write', 'short', 'note', 'notes', 'given', 'following',
  'suitable', 'example', 'examples', 'diagram', 'diagrams', 'neat', 'step', 'steps', 'using',
  'how', 'which', 'their', 'its', 'also', 'problem', 'counterexample', 'algorithm', 'algorithms',
  'various', 'different', 'detail', 'details', 'brief', 'briefly', 'enumerate', 'list', 'elaborate'
]);

function normalizeText(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSignificantTokens(text = '') {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function calculateJaccardSimilarity(tokensA, tokensB) {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function analyzeQuestionIntelligence(extractedQuestions, metadata = {}) {
  const totalRawCount = extractedQuestions.length;

  if (totalRawCount === 0) {
    return createEmptyAnalysis(metadata);
  }

  const uniPattern =
    findUniversityPattern(metadata.university || '') ||
    (metadata.detectedUniversity
      ? findUniversityPattern(metadata.detectedUniversity.id)
      : null);

  // 1. Identify distinct papers & verifiable exam years/sessions
  const paperSources = [...new Set(extractedQuestions.map((q) => q.sourceFile))];
  const paperYears = [
    ...new Set(extractedQuestions.map((q) => q.year).filter(Boolean))
  ].sort();
  const papersCount = Math.max(1, paperSources.length);

  // 2. Exact Duplicate Matching (strict normalized wording equality)
  const exactGroups = new Map();
  extractedQuestions.forEach((q, idx) => {
    const normalized = normalizeText(q.questionText);
    if (!exactGroups.has(normalized)) {
      exactGroups.set(normalized, []);
    }
    exactGroups.get(normalized).push({ ...q, rawIndex: idx });
  });

  const exactRepeatedQuestionsCount = Array.from(exactGroups.values()).filter(
    (grp) => grp.length > 1
  ).length;

  // 3. Conceptual Similarity Clustering (only over distinct wordings)
  const representativeQuestions = Array.from(exactGroups.values()).map((group) => {
    const primary = group[0];
    return {
      ...primary,
      exactOccurrences: group,
      exactCount: group.length,
      normalized: normalizeText(primary.questionText),
      tokens: extractSignificantTokens(primary.questionText)
    };
  });

  const clusters = [];
  const assigned = new Set();

  for (let i = 0; i < representativeQuestions.length; i++) {
    if (assigned.has(i)) continue;

    const base = representativeQuestions[i];
    const clusterItems = [base];
    assigned.add(i);

    for (let j = i + 1; j < representativeQuestions.length; j++) {
      if (assigned.has(j)) continue;
      const candidate = representativeQuestions[j];

      const jaccard = calculateJaccardSimilarity(base.tokens, candidate.tokens);
      const sameTopic =
        base.topic &&
        candidate.topic &&
        base.topic !== 'General Topic' &&
        base.topic === candidate.topic;

      // Require meaningful lexical overlap so unrelated questions don't falsely merge
      if (jaccard >= 0.42 || (sameTopic && jaccard >= 0.22)) {
        clusterItems.push(candidate);
        assigned.add(j);
      }
    }

    const totalAppearances = clusterItems.reduce((sum, item) => sum + item.exactCount, 0);
    const allOccurrences = clusterItems.flatMap((item) => item.exactOccurrences);
    const distinctPapers = new Set(allOccurrences.map((o) => o.sourceFile)).size;

    // Count wording frequency inside this cluster to distinguish exact vs rephrased
    const wordingCounts = new Map();
    allOccurrences.forEach((o) => {
      const norm = normalizeText(o.questionText);
      wordingCounts.set(norm, (wordingCounts.get(norm) || 0) + 1);
    });
    const hasExactRepeat = Array.from(wordingCounts.values()).some((c) => c > 1);
    const hasConceptualVariant = clusterItems.length > 1;

    clusters.push({
      id: `cluster-${clusters.length + 1}`,
      title:
        base.topic && base.topic !== 'General Topic'
          ? base.topic
          : base.tokens.slice(0, 4).join(' ') || 'Recurring Concept',
      unit: base.unit || null,
      representativeQuestion: base.questionText,
      totalAppearances,
      distinctPapers,
      items: clusterItems,
      allOccurrences,
      wordingCounts,
      hasExactRepeat,
      hasConceptualVariant,
      isRecurring: totalAppearances > 1 || clusterItems.length > 1
    });
  }

  // 4. Build Curated Questions with Transparent Priority Scores
  let questionCounter = 1;
  let questionsWithMarksCount = 0;
  const processedQuestions = [];

  clusters.forEach((cluster) => {
    const primary = cluster.items[0];
    const occurrences = cluster.allOccurrences;
    const appearancesCount = occurrences.length;

    const yearsAppeared = [
      ...new Set(occurrences.map((o) => (o.year ? o.year.split(' ')[0] : null)).filter(Boolean))
    ].sort();

    // Only keep verifiable marks (never invent 10M!)
    const validMarks = occurrences
      .map((o) => o.marks)
      .filter((m) => typeof m === 'number' && !Number.isNaN(m));

    if (validMarks.length > 0) {
      questionsWithMarksCount += 1;
    }

    const avgMarks =
      validMarks.length > 0
        ? Math.round(validMarks.reduce((a, b) => a + b, 0) / validMarks.length)
        : null;

    const totalMarksObserved = validMarks.reduce((a, b) => a + b, 0);

    // Distinct paper coverage ratio (more meaningful than raw count)
    const coverageRatio = cluster.distinctPapers / papersCount;

    // Transparent Scoring (0–100 scale)
    const recurrenceScore = Math.min(45, coverageRatio * 45);
    const yearSpreadScore =
      yearsAppeared.length > 0
        ? Math.min(20, (yearsAppeared.length / papersCount) * 20)
        : 0;
    const currentMaxYear = yearsAppeared.length
      ? Math.max(...yearsAppeared.map((y) => parseInt(y, 10) || 0))
      : 0;
    const recencyScore =
      currentMaxYear >= 2023 ? 15 : currentMaxYear >= 2021 ? 10 : currentMaxYear > 0 ? 6 : 0;
    const marksScore =
      avgMarks !== null ? Math.min(20, (avgMarks / 10) * 14) : 0;

    // Normalize nicely when papersCount === 1 so single-paper users still see meaningful marks ranking
    const baseScore =
      papersCount === 1
        ? Math.min(95, Math.max(25, Math.round(35 + (appearancesCount > 1 ? 20 : 0) + marksScore * 1.6 + recencyScore * 0.5)))
        : Math.min(99, Math.max(20, Math.round(recurrenceScore + yearSpreadScore + recencyScore + marksScore)));

    let priority = 'Tier 3';
    let priorityLabel = 'Low Priority (Rotational)';
    if (
      (papersCount > 1 && (baseScore >= 70 || coverageRatio >= 0.66)) ||
      (papersCount === 1 && (appearancesCount > 1 || (avgMarks !== null && avgMarks >= 10)))
    ) {
      priority = 'Tier 1';
      priorityLabel =
        papersCount > 1
          ? `High Priority (${cluster.distinctPapers}/${papersCount} papers)`
          : 'High Priority (High Marks / Repeated)';
    } else if (
      (papersCount > 1 && (baseScore >= 42 || coverageRatio >= 0.34)) ||
      (papersCount === 1 && avgMarks !== null && avgMarks >= 5)
    ) {
      priority = 'Tier 2';
      priorityLabel = 'Medium Priority';
    }

    const priorityReason = generatePriorityReason({
      appearancesCount,
      distinctPapers: cluster.distinctPapers,
      papersCount,
      yearsAppeared,
      avgMarks,
      priority,
      hasExactRepeat: cluster.hasExactRepeat,
      hasConceptualVariant: cluster.hasConceptualVariant
    });

    const variations = occurrences.map((occ) => {
      const occNorm = normalizeText(occ.questionText);
      const isExact = (cluster.wordingCounts.get(occNorm) || 0) > 1;
      const isSameAsPrimary = occNorm === normalizeText(primary.questionText);
      const occTokens = extractSignificantTokens(occ.questionText);
      const baseSet = new Set(primary.tokens);
      const sharedTerms = [...new Set(occTokens.filter((t) => baseSet.has(t)))].slice(0, 6);
      const simPct = isSameAsPrimary
        ? 100
        : Math.round(calculateJaccardSimilarity(primary.tokens, occTokens) * 100);

      return {
        year: occ.year || 'Year unspecified',
        session: occ.year && occ.year.includes(' ') ? occ.year.split(' ').slice(1).join(' ') : '',
        text: occ.questionText,
        marks: typeof occ.marks === 'number' ? occ.marks : null,
        sourceFile: occ.sourceFile,
        sourcePage: occ.sourcePage,
        co: occ.co || null,
        bl: occ.bl || null,
        isExact,
        similarityScore: simPct,
        sharedKeywords: sharedTerms
      };
    });

    const uniqueSharedTerms = [
      ...new Set(variations.flatMap((v) => v.sharedKeywords || []))
    ].slice(0, 6);

    const groupingExplanation =
      appearancesCount <= 1
        ? null
        : cluster.hasExactRepeat && cluster.hasConceptualVariant
        ? `Includes both identical wording repeats and rephrased variants sharing terms: ${uniqueSharedTerms.join(', ') || 'same topic'}.`
        : cluster.hasExactRepeat
        ? 'Grouped because the normalized question wording matched 100% identically across appearances.'
        : `Grouped by conceptual similarity (shared key terms: ${uniqueSharedTerms.join(', ') || primary.topic}).`;

    processedQuestions.push({
      id: `q-${100 + questionCounter}`,
      number: `Q${questionCounter}`,
      originalNumber: primary.questionNumber,
      text: primary.questionText,
      unitId: cleanUnitId(primary.unit),
      unitName: primary.unit || 'Unassigned Unit',
      marks: avgMarks, // null when absent — never invented!
      marksHistory: validMarks,
      totalMarksObserved,
      co: primary.co || null,
      bl: primary.bl || null,
      priority,
      priorityLabel,
      priorityReason,
      priorityScore: baseScore,
      appearancesCount,
      distinctPapersCount: cluster.distinctPapers,
      hasExactRepeat: cluster.hasExactRepeat,
      hasConceptualVariant: cluster.hasConceptualVariant,
      groupingExplanation,
      sharedKeywords: uniqueSharedTerms,
      years: yearsAppeared, // empty array when year not present in PDF/filename
      type:
        avgMarks === null
          ? 'Marks Unspecified'
          : avgMarks >= 10
          ? 'Long Analytical / Problem'
          : avgMarks >= 5
          ? 'Medium Explanatory'
          : 'Short / Objective',
      recurrenceScore: baseScore,
      tags: [
        primary.topic && primary.topic !== 'General Topic' ? primary.topic : null,
        primary.co,
        primary.bl,
        avgMarks !== null ? `${avgMarks}M` : null,
        priority
      ].filter(Boolean),
      sourceFile: primary.sourceFile,
      sourcePage: primary.sourcePage,
      extractionConfidence: primary.extractionConfidence,
      variations,
      modelAnswer: buildStructuredBlueprint(primary.questionText, primary.topic, avgMarks, primary.unit)
    });

    questionCounter += 1;
  });

  // Sort by priority score descending, then marks descending
  processedQuestions.sort((a, b) => {
    if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
    if (b.appearancesCount !== a.appearancesCount) return b.appearancesCount - a.appearancesCount;
    return (b.marks || 0) - (a.marks || 0);
  });

  // Re-number display labels in priority order while keeping originalNumber
  processedQuestions.forEach((q, idx) => {
    q.number = `Q${idx + 1}`;
  });

  // 5. Group into curriculum units only when units are detected; otherwise group by topic
  const assignedUnitNames = new Set(
    processedQuestions
      .map((q) => q.unitName)
      .filter((u) => u && u !== 'Unassigned Unit')
  );

  if (assignedUnitNames.size === 0) {
    // Group honestly by detected topic (do NOT fabricate fake "Unit I–V" syllabus titles)
    processedQuestions.forEach((q) => {
      const topic = q.tags.find((t) => !/^(CO|BL|L)\d|^\d+M$|^Tier \d/.test(t)) || 'General Questions';
      q.unitId = `topic-${topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      q.unitName = topic;
    });
  }

  // 6. Calculate Unit/Topic Historical Weightage from REAL observed marks
  const unitsMap = new Map();
  let totalObservedMarks = 0;

  processedQuestions.forEach((q) => {
    const uId = q.unitId;
    if (!unitsMap.has(uId)) {
      unitsMap.set(uId, {
        id: uId,
        number: assignedUnitNames.size > 0 ? formatUnitNumber(q.unitName) : 'Topic',
        name: formatUnitName(q.unitName),
        totalMarks: 0,
        questionCount: 0,
        appearancesTotal: 0,
        markedQuestionCount: 0,
        vitalTopics: new Set(),
        yearMarks: {}
      });
    }

    const uObj = unitsMap.get(uId);
    uObj.questionCount += 1;
    uObj.appearancesTotal += q.appearancesCount;
    if (typeof q.totalMarksObserved === 'number' && q.totalMarksObserved > 0) {
      uObj.totalMarks += q.totalMarksObserved;
      uObj.markedQuestionCount += 1;
      totalObservedMarks += q.totalMarksObserved;
    }

    q.variations.forEach((v) => {
      if (v.year && v.year !== 'Year unspecified' && typeof v.marks === 'number') {
        const yKey = v.year.split(' ')[0];
        uObj.yearMarks[yKey] = (uObj.yearMarks[yKey] || 0) + v.marks;
      }
    });

    const cleanTopic = q.tags.find((t) => !/^(CO|BL|L)\d|^\d+M$|^Tier \d/.test(t));
    if (cleanTopic) uObj.vitalTopics.add(cleanTopic);
  });

  const hasPartialWeightage = questionsWithMarksCount < processedQuestions.length;
  const totalAppearancesSum = processedQuestions.reduce((s, q) => s + q.appearancesCount, 0);

  const units = Array.from(unitsMap.values()).map((u, idx) => {
    const marksShare =
      totalObservedMarks > 0
        ? Math.round((u.totalMarks / totalObservedMarks) * 100)
        : Math.round((u.appearancesTotal / Math.max(1, totalAppearancesSum)) * 100);

    const historicalFrequency = Math.round(
      (u.appearancesTotal / Math.max(1, totalAppearancesSum)) * 100
    );

    const recommendedHours = Math.max(2, Math.round((marksShare / 100) * 30));
    let priority = 'Medium';
    let trend = 'Observed';
    if (marksShare >= 22) {
      priority = 'High';
      trend = 'High Weightage';
    } else if (marksShare < 10) {
      priority = 'Low';
      trend = 'Light Weightage';
    }

    return {
      id: u.id,
      number: u.number === 'Topic' ? `Topic ${idx + 1}` : u.number,
      name: u.name,
      totalMarksObserved: u.totalMarks,
      marksShare,
      isMarksEstimatedFromCount: totalObservedMarks === 0,
      historicalFrequency,
      questionCount: u.questionCount,
      appearancesCount: u.appearancesTotal,
      vitalTopics: Array.from(u.vitalTopics).slice(0, 4),
      yearMarks: u.yearMarks,
      trend,
      recommendedHours,
      priority
    };
  });

  units.sort((a, b) => b.marksShare - a.marksShare);

  // 7. Build Repeated Clusters for Repeated Question Explorer
  const repeatedClusters = clusters
    .filter((c) => c.isRecurring)
    .map((c, idx) => {
      const distinctYears = [
        ...new Set(c.allOccurrences.map((o) => (o.year ? o.year.split(' ')[0] : null)).filter(Boolean))
      ].sort();

      const matchType =
        c.hasExactRepeat && c.hasConceptualVariant
          ? 'Exact + Rephrased'
          : c.hasExactRepeat
          ? 'Exact Repetition'
          : 'Conceptual Similarity';

      const sutraInsight = c.hasExactRepeat
        ? `Identical wording appeared ${c.totalAppearances} times across ${c.distinctPapers} of ${papersCount} paper(s)${distinctYears.length ? ` (${distinctYears.join(', ')})` : ''}.`
        : `Same concept appeared with different wording across ${c.distinctPapers} of ${papersCount} paper(s)${distinctYears.length ? ` (${distinctYears.join(', ')})` : ''}. Study the underlying principle to handle rephrased questions.`;

      return {
        id: `cluster-${idx + 1}`,
        title: c.title,
        matchType,
        hasExactRepeat: c.hasExactRepeat,
        hasConceptualVariant: c.hasConceptualVariant,
        totalAppearances: c.totalAppearances,
        distinctPapers: c.distinctPapers,
        frequencyRatio: `${c.distinctPapers}/${papersCount} Paper${papersCount > 1 ? 's' : ''}`,
        unit: c.unit || c.title,
        representativeQuestion: c.representativeQuestion,
        variations: c.allOccurrences.map((occ) => {
          const occNorm = normalizeText(occ.questionText);
          const occTokens = extractSignificantTokens(occ.questionText);
          const baseSet = new Set(extractSignificantTokens(c.representativeQuestion));
          const sharedTerms = [...new Set(occTokens.filter((t) => baseSet.has(t)))].slice(0, 6);
          const simPct =
            occNorm === normalizeText(c.representativeQuestion)
              ? 100
              : Math.round(
                  calculateJaccardSimilarity(
                    extractSignificantTokens(c.representativeQuestion),
                    occTokens
                  ) * 100
                );
          return {
            year: occ.year || 'Year unspecified',
            session: occ.year && occ.year.includes(' ') ? occ.year.split(' ').slice(1).join(' ') : '',
            text: occ.questionText,
            marks: typeof occ.marks === 'number' ? occ.marks : null,
            sourceFile: occ.sourceFile,
            sourcePage: occ.sourcePage,
            co: occ.co || null,
            bl: occ.bl || null,
            isExact: (c.wordingCounts.get(occNorm) || 0) > 1,
            similarityScore: simPct,
            sharedKeywords: sharedTerms
          };
        }),
        sutraInsight
      };
    });

  // 8. Revision Notes (synthesized strictly from extracted units/topics)
  const revisionNotes = units.slice(0, 12).map((u, idx) => ({
    id: `note-${idx + 1}`,
    title: `Revision Sheet: ${u.name}`,
    unit: u.number,
    category: 'Extracted Topic Digest',
    summary: `Based on ${u.questionCount} extracted question(s) (${u.marksShare}% observed share).`,
    content: generateRevisionSheetContent(
      u,
      processedQuestions.filter((q) => q.unitId === u.id)
    )
  }));

  const conceptualClustersCount = repeatedClusters.filter((c) => c.hasConceptualVariant).length;
  const repeatedQuestionsTotal = processedQuestions.filter((q) => q.appearancesCount > 1).length;
  const repeatRatioPercent =
    processedQuestions.length > 0
      ? ((repeatedQuestionsTotal / processedQuestions.length) * 100).toFixed(1)
      : '0.0';

  const tier1Questions = processedQuestions.filter((q) => q.priority === 'Tier 1');
  const tier1Share =
    processedQuestions.length > 0
      ? Math.round((tier1Questions.length / processedQuestions.length) * 100)
      : 0;

  return {
    id: metadata.subject
      ? metadata.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : 'analyzed-subject',
    name: metadata.subject || 'Uploaded Question Papers',
    code: metadata.code || '',
    stream: metadata.branch || '',
    university: metadata.university || metadata.detectedUniversity?.name || 'Custom University',
    universityPattern: uniPattern
      ? {
          id: uniPattern.id,
          shortName: uniPattern.shortName,
          name: uniPattern.name,
          totalMarks: uniPattern.totalMarks,
          duration: uniPattern.duration,
          internalBreakdown: uniPattern.internalBreakdown,
          passingCriteria: uniPattern.passingCriteria,
          structureSummary: uniPattern.structureSummary,
          studyTips: uniPattern.studyTips,
          sourceNote: uniPattern.sourceNote
        }
      : null,
    course: metadata.course || '',
    branch: metadata.branch || '',
    semester: metadata.semester || '',
    examPattern: metadata.examPattern || uniPattern?.defaultExamPattern || '',
    syllabusMapped: (metadata.syllabusUnits?.length || 0) > 0,
    syllabusUnitCount: metadata.syllabusUnits?.length || 0,
    syllabusSummary: Array.isArray(metadata.syllabusUnits) && metadata.syllabusUnits.length > 0
      ? metadata.syllabusUnits
          .filter((u) => u && u.unitNumber)
          .map((u) => `${u.unitNumber}: ${u.name || ''}${u.keywords?.length ? ` (${u.keywords.slice(0, 8).join(', ')})` : ''}`)
          .join('\n')
      : (metadata.syllabusSummary || ''),
    isDemo: false,
    papersAnalyzedCount: papersCount,
    paperSources,
    paperYears,
    totalQuestionsExtracted: totalRawCount,
    uniqueQuestionsCount: processedQuestions.length,
    exactRepeatedCount: exactRepeatedQuestionsCount,
    similarGroupsCount: conceptualClustersCount,
    repeatQuestionRatio: `${repeatRatioPercent}%`,
    strategicPreparednessIndex: Math.min(98, Math.max(40, tier1Share > 0 ? Math.min(96, 60 + tier1Share) : 55)),
    hasPartialWeightage,
    totalObservedMarks,
    units,
    questions: processedQuestions,
    repeatedClusters,
    revisionNotes
  };
}

function cleanUnitId(unitStr) {
  if (!unitStr) return 'unassigned';
  const match = unitStr.match(/(?:UNIT|MODULE|SECTION|PART)[\s\-_.:]*([IVXLCDM]+|\d+|[A-C])/i);
  if (match) return `unit-${match[1].toLowerCase()}`;
  return 'unassigned';
}

function formatUnitNumber(unitStr = '') {
  const match = unitStr.match(/(?:UNIT|MODULE|SECTION|PART)[\s\-_.:]*([IVXLCDM]+|\d+|[A-C])/i);
  if (match) return `Unit ${match[1].toUpperCase()}`;
  return 'Unit';
}

function formatUnitName(unitStr = '') {
  if (unitStr.includes(':')) return unitStr.split(':').slice(1).join(':').trim();
  return unitStr || 'General Topics';
}

function generatePriorityReason({
  appearancesCount,
  distinctPapers,
  papersCount,
  yearsAppeared,
  avgMarks,
  priority,
  hasExactRepeat,
  hasConceptualVariant
}) {
  const parts = [];
  if (papersCount > 1) {
    parts.push(`Appeared ${appearancesCount}× across ${distinctPapers} of ${papersCount} papers`);
  } else {
    parts.push(`Appeared ${appearancesCount}× in uploaded paper`);
  }
  if (yearsAppeared.length > 0) parts.push(`years: ${yearsAppeared.join(', ')}`);
  if (avgMarks !== null) parts.push(`avg ${avgMarks} marks`);
  else parts.push('marks not stated');
  if (hasExactRepeat) parts.push('exact wording repeat');
  else if (hasConceptualVariant) parts.push('rephrased concept repeat');

  const label =
    priority === 'Tier 1'
      ? 'High priority (historical evidence, not a guarantee)'
      : priority === 'Tier 2'
      ? 'Medium priority'
      : 'Lower priority';
  return `${label}: ${parts.join(' · ')}.`;
}

function buildStructuredBlueprint(questionText, topic, marks, unit) {
  const marksLabel = marks !== null ? `${marks} Marks` : 'Marks unspecified';
  return {
    isBlueprintOnly: true,
    shortAnswer: `Framework (2 Marks): Start with a crisp 2-line definition of ${topic || 'the asked concept'}, followed by one formula, rule, or two distinguishing points. Click "Elaborate with AI" (requires GEMINI_API_KEY in backend .env) for a tailored model answer.`,
    mediumAnswer: `Framework (5–8 Marks) for:\n"${questionText}"\n\n1. Definition & Context (${unit || 'core concept'}).\n2. Core Mechanism / Working Principles (3–5 clear bullet points).\n3. Neat labeled diagram, comparison table, or short example.\n\nNote: This is a structural answer blueprint. Use "Elaborate with AI" when GEMINI_API_KEY is configured for a full subject-specific answer.`,
    detailedAnswer: `Blueprint (${marksLabel}):\n1. Introduction & standard definition.\n2. Underlying architecture / theory / governing equations.\n3. Step-by-step derivation, algorithm, or worked example.\n4. Advantages, limitations & comparison with alternatives.\n5. Summary / real-world application.\n\nNote: Click "Elaborate with AI" once GEMINI_API_KEY is configured on the backend for a generated model answer.`,
    keywords: topic && topic !== 'General Topic' ? [topic] : ['Core Definition', 'Key Mechanism', 'Example / Diagram'],
    examinerChecklist: [
      'Open with a direct definition matching the question verb (Define / Explain / Compare / Solve)',
      'Address every sub-part mentioned in the question',
      'Add a labeled diagram, table, or worked trace wherever applicable'
    ],
    diagramSuggestion: 'Include a clear, labeled flowchart, block diagram, or comparison table supporting your explanation.'
  };
}

function generateRevisionSheetContent(unit, unitQuestions = []) {
  const qBullets = unitQuestions
    .slice(0, 10)
    .map(
      (q) =>
        `- **${q.number}**${q.marks !== null ? ` (${q.marks}M)` : ''}${
          q.appearancesCount > 1 ? ` [${q.appearancesCount}×]` : ''
        }: ${q.text}`
    )
    .join('\n');

  return `### ${unit.name} (${unit.number})
**Observed Weightage:** ${unit.marksShare}% ${unit.isMarksEstimatedFromCount ? '(by question count — marks missing in papers)' : 'of observed marks'} · ${unit.questionCount} unique question(s)

#### Questions Found in Uploaded Papers
${qBullets || '- No questions mapped yet.'}

#### Quick Study Note *(ExamSutra Guide — Not from source paper)*
- Focus first on questions marked **Tier 1** or appearing multiple times.
- Practice concise definitions for short bits and structured diagrams/tables for long questions.`;
}

function createEmptyAnalysis(metadata) {
  return {
    id: 'empty-analysis',
    name: metadata.subject || 'University Examination',
    code: '',
    university: metadata.university || '',
    universityPattern: null,
    course: metadata.course || '',
    branch: metadata.branch || '',
    semester: metadata.semester || '',
    isDemo: false,
    papersAnalyzedCount: 0,
    paperSources: [],
    paperYears: [],
    totalQuestionsExtracted: 0,
    uniqueQuestionsCount: 0,
    exactRepeatedCount: 0,
    similarGroupsCount: 0,
    repeatQuestionRatio: '0.0%',
    strategicPreparednessIndex: 0,
    hasPartialWeightage: false,
    totalObservedMarks: 0,
    units: [],
    questions: [],
    repeatedClusters: [],
    revisionNotes: []
  };
}
