require('dotenv').config();
const express = require('express');
const multer = require('multer');
const mammoth = require('mammoth');
const path = require('path');

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /\.(pdf|docx|txt)$/i.test(file.originalname);
    cb(ok ? null : new Error('Please upload a PDF, DOCX, or TXT resume.'), ok);
  }
});
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '1mb' }));

async function extractResume(file) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.pdf') {
    // PDF.js is more resilient than the legacy pdf-parse wrapper when a PDF
    // contains a damaged or unusual cross-reference (XRef) table.
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loadingTask = getDocument({
      data: new Uint8Array(file.buffer),
      useSystemFonts: true,
      isEvalSupported: false,
      stopAtErrors: false
    });
    const document = await loadingTask.promise;
    const pages = [];
    try {
      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();
        const pageText = content.items
          .map(item => ('str' in item ? item.str : ''))
          .filter(Boolean)
          .join(' ');
        pages.push(pageText);
        page.cleanup();
      }
    } finally {
      await document.destroy();
    }
    return pages.join('\n');
  }
  if (ext === '.docx') return (await mammoth.extractRawText({ buffer: file.buffer })).value;
  return file.buffer.toString('utf8');
}

app.post('/api/analyze', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Choose a resume file first.' });
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: 'Gemini API key is missing. Add GEMINI_API_KEY to your .env file and restart the server.' });
    }
    const resumeText = (await extractResume(req.file)).trim();
    if (resumeText.length < 80) return res.status(422).json({ error: 'We could not read enough text. Try a text-based PDF or DOCX file.' });

    const role = (req.body.targetRole || 'General role').toString().slice(0, 120);
    const level = (req.body.experienceLevel || 'Not specified').toString().slice(0, 80);
    const prompt = `You are an expert, fair, practical resume coach and ATS reviewer. Analyze the resume below for the target role: ${role}. Experience level: ${level}.
Return ONLY valid JSON (no markdown fences) with this exact structure:
{
 "overallScore": number from 0 to 100,
 "scoreLabel": "short label",
 "summary": "2-3 sentence honest overview",
 "roleFit": "short role-fit assessment",
 "strengths": ["3-5 specific strengths"],
 "improvements": [{"title":"...","detail":"...","priority":"High|Medium|Low"}],
 "atsKeywords": {"present":["..."],"missing":["..."]},
 "sectionScores": [{"name":"Content & impact","score":0},{"name":"Skills relevance","score":0},{"name":"ATS readability","score":0},{"name":"Structure","score":0}],
 "bulletRewrites": [{"before":"existing weak or vague wording, or explain if absent","after":"stronger truthful example; do not invent metrics or experience"}],
 "nextSteps": ["3 concrete actions"]
}
Rules: Be constructive, specific, and evidence-based. Do not invent qualifications, employers, dates, metrics, or skills. If information is absent, say so. Scores are guidance, not a hiring prediction. Keep each item concise.
RESUME TEXT:\n${resumeText.slice(0, 18000)}`;

    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(process.env.GEMINI_API_KEY), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.35 } })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || 'Gemini could not analyze this resume.';
      return res.status(response.status === 429 ? 429 : 502).json({ error: message });
    }
    const raw = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('');
    if (!raw) return res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
    let analysis;
    try { analysis = JSON.parse(raw); } catch { return res.status(502).json({ error: 'Could not read the AI response. Please try again.' }); }
    res.json({ analysis, fileName: req.file.originalname });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Something went wrong while analyzing the resume.' });
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'AI Resume Analyzer' }));
app.use((err, _req, res, _next) => res.status(400).json({ error: err.message || 'Invalid upload.' }));
// Vercel imports this Express app as a serverless function.
// Keep app.listen for local development only.
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`AI Resume Analyzer running at http://localhost:${port}`));
}

module.exports = app;
