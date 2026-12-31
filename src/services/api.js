const rawApiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiBase
  ? rawApiBase.endsWith('/api')
    ? rawApiBase
    : `${rawApiBase}/api`
  : '/api';

/**
 * Check backend connection and feature configuration
 */
export async function fetchServerStatus() {
  try {
    const res = await fetch(`${API_BASE}/config`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('[ExamSutra API] Server status check unreachable:', err.message);
  }
  return { geminiConfigured: false, offline: true };
}

/**
 * Analyzes uploaded question papers via the backend PDF processing & intelligence pipeline.
 * Never fabricates or substitutes sample demo data on error.
 */
export async function analyzePapers(formData) {
  try {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      body: formData
    });

    let result = null;
    try {
      result = await res.json();
    } catch {
      return {
        success: false,
        error: `Server returned an unexpected response (HTTP ${res.status}).`
      };
    }

    if (res.ok && result.success && result.data) {
      return {
        success: true,
        data: result.data,
        rawQuestions: result.rawQuestions || [],
        reports: result.reports || [],
        unreadableFiles: result.unreadableFiles || [],
        processingTimeMs: result.processingTimeMs || null,
        detectedUniversity: result.detectedUniversity || null
      };
    }

    return {
      success: false,
      error: result.error || 'Could not extract questions from the uploaded PDF files.',
      unreadableFiles: result.unreadableFiles || [],
      message: result.message
    };
  } catch (err) {
    console.error('[ExamSutra API] Backend connection error:', err);
    return {
      success: false,
      error:
        'Could not reach the ExamSutra analysis backend (port 5000). Please make sure the server is running with `npm run dev` or `npm run server` and try again.'
    };
  }
}

/**
 * Re-run Question Intelligence after student edits, deletes, or adds extracted questions.
 */
export async function reanalyzeQuestions(questions, metadata = {}) {
  try {
    const res = await fetch(`${API_BASE}/reanalyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questions, metadata })
    });

    const result = await res.json();
    if (res.ok && result.success && result.data) {
      return {
        success: true,
        data: result.data,
        rawQuestions: result.rawQuestions || questions,
        processingTimeMs: result.processingTimeMs || null
      };
    }
    return {
      success: false,
      error: result.error || 'Could not re-analyze edited questions.'
    };
  } catch (err) {
    console.error('[ExamSutra API] Re-analyze connection error:', err);
    return {
      success: false,
      error: 'Could not reach the ExamSutra backend (port 5000). Ensure the server is running.'
    };
  }
}

/**
 * Search verified public open-source PDF archives directly inside ExamSutra (DBATU, SPPU, etc.)
 */
export async function findPyqsInApp({ university, subject, semester, branch }) {
  try {
    const res = await fetch(`${API_BASE}/find-pyqs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ university, subject, semester, branch })
    });
    const result = await res.json();
    if (res.ok) return result;
    return { success: false, results: [], syllabusResults: [], message: result.error || 'Search failed.' };
  } catch (err) {
    console.error('[ExamSutra API] find-pyqs error:', err);
    return {
      success: false,
      results: [],
      syllabusResults: [],
      message: 'Could not reach the backend server (port 5000). Ensure the server is running.'
    };
  }
}

/**
 * Safely load a public direct PDF URL into a browser File object ready for ExamSutra analysis.
 */
export async function fetchPaperAsFile(url, preferredName = '') {
  const res = await fetch(`${API_BASE}/fetch-paper`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, preferredName })
  });

  if (!res.ok) {
    let errMsg = `Could not fetch PDF (HTTP ${res.status}).`;
    try {
      const errJson = await res.json();
      if (errJson?.error) errMsg = errJson.error;
    } catch {
      // keep default
    }
    throw new Error(errMsg);
  }

  const blob = await res.blob();
  const headerName = res.headers.get('X-ExamSutra-Filename');
  const filename = headerName
    ? decodeURIComponent(headerName)
    : preferredName || 'question_paper.pdf';

  return new File([blob], filename.toLowerCase().endsWith('.pdf') ? filename : `${filename}.pdf`, {
    type: 'application/pdf'
  });
}

/**
 * Request customized model answer elaboration from Gemini backend or academic blueprint
 */
export async function fetchModelAnswer(
  question,
  universityMeta = {},
  detailLevel = 'medium',
  customLength = ''
) {
  try {
    const res = await fetch(`${API_BASE}/model-answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionText: question.text,
        questionNumber: question.number,
        marks: question.marks,
        unit: question.unitName,
        topic: question.tags?.[0],
        university: universityMeta.university,
        subject: universityMeta.name || universityMeta.subject,
        syllabusSummary: universityMeta.syllabusSummary || '',
        detailLevel,
        customLength
      })
    });

    const response = await res.json();
    if (res.ok && response.success && response.modelAnswer) {
      return {
        modelAnswer: response.modelAnswer,
        isAiGenerated: Boolean(response.isAiGenerated),
        aiError: response.aiError || null,
        aiMessage: response.aiMessage || null
      };
    }
    return {
      modelAnswer: question.modelAnswer || null,
      isAiGenerated: false,
      aiError: 'API_ERROR',
      aiMessage: response.error || 'Could not generate answer right now.'
    };
  } catch (err) {
    console.warn('[ExamSutra API] Error fetching model answer from backend:', err);
    return {
      modelAnswer: question.modelAnswer || null,
      isAiGenerated: false,
      aiError: 'NETWORK_ERROR',
      aiMessage: 'Could not reach the backend server (port 5000). Showing saved blueprint.'
    };
  }
}

/**
 * Generate a configured mock paper calibrated to the university pattern
 */
export async function generateMockPaper(config) {
  try {
    const res = await fetch(`${API_BASE}/mock-paper`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });

    const result = await res.json();
    if (res.ok && result.success && result.mockPaper) {
      return {
        ...result.mockPaper,
        isAiGenerated: Boolean(result.isAiGenerated),
        aiError: result.aiError || null,
        aiMessage: result.aiMessage || null
      };
    }
    throw new Error(result.error || 'Mock paper generation failed.');
  } catch (err) {
    console.error('[ExamSutra API] Mock generator error:', err);
    throw err;
  }
}
