# ExamSutra (परीक्षा सूत्र)

> **Past papers. Clear priorities. Better preparation.**

ExamSutra is a genuinely working, AI-powered academic platform engineered for university students to upload previous-year question papers (PYQs), extract verbatim examination questions, distinguish exact repetitions from conceptual rephrasings, compute syllabus unit marks weightage, and prepare strategically for university examinations.

**Completely free for all students. No login, registration, student accounts, or payment required.**

---

## 🏛️ Brand & Editorial Design System

ExamSutra preserves its human-crafted academic journal and stationery aesthetic:

- **Typography**: 
  - Expressive editorial headings typeset in *Fraunces* (Google Fonts variable serif).
  - High-readability body text, navigation, and dashboard data in *DM Sans*.
  - Paper codes, formulas, and examiner checklists in *JetBrains Mono*.
- **Palette**:
  - **Paper Ivory** (`#F5F0E6`, `#FAF7F2`, `#EFE8DA`): Tactile paper and parchment backgrounds.
  - **Forest Green** (`#315447`, `#274238`): Academic primary buttons, deep anchors, and brand marks.
  - **Ink Charcoal** (`#29332F`): High-contrast readable typography.
  - **Terracotta** (`#BE684D`): Hand-annotated stamps, Tier 1 vital markers, and thread highlights.
  - **Warm Mustard** (`#D5A64E`): Priority indicators, highlighter strokes, and key concepts.
  - **Soft Sage** (`#DFE6D9`): Pill badges, card tints, and background highlights.

---

## ⚡ Core Functional Architecture

Unlike static visual prototypes, ExamSutra runs a complete, multi-stage processing pipeline:

### 1. Zero Hardcoded Locks (Any University & Subject)
- The platform is no longer restricted to hardcoded Operating Systems data.
- Students can input **any university**, **course/degree**, **department**, **semester**, and **subject name**.
- Hardcoded sample data exists solely under an explicitly identified **Explore Demo Analysis** benchmark for instant previewing.

### 2. Multi-PDF Processing Engine (`server/pdfProcessor.js`)
- Streams PDF buffers directly into coordinate-aware memory extraction (`pdf2json`).
- Groups text segments into continuous lines with vertical coordinate grouping (`y`-tolerance) and multi-column sorting.
- Preserves question numbering (`Q1`, `Q2(a)`, `3.b`, `Part A Q1`, etc.), sub-sections, and page numbers.
- Extracts marks accurately from diverse university notations (`[10 Marks]`, `(10)`, `[10M]`, etc.).
- Identifies exam years and sessions from document metadata and filenames.
- **Multimodal Vision OCR Fallback**: Automatically detects scanned/image-only PDFs (<40 digital characters) and delegates to Google Gemini multimodal vision if `GEMINI_API_KEY` is present.

### 3. Question Intelligence Engine (`server/questionIntelligence.js`)
- **Exact Repetition**: Identifies identical questions across examination sessions via normalized string matching.
- **Conceptual Similarity**: Groups questions with different phrasing but identical core concepts using token n-grams and Jaccard similarity (e.g. differentiating theoretical statements from numerical safety problems).
- **Transparent Priority Scoring**:
  - **Tier 1 (Vital)**: Questions with high recurrence (appearing in 75%+ of papers), recurring marks weightage, and high recency.
  - **Tier 2 (Frequent)**: Questions that rotate every 1–2 examination cycles.
  - **Tier 3 (Rotational)**: Specialized elective or rotational concepts.
  - Generates clear, non-speculative priority rationales (historical evidence, not prediction guarantees).
- **Curriculum Unit Weightage**: Calculates actual marks share percentages, frequency, study budget hours, and historical trends.

### 4. AI Model Answer Generator (`server/geminiService.js`)
- Connects to Google Gemini API (`gemini-2.5-flash`) through the backend.
- Produces tailored answers for:
  - **Short Answer (2–3 Marks)**: Concise textbook definitions and governing rules.
  - **Standard Answer (5–8 Marks)**: Structured headings, operational flow, and examples.
  - **Comprehensive Blueprint (10–15 Marks)**: Derivations, matrices, trade-off comparisons, and conclusion.
  - Mandatory examiner keywords, evaluation checklists, and diagram descriptions.
  - Exportable as markdown or printable physical answer cards.

### 5. Mock Paper Generator
- Generates configurable mock papers (50, 70, 100 Marks | 1.5, 2, 3 Hours | Standard / Analytical / High-Yield).
- Calibrated to the university's observed question style and section structure.
- Features real-time countdown timer, student scratchpad notes, self-grading answer key reveal, and clean printable layout.

### 6. High-Yield Revision Suite
- Topic-wise formula sheets, comparison tables, and last-minute cheat sheets.
- Printable and downloadable.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher; verified on Node v24.19.0)
- npm (v9 or higher)

### Environment Setup
Copy the environment example file:
```bash
cp .env.example .env
```
To enable live AI model answer generation and multimodal OCR for scanned PDFs, add your Gemini API key in `.env`:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: If `GEMINI_API_KEY` is omitted, ExamSutra functions smoothly using the built-in deterministic academic engine).*

### Running the Application

Run both frontend and backend concurrently:
```bash
npm run dev
```

Or run individually:
```bash
# Terminal 1: Node.js Express Backend (Port 5000)
npm run server

# Terminal 2: Vite React Frontend (Port 3000)
npm run client
```

Open your browser to:
```
http://localhost:3000 (Development mode with Hot Reload)
or
http://localhost:5000 (Production server with integrated API)
```

---

## 🧪 Automated Test Suite

Run the full end-to-end verification test suite:
```bash
node scratch/test_full_workflow.js
```
Verifies:
1. API health and feature configuration.
2. Real PDF text extraction across multiple exam sessions.
3. Exact duplicate matching vs conceptual cluster detection.
4. Priority scoring calculations and transparent rationales.
5. AI model answer synthesis.
6. Mock paper generation with authentic university instructions.
7. Subject switching and 100% data isolation between subjects.

---

## 🔒 Security & Privacy Pledge

- **Permanent Zero-Authentication**: No passwords, accounts, emails, or phone numbers.
- **Backend-Only Credentials**: API keys (`GEMINI_API_KEY`) reside exclusively in backend environment variables and are never transmitted to the browser.
- **In-Memory Document Handling**: Uploaded PDF buffers are processed temporarily in memory and not permanently retained.
- **Session Isolation**: Analysis state is stored in browser session storage with an immediate "Clear Analysis" option.

---

## 📄 License
Open Academic Initiative. Built for university students everywhere.
