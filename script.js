const fileInput = document.getElementById('resumeFile');
const dropzone = document.getElementById('dropzone');
const fileSelected = document.getElementById('fileSelected');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const analyzeBtn = document.getElementById('analyzeBtn');
const errorMessage = document.getElementById('errorMessage');
let selectedFile = null;

function showError(message) { errorMessage.textContent = message; errorMessage.classList.add('show'); }
function clearError() { errorMessage.textContent = ''; errorMessage.classList.remove('show'); }
function formatSize(bytes) { return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`; }
function setFile(file) {
  clearError();
  if (!file) return;
  const allowed = /\.(pdf|docx|txt)$/i.test(file.name);
  if (!allowed) return showError('Please choose a PDF, DOCX, or TXT file.');
  if (file.size > 5 * 1024 * 1024) return showError('Your file is larger than 5 MB. Please choose a smaller file.');
  selectedFile = file;
  fileName.textContent = file.name;
  fileSize.textContent = `${formatSize(file.size)} · Ready to analyze`;
  document.querySelector('.file-badge').textContent = file.name.split('.').pop().toUpperCase();
  fileSelected.classList.add('show');
  dropzone.style.display = 'none';
  analyzeBtn.disabled = false;
}
fileInput.addEventListener('change', e => setFile(e.target.files[0]));
document.getElementById('removeFile').addEventListener('click', () => {
  selectedFile = null; fileInput.value = ''; fileSelected.classList.remove('show'); dropzone.style.display = 'flex'; analyzeBtn.disabled = true; clearError();
});
['dragenter','dragover'].forEach(type => dropzone.addEventListener(type, e => { e.preventDefault(); dropzone.classList.add('dragover'); }));
['dragleave','drop'].forEach(type => dropzone.addEventListener(type, e => { e.preventDefault(); dropzone.classList.remove('dragover'); }));
dropzone.addEventListener('drop', e => setFile(e.dataTransfer.files[0]));

function safeText(value, fallback = 'Not provided') { return typeof value === 'string' && value.trim() ? value.trim() : fallback; }
function listItems(items, fallback) { return (Array.isArray(items) && items.length ? items : [fallback]).map(item => `<li>${escapeHtml(String(item))}</li>`).join(''); }
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function chips(items, emptyText) { if (!Array.isArray(items) || !items.length) return `<span class="chip">${escapeHtml(emptyText)}</span>`; return items.map(x => `<span class="chip">${escapeHtml(String(x))}</span>`).join(''); }
function renderResults(a, name) {
  const score = Math.max(0, Math.min(100, Number(a.overallScore) || 0));
  document.getElementById('overallScore').textContent = score;
  document.getElementById('bigScoreRing').style.background = `conic-gradient(var(--mint) ${score}%, #26364a ${score}%)`;
  document.getElementById('scoreLabel').textContent = safeText(a.scoreLabel, 'Resume reviewed');
  document.getElementById('scoreSummary').textContent = safeText(a.summary);
  document.getElementById('roleFit').textContent = safeText(a.roleFit);
  document.getElementById('resultFileName').textContent = `Review for ${name}`;
  const sections = Array.isArray(a.sectionScores) ? a.sectionScores : [];
  document.getElementById('sectionScores').innerHTML = sections.map(s => {
    const n = Math.max(0, Math.min(100, Number(s.score) || 0));
    return `<div><div class="section-score-head"><span>${escapeHtml(safeText(s.name,'Category'))}</span><span>${n}/100</span></div><div class="bar-track"><div class="bar-fill" style="width:${n}%"></div></div></div>`;
  }).join('') || '<p class="muted-text">No section scores returned.</p>';
  document.getElementById('strengthsList').innerHTML = listItems(a.strengths, 'No specific strengths were returned.');
  const improvements = Array.isArray(a.improvements) ? a.improvements : [];
  document.getElementById('improvementsList').innerHTML = improvements.length ? improvements.map(x => {
    const p = ['High','Medium','Low'].includes(x.priority) ? x.priority : 'Medium';
    return `<div class="improvement"><div class="improvement-head"><b>${escapeHtml(safeText(x.title,'Suggested improvement'))}</b><span class="priority ${p.toLowerCase()}">${p}</span></div><p>${escapeHtml(safeText(x.detail))}</p></div>`;
  }).join('') : '<p class="muted-text">No improvement items returned.</p>';
  document.getElementById('presentKeywords').innerHTML = chips(a.atsKeywords?.present, 'No keywords identified');
  document.getElementById('missingKeywords').innerHTML = chips(a.atsKeywords?.missing, 'No missing keywords identified');
  const rewrites = Array.isArray(a.bulletRewrites) ? a.bulletRewrites : [];
  document.getElementById('rewritesList').innerHTML = rewrites.length ? rewrites.map(x => `<div class="rewrite"><small>EXAMPLE IMPROVEMENT</small><p><strong>Current:</strong> ${escapeHtml(safeText(x.before))}</p><p><strong>Suggested:</strong> ${escapeHtml(safeText(x.after))}</p></div>`).join('') : '<p class="muted-text">No bullet rewrites returned.</p>';
  document.getElementById('nextStepsList').innerHTML = listItems(a.nextSteps, 'Review the feedback and update your resume.');
  const section = document.getElementById('results'); section.classList.remove('hidden'); section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

analyzeBtn.addEventListener('click', async () => {
  if (!selectedFile) return;
  clearError();
  analyzeBtn.disabled = true;
  analyzeBtn.innerHTML = '<span class="loading-label">Analyzing with Gemini…</span><span class="spinner"></span>';
  const body = new FormData(); body.append('resume', selectedFile); body.append('targetRole', document.getElementById('targetRole').value.trim()); body.append('experienceLevel', document.getElementById('experienceLevel').value);
  try {
    const response = await fetch('/api/analyze', { method: 'POST', body });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Analysis failed. Please try again.');
    renderResults(result.analysis, result.fileName || selectedFile.name);
  } catch (err) { showError(err.message || 'Unable to connect. Check that the server is running and try again.'); }
  finally { analyzeBtn.disabled = !selectedFile; analyzeBtn.innerHTML = '<span>Analyze my resume</span><span>↗</span>'; }
});
document.getElementById('printBtn').addEventListener('click', () => window.print());
