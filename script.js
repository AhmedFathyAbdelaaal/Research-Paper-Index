
// ── DATA ──────────────────────────────────────────────────────────────────
let papers = [];

let nextId = 1;
let editingId = null;
let currentTab = 'all';

async function initData() {
  try {
    const res = await fetch('/api/papers');
    if (res.ok) {
      const data = await res.json();
      if (data && data.length > 0) {
        papers = data;
      }
    }
  } catch (e) {
    console.warn('Could not fetch from local server. Ensure server.js is running.', e);
  }
  
  nextId = Math.max(...papers.map(p => p.id), 0) + 1;
  applyFilters();
}

async function save() {
  let pwd = localStorage.getItem('db-pwd');
  if (!pwd) {
    pwd = prompt('Enter admin password to save changes:');
    if (!pwd) { toast('Save cancelled.'); return; }
  }

  try {
    const res = await fetch('/api/papers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Password': pwd
      },
      body: JSON.stringify(papers)
    });

    if (res.status === 401) {
      localStorage.removeItem('db-pwd');
      toast('Incorrect password.');
      console.warn('Unauthorized to save.');
      return;
    }

    if (!res.ok) {
      console.warn('Failed to save to server.');
      toast('Failed to save.');
    } else {
      localStorage.setItem('db-pwd', pwd);
    }
  } catch (e) {
    console.warn('Failed to connect to local server to save data.', e);
  }
}


// ── TAB LOGIC ─────────────────────────────────────────────────────────────
const tabCols = {
  all:      null,
  biblio:   [0,1,2,3,4],
  pipeline: [5,6,7,8],
  content:  [9,10,11,12,13,14,15,16,17,18],
  critical: [19,20,21,22,23]
};

function setTab(tab, el) {
  currentTab = tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  applyFilters();
}

// ── RENDER ────────────────────────────────────────────────────────────────
function statusBadge(s) {
  const cls = { 'Unread':'b-unread','Partially Read':'b-partial','Read':'b-read','Annotated':'b-annotated' }[s] || 'b-unread';
  return `<span class="badge ${cls}">${s}</span>`;
}

function priorityBadge(p) {
  const cls = { 'High':'b-high','Medium':'b-medium','Low':'b-low' }[p] || 'b-medium';
  return `<span class="badge ${cls}">${p}</span>`;
}

function scorePips(n) {
  let h = '<div class="score-pips">';
  for (let i = 1; i <= 5; i++) h += `<div class="pip${i<=n?' on':''}"></div>`;
  return h + '</div>';
}

function esc(s) {
  return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function clamp(s) {
  if (!s) return '<span class="cell-dash">—</span>';
  return `<div class="cell-clamp">${esc(s)}</div>`;
}

function renderTable(data) {
  const body = document.getElementById('table-body');
  document.getElementById('stat-count').textContent = data.length;

  if (data.length === 0) {
    body.innerHTML = `<tr><td colspan="24"><div class="empty-state"><p>◦</p><p>No papers match your filters.</p></div></td></tr>`;
    applyTabVisibility();
    return;
  }

  body.innerHTML = data.map(p => `
    <tr onclick="toggleExpand(${p.id})" id="row-${p.id}">
      <td class="td-title col-biblio"><div class="cell-clamp">${esc(p.title)||'—'}</div></td>
      <td class="td-authors col-biblio"><div class="cell-clamp">${esc(p.authors)||'—'}</div></td>
      <td class="td-date col-biblio">${esc(p.date)||'—'}</td>
      <td class="col-biblio">${clamp(p.venue)}</td>
      <td class="col-biblio">${clamp(p.found)}</td>
      <td class="col-pipeline">${statusBadge(p.status)}</td>
      <td class="col-pipeline">${priorityBadge(p.priority)}</td>
      <td class="col-pipeline">${scorePips(p.relevance)}</td>
      <td class="col-pipeline link-cell">${p.link ? `<a href="${esc(p.link)}" target="_blank" onclick="event.stopPropagation()">open ↗</a>` : '<span class="cell-dash">—</span>'}</td>
      <td class="col-content">${clamp(p.keywords)}</td>
      <td class="col-content" style="max-width:220px">${clamp(p.summary)}</td>
      <td class="col-content" style="max-width:220px">${clamp(p.arguments)}</td>
      <td class="col-content">${clamp(p.theoretical)}</td>
      <td class="col-content">${clamp(p.conceptual)}</td>
      <td class="col-content">${clamp(p.rqs)}</td>
      <td class="col-content">${clamp(p.methodology)}</td>
      <td class="col-content">${clamp(p.datasets)}</td>
      <td class="col-content" style="max-width:220px">${clamp(p.results)}</td>
      <td class="col-content" style="max-width:220px">${clamp(p.conclusions)}</td>
      <td class="col-critical" style="max-width:220px">${clamp(p.gaps)}</td>
      <td class="col-critical">${clamp(p.future)}</td>
      <td class="col-critical">${clamp(p.practice)}</td>
      <td class="col-critical" style="max-width:220px">${clamp(p.relation)}</td>
      <td class="col-critical" style="max-width:220px">${clamp(p.quotes)}</td>
    </tr>
    <tr class="expand-row" id="expand-${p.id}" style="display:none;">
      <td colspan="24">
        <div class="expand-panel">
          ${expandField('Summary', p.summary)}
          ${expandField('Key Arguments', p.arguments)}
          ${expandField('Theoretical Framework', p.theoretical)}
          ${expandField('Conceptual Framework', p.conceptual)}
          ${expandField('Research Questions / Objectives', p.rqs)}
          ${expandField('Methodology', p.methodology)}
          ${expandField('Datasets', p.datasets)}
          ${expandField('Analysis & Results', p.results)}
          ${expandField('Conclusions', p.conclusions)}
          ${expandField('Gaps & Critiques', p.gaps)}
          ${expandField('Future Research', p.future)}
          ${expandField('Implications for Practice', p.practice)}
          ${expandField('Relation to My Work', p.relation)}
          ${expandFieldQuote('Quotes', p.quotes)}
        </div>
        <div class="expand-actions">
          <button class="btn btn-accent" onclick="event.stopPropagation(); openModal(${p.id})">Edit</button>
          <button class="btn" onclick="event.stopPropagation(); deletePaper(${p.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');

  applyTabVisibility();
}

function expandField(label, val) {
  if (!val) return '';
  return `<div class="field-block">
    <div class="field-label">${label}</div>
    <div class="field-value">${esc(val)}</div>
  </div>`;
}

function expandFieldQuote(label, val) {
  if (!val) return '';
  return `<div class="field-block" style="grid-column:1/-1">
    <div class="field-label">${label}</div>
    <div class="field-value quote-val">${esc(val)}</div>
  </div>`;
}

function toggleExpand(id) {
  const row = document.getElementById(`expand-${id}`);
  const mainRow = document.getElementById(`row-${id}`);
  const isOpen = row.style.display !== 'none';
  // close all
  document.querySelectorAll('.expand-row').forEach(r => r.style.display = 'none');
  document.querySelectorAll('tbody tr:not(.expand-row)').forEach(r => r.classList.remove('expanded'));
  if (!isOpen) {
    row.style.display = '';
    mainRow.classList.add('expanded');
  }
}

// ── FILTER ────────────────────────────────────────────────────────────────
function applyFilters() {
  const q   = document.getElementById('search-input').value.toLowerCase();
  const st  = document.getElementById('filter-status').value;
  const pr  = document.getElementById('filter-priority').value;
  const rel = parseInt(document.getElementById('filter-relevance').value) || 0;

  const filtered = papers.filter(p => {
    if (st  && p.status !== st) return false;
    if (pr  && p.priority !== pr) return false;
    if (rel && p.relevance < rel) return false;
    if (q) {
      const hay = [p.title, p.authors, p.keywords, p.summary, p.theoretical,
                   p.conceptual, p.methodology, p.relation, p.arguments].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  renderTable(filtered);
}

function applyTabVisibility() {
  const cols = tabCols[currentTab];
  const ths  = document.querySelectorAll('#col-header-row th');
  const gths = document.querySelectorAll('#group-row th');

  ths.forEach((th, i) => {
    th.style.display = (!cols || cols.includes(i)) ? '' : 'none';
  });

  document.querySelectorAll('tbody tr:not(.expand-row)').forEach(row => {
    row.querySelectorAll('td:not([colspan])').forEach((td, i) => {
      td.style.display = (!cols || cols.includes(i)) ? '' : 'none';
    });
  });

  const groups = [
    { th: gths[0], indices: [0,1,2,3,4] },
    { th: gths[1], indices: [5,6,7,8] },
    { th: gths[2], indices: [9,10,11,12,13,14,15,16,17,18] },
    { th: gths[3], indices: [19,20,21,22,23] }
  ];
  groups.forEach(({ th, indices }) => {
    const visible = !cols || indices.some(i => cols.includes(i));
    th.style.display = visible ? '' : 'none';
    if (visible && cols) th.colSpan = indices.filter(i => cols.includes(i)).length;
    else th.colSpan = indices.length;
  });
}

// ── MODAL ─────────────────────────────────────────────────────────────────
const fields = ['title','authors','date','venue','found','status','priority','relevance',
  'link','keywords','summary','arguments','theoretical','conceptual','rqs','methodology',
  'datasets','results','conclusions','gaps','future','practice','relation','quotes'];

function openModal(id) {
  editingId = id || null;
  document.getElementById('modal-title-text').textContent = id ? 'Edit paper' : 'Add paper';

  if (id) {
    const p = papers.find(x => x.id === id);
    fields.forEach(f => {
      const el = document.getElementById('f-' + f);
      if (el) el.value = p[f] || '';
    });
  } else {
    fields.forEach(f => {
      const el = document.getElementById('f-' + f);
      if (el) el.value = f === 'status' ? 'Unread' : f === 'priority' ? 'High' : f === 'relevance' ? '3' : '';
    });
  }

  document.getElementById('modal').classList.add('open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  editingId = null;
}

function backdropClose(e) {
  if (e.target === document.getElementById('modal')) closeModal();
}

function savePaper() {
  const title = document.getElementById('f-title').value.trim();
  if (!title) { toast('Title is required.'); return; }

  const data = {};
  fields.forEach(f => {
    const el = document.getElementById('f-' + f);
    data[f] = el ? el.value.trim() : '';
  });
  data.relevance = parseInt(data.relevance) || 1;

  if (editingId) {
    const idx = papers.findIndex(p => p.id === editingId);
    papers[idx] = { ...papers[idx], ...data };
    toast('Paper updated.');
  } else {
    papers.unshift({ id: nextId++, ...data });
    toast('Paper added.');
  }

  save();
  closeModal();
  applyFilters();
}

function deletePaper(id) {
  if (!confirm('Delete this paper from your index?')) return;
  papers = papers.filter(p => p.id !== id);
  save();
  applyFilters();
  toast('Paper deleted.');
}

// ── BULK IMPORT ───────────────────────────────────────────────────────────
function openImportModal() {
  document.getElementById('import-textarea').value = '';
  document.getElementById('import-modal').classList.add('open');
}

function closeImportModal() {
  document.getElementById('import-modal').classList.remove('open');
}

function importBackdropClose(e) {
  if (e.target === document.getElementById('import-modal')) closeImportModal();
}

function doImport() {
  const raw = document.getElementById('import-textarea').value.trim();
  if (!raw) { toast('Paste some JSON first.'); return; }

  let arr;
  try {
    arr = JSON.parse(raw);
  } catch (err) {
    toast('Invalid JSON: ' + err.message);
    return;
  }

  // Accept a single object or an array of objects
  if (!Array.isArray(arr)) {
    if (arr && typeof arr === 'object') arr = [arr];
    else { toast('JSON must be an array of paper objects.'); return; }
  }

  const existingTitles = new Set(papers.map(p => (p.title || '').trim().toLowerCase()));
  let added = 0, skipped = 0;

  arr.forEach(item => {
    if (!item || typeof item !== 'object' || !item.title || !String(item.title).trim()) {
      skipped++;
      return;
    }
    const key = String(item.title).trim().toLowerCase();
    if (existingTitles.has(key)) { skipped++; return; }

    // Only copy known fields; ignore any incoming id so we never collide
    const entry = {};
    fields.forEach(f => { entry[f] = item[f] != null ? item[f] : ''; });
    const rel = parseInt(entry.relevance);
    entry.relevance = Number.isNaN(rel) ? '' : rel;
    entry.id = nextId++;

    papers.unshift(entry);
    existingTitles.add(key);
    added++;
  });

  if (added > 0) save();
  applyFilters();
  closeImportModal();
  toast(`Imported ${added} paper${added !== 1 ? 's' : ''}` + (skipped ? `, skipped ${skipped} (duplicate/invalid).` : '.'));
}

// ── CSV EXPORT ────────────────────────────────────────────────────────────
function exportCSV() {
  const headers = ['Title','Authors','Date','Publication Venue','Where You Found It',
    'Status','Reading Priority','Relevance Score (1-5)','Link','Key Concepts / Keywords',
    'Short Summary','Key Arguments or Claims','Theoretical Framework','Conceptual Framework',
    'Research Questions / Objectives / Hypotheses','Methodology / Research Design','Datasets (if any)',
    'Analysis & Results','Conclusions','Gaps or Critiques','Implications for Future Research',
    'Implications for Practice','How Does It Relate to My Work','Direct Quotes Worth Using (with page numbers)'];

  const keys = ['title','authors','date','venue','found','status','priority','relevance',
    'link','keywords','summary','arguments','theoretical','conceptual','rqs','methodology',
    'datasets','results','conclusions','gaps','future','practice','relation','quotes'];

  const csvRow = arr => arr.map(v => `"${String(v||'').replace(/"/g,'""')}"`).join(',');
  const rows   = [csvRow(headers), ...papers.map(p => csvRow(keys.map(k => p[k]||'')))];

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: 'research_index.csv' });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast('CSV exported.');
}

// ── TOAST ─────────────────────────────────────────────────────────────────
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2500);
}

// ── INIT ──────────────────────────────────────────────────────────────────
initData();
