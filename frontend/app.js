// LedgerLens Animated Frontend — Landing + Vendor Invoice Audit + Production AI Audit

// API Configuration — set via window.API_BASE_URL or defaults to relative path
const API_BASE = (typeof window !== 'undefined' && window.API_BASE_URL) || '';

const state = {
  currentView: 'landing',
  backendAvailable: false,
  backendError: null,
  // Vendor invoice state
  vendorInvoices: [],
  vendorBatchId: 'LL-2026-084',
  vendorResults: null,
  // Production AI state
  productionDocuments: [],
  productionBatchId: 'PB-AI-DEMO',
  productionProduct: 'Eco Notebooks',
  productionUnitsProduced: 1000,
  productionUnitsDefective: 50,
  productionBatchDate: '2026-12-10',
  aiCategorized: [],
  aiBatchDetails: {},
  aiPnL: null,
  aiAnomalies: [],
  aiReinvestment: [],
  aiAnalysisDone: false,
  productionApproved: false,
};

// ============================================================================
// FORMAT HELPERS
// ============================================================================

function formatINR(num) {
  return '₹' + Math.abs(Number(num || 0)).toLocaleString('en-IN');
}

function formatSignedINR(num) {
  const n = Number(num || 0);
  const sign = n < 0 ? '-' : '';
  return sign + '₹' + Math.abs(n).toLocaleString('en-IN');
}

function showToast(msg, icon = 'check_circle', iconClass = 'text-clean') {
  const container = document.getElementById('toast-container');
  const msgEl = document.getElementById('toast-message');
  const iconEl = document.getElementById('toast-icon');
  msgEl.textContent = msg;
  iconEl.textContent = icon;
  iconEl.className = `material-symbols-outlined text-[20px] ${iconClass}`;
  container.hidden = false;
  setTimeout(() => { container.hidden = true; }, 4500);
}

// ============================================================================
// BACKEND CONNECTION CHECK
// ============================================================================

async function checkBackend() {
  const badge = document.getElementById('backend-status');
  const badgeText = document.getElementById('backend-status-text');
  const banner = document.getElementById('backend-status-banner');
  
  try {
    const resp = await fetch(`${API_BASE}/api/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (resp.ok) {
      const data = await resp.json();
      state.backendAvailable = true;
      badge.className = 'w-3 h-3 rounded-full bg-green-500';
      badgeText.textContent = 'Backend Connected';
      badgeText.className = 'text-green-600';
      banner.hidden = true;
      return true;
    } else {
      throw new Error('Backend returned ' + resp.status);
    }
  } catch (err) {
    state.backendAvailable = false;
    state.backendError = err.message;
    badge.className = 'w-3 h-3 rounded-full bg-red-500';
    badgeText.textContent = 'Backend Disconnected';
    badgeText.className = 'text-red-600';
    banner.hidden = false;
    return false;
  }
}

// ============================================================================
// NAVIGATION
// ============================================================================

function navigateTo(viewName) {
  state.currentView = viewName;

  document.querySelectorAll('main > section[data-view]').forEach((sec) => {
    sec.hidden = sec.getAttribute('data-view') !== viewName;
  });

  document.querySelectorAll('#main-nav .nav-btn').forEach((btn) => {
    const isActive = btn.getAttribute('data-nav') === viewName;
    btn.className = isActive
      ? 'nav-btn px-3 py-1.5 rounded-full bg-primary text-on-primary transition-all duration-200 cursor-pointer'
      : 'nav-btn px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all duration-200 cursor-pointer';
  });

  if (viewName === 'vendor-audit') renderVendorAuditView();
  if (viewName === 'production-audit') renderProductionAuditView();
  if (viewName === 'production-approval') renderProductionApprovalView();
  if (viewName === 'production-report') renderProductionReportView();
  if (viewName === 'vendor-report') renderVendorReportView();
}

// ============================================================================
// VENDOR INVOICE AUDIT (existing flow)
// ============================================================================

function renderVendorAuditView() {
  const dropzone = document.getElementById('vendor-dropzone');
  const stagedPreview = document.getElementById('vendor-staged-preview');
  const stagedFilename = document.getElementById('vendor-staged-filename');
  const stagedSummary = document.getElementById('vendor-staged-summary');
  const resultsSection = document.getElementById('vendor-results-section');
  const resultsContent = document.getElementById('vendor-results-content');

  // Load demo batch on first view
  if (state.vendorInvoices.length === 0) {
    loadVendorDemoBatch();
  }

  document.getElementById('load-demo-vendor-btn')?.addEventListener('click', () => {
    loadVendorDemoBatch();
    showToast('Demo vendor batch loaded');
  });

  document.getElementById('run-vendor-audit-btn')?.addEventListener('click', async () => {
    if (state.vendorInvoices.length === 0) {
      showToast('No invoices staged', 'error', 'text-error');
      return;
    }
    await runVendorAudit();
  });

  // File upload
  const fileInput = document.getElementById('vendor-csv-file');
  if (fileInput) {
    fileInput.addEventListener('change', async () => {
      if (fileInput.files && fileInput.files.length > 0) {
        await handleVendorCsvFile(fileInput.files[0]);
      }
    });
  }

  // Drag and drop
  const dz = document.getElementById('vendor-dropzone');
  ['dragenter', 'dragover'].forEach((ev) => {
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('border-primary', 'bg-primary/10'); });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('border-primary', 'bg-primary/10'); });
  });
  dz.addEventListener('drop', async (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) await handleVendorCsvFile(file);
  });
}

function loadVendorDemoBatch() {
  state.vendorBatchId = 'LL-2026-084';
  state.vendorInvoices = [
    { invoice_id: 'INV-2041', vendor: 'Sharma Traders', claimed_total: 18400, expected_total: 18400, status: 'FLAGGED', category: 'duplicate', reason: 'Duplicate (already paid on 6 Dec); Repeat offender (2 past flags)' },
    { invoice_id: 'INV-2048', vendor: 'Kaveri Cloud Services', claimed_total: 13800, expected_total: 11800, status: 'FLAGGED', category: 'math_error', reason: 'Math error (expected ₹11,800, billed ₹13,800)' },
    { invoice_id: 'INV-2052', vendor: 'Narmada Office Supplies', claimed_total: 12400, expected_total: 12400, status: 'FLAGGED', category: 'policy', reason: 'Over ₹10,000 policy limit' },
    { invoice_id: 'INV-2039', vendor: 'BluePeak Telecom', claimed_total: 4200, expected_total: 4200, status: 'READY_FOR_APPROVAL', category: 'clean', reason: 'All checks passed' },
    { invoice_id: 'INV-2040', vendor: 'Vayu Courier Express', claimed_total: 3150, expected_total: 3150, status: 'READY_FOR_APPROVAL', category: 'clean', reason: 'All checks passed' },
  ];

  const total = state.vendorInvoices.reduce((s, r) => s + r.claimed_total, 0);
  const vendors = new Set(state.vendorInvoices.map((r) => r.vendor)).size;

  document.getElementById('vendor-staged-filename').textContent = 'demo_invoices_dec2026.csv';
  document.getElementById('vendor-staged-summary').textContent = `${state.vendorInvoices.length} invoices · Total ${formatINR(total)} · ${vendors} unique vendors`;
  document.getElementById('vendor-staged-preview').hidden = false;
}

async function handleVendorCsvFile(file) {
  const text = await file.text();
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    showToast('Could not parse CSV', 'error', 'text-error');
    return;
  }
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = cols[i] ?? '');
    return obj;
  });

  state.vendorInvoices = rows.map(r => ({
    invoice_id: r.invoice_id || r.invoice || 'INV-UNK',
    vendor: r.vendor || r.vendor_name || 'Unknown',
    claimed_total: Number(r.claimed_total || 0),
    expected_total: Number(r.expected_total || 0),
    status: r.status || 'READY_FOR_APPROVAL',
    category: r.category || 'clean',
    reason: r.reason || '',
  }));

  const total = state.vendorInvoices.reduce((s, r) => s + r.claimed_total, 0);
  document.getElementById('vendor-staged-filename').textContent = file.name;
  document.getElementById('vendor-staged-summary').textContent = `${state.vendorInvoices.length} invoices · Total ${formatINR(total)}`;
  document.getElementById('vendor-staged-preview').hidden = false;
  showToast(`Staged ${file.name} (${state.vendorInvoices.length} invoices)`);
}

async function runVendorAudit() {
  const btn = document.getElementById('run-vendor-audit-btn');
  const original = btn.innerHTML;
  btn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">refresh</span> Auditing...';
  btn.disabled = true;

  try {
    const resp = await fetch(`${API_BASE}/api/audit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'workspace' }),
    });
    if (resp.ok) {
      const data = await resp.json();
      state.vendorResults = data.results;
      state.vendorBatchId = data.batch_id;
      renderVendorAuditResults();
    } else {
      showToast('Audit failed', 'error', 'text-error');
    }
  } catch {
    showToast('Backend unavailable — using local audit', 'warning', 'text-warning');
    state.vendorResults = state.vendorInvoices.map(r => ({
      invoice_id: r.invoice_id,
      vendor: r.vendor,
      claimed_total: r.claimed_total,
      expected_total: r.expected_total,
      status: r.status,
      reasons: r.reason,
    }));
    renderVendorAuditResults();
  } finally {
    btn.innerHTML = original;
    btn.disabled = false;
  }
}

function renderVendorAuditResults() {
  const results = state.vendorResults || state.vendorInvoices;
  const resultsSection = document.getElementById('vendor-results-section');
  const resultsContent = document.getElementById('vendor-results-content');

  const clean = results.filter(r => r.status === 'READY_FOR_APPROVAL');
  const flagged = results.filter(r => r.status === 'FLAGGED');
  const cleanTotal = clean.reduce((s, r) => s + r.claimed_total, 0);
  const flaggedTotal = flagged.reduce((s, r) => s + r.claimed_total, 0);
  const saved = flagged.reduce((s, r) => s + (r.category === 'duplicate' ? r.claimed_total : Math.max(0, r.claimed_total - (r.expected_total || 0))), 0);

  resultsContent.innerHTML = `
    <div class="bg-surface-card rounded-lg border border-outline-variant p-6 shadow-sm">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <article class="p-4 rounded-md bg-clean-container/40 border border-outline-variant">
          <span class="font-label text-label-sm text-on-surface-variant">Clean Bills</span>
          <p class="font-title text-title-sm text-clean tabular-nums">${clean.length} · ${formatINR(cleanTotal)}</p>
        </article>
        <article class="p-4 rounded-md border border-outline-variant bg-error-container/40">
          <span class="font-label text-label-sm text-on-surface-variant">Flagged</span>
          <p class="font-title text-title-sm text-error tabular-nums">${flagged.length} · ${formatINR(flaggedTotal)}</p>
        </article>
        <article class="p-4 rounded-md border border-outline-variant bg-warning-container/40">
          <span class="font-label text-label-sm text-on-surface-variant">Money Saved</span>
          <p class="font-title text-title-sm text-warning tabular-nums">${formatINR(saved)}</p>
        </article>
        <article class="p-4 rounded-md border border-outline-variant bg-surface-container-low">
          <span class="font-label text-label-sm text-on-surface-variant">Batch</span>
          <p class="font-title text-title-sm text-on-surface tabular-nums">${state.vendorBatchId}</p>
        </article>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th class="px-4 py-3 text-left font-label text-label-sm text-on-surface-variant">Invoice</th>
              <th class="px-4 py-3 text-left font-label text-label-sm text-on-surface-variant">Vendor</th>
              <th class="px-4 py-3 text-right font-label text-label-sm text-on-surface-variant">Amount</th>
              <th class="px-4 py-3 text-left font-label text-label-sm text-on-surface-variant">Status</th>
              <th class="px-4 py-3 text-left font-label text-label-sm text-on-surface-variant">Reason</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant">
            ${results.map(r => `
              <tr class="hover:bg-surface-container-low/40 transition-colors">
                <td class="px-4 py-3 font-mono text-mono-sm text-on-surface whitespace-nowrap">${r.invoice_id}</td>
                <td class="px-4 py-3 font-body text-body-sm text-on-surface">${r.vendor}</td>
                <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface whitespace-nowrap">${formatINR(r.claimed_total)}</td>
                <td class="px-4 py-3">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${r.status === 'FLAGGED' ? 'bg-error-container text-on-error-container' : 'bg-clean-container text-on-clean-container'} font-label text-label-xs">
                    <span class="material-symbols-outlined text-[12px]" aria-hidden="true">${r.status === 'FLAGGED' ? 'error' : 'check_circle'}</span>
                    ${r.status === 'FLAGGED' ? 'Flagged' : 'Clean'}
                  </span>
                </td>
                <td class="px-4 py-3 font-body text-body-sm text-on-surface-variant">${r.reasons || r.reason}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="mt-6 flex justify-end">
        <button id="vendor-approve-btn" type="button" class="px-6 py-3 rounded bg-crimson text-on-crimson hover:bg-crimson-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">verified_user</span>
          Approve Clean Payments
        </button>
      </div>
    </div>
  `;

  resultsSection.hidden = false;

  document.getElementById('vendor-approve-btn')?.addEventListener('click', async () => {
    const cleanInvoices = clean.map(c => ({
      invoice_id: c.invoice_id,
      vendor: c.vendor,
      amount: c.claimed_total,
    }));
    if (cleanInvoices.length === 0) {
      showToast('No clean invoices to release', 'warning', 'text-warning');
      return;
    }
    try {
      const resp = await fetch(`${API_BASE}/api/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          release_payouts: true,
          flag_vendors: false,
          approved_invoices: cleanInvoices,
          vendors_to_flag: [],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        showToast(data.messages?.[0] || 'Clean payouts released');
        navigateTo('landing');
      }
    } catch {
      showToast('Approval failed', 'error', 'text-error');
    }
  });
}

// ============================================================================
// PRODUCTION AI AUDIT (AI-powered flow)
// ============================================================================

function renderProductionAuditView() {
  // Dropzone
  const dz = document.getElementById('prod-csv-dropzone');
  const fileInput = document.getElementById('prod-csv-file-input');
  const stagedPreview = document.getElementById('prod-staged-preview');
  const stagedFilename = document.getElementById('prod-staged-filename');
  const stagedSummary = document.getElementById('prod-staged-summary');

  fileInput?.addEventListener('change', async () => {
    if (fileInput.files && fileInput.files.length > 0) {
      await handleProductionCsvFile(fileInput.files[0]);
    }
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('border-ai', 'bg-ai/10'); });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('border-ai', 'bg-ai/10'); });
  });
  dz.addEventListener('drop', async (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) await handleProductionCsvFile(file);
  });

  // Demo buttons
  document.getElementById('load-demo-prod-btn')?.addEventListener('click', () => {
    loadDemoProductionBatch();
    showToast('Demo production batch loaded');
  });

  // AI Analysis button
  document.getElementById('ai-run-btn')?.addEventListener('click', runAIAnalysis);

  // Approval buttons
  document.getElementById('ai-approve-btn')?.addEventListener('click', () => submitProductionApproval(true));
  document.getElementById('ai-reject-btn')?.addEventListener('click', () => submitProductionApproval(false));

  // Initial state: load demo + auto-run AI
  loadDemoProductionBatch();
}

function loadDemoProductionBatch() {
  state.productionDocuments = [
    { text: 'Electricity bill for December 2026 - 500 units at ₹8/unit plus fixed charge ₹500', amount: 4500, units: 500, rate: 8, fixed_charge: 500 },
    { text: 'Water utility bill - 50 units at ₹15/unit plus fixed charge ₹100', amount: 850, units: 50, rate: 15, fixed_charge: 100 },
    { text: 'Labour wages for assembly team - 40 regular hours + 10 overtime hours at ₹200/hour', amount: 11000, regular_hours: 40, overtime_hours: 10, rate: 200 },
    { text: 'Raw material purchase - paper and ink supplies from PrintHub vendor', amount: 21600, invoice_id: 'INV-100', vendor: 'PrintHub' },
    { text: 'Rent for factory premises December 2026', amount: 5000, category: 'Rent', shared: true },
    { text: 'Maintenance contract for machinery quarterly service', amount: 2000, category: 'Maintenance', shared: false },
    { text: 'Sales to Corporate Client A - 900 units at ₹60/unit', amount: 54000, customer: 'Corporate Client A', units_sold: 900, price: 60, channel: 'B2B' },
    { text: 'Sales to Retail Customer B - 50 units at ₹65/unit', amount: 3250, customer: 'Retail Customer B', units_sold: 50, price: 65, channel: 'B2C' },
  ];

  state.productionBatchId = 'PB-AI-DEMO';
  state.productionProduct = 'Eco Notebooks';
  state.productionUnitsProduced = 1000;
  state.productionUnitsDefective = 50;
  state.productionBatchDate = '2026-12-10';
  state.aiAnalysisDone = false;

  document.getElementById('prod-staged-filename').textContent = 'production_bills_dec2026.csv';
  document.getElementById('prod-staged-summary').textContent = `${state.productionDocuments.length} documents · AI categorization pending`;
  document.getElementById('prod-staged-preview').hidden = false;

  // Hide results sections
  document.getElementById('ai-results-section').hidden = true;
  document.getElementById('ai-pnl-section').hidden = true;
  document.getElementById('ai-anomaly-section').hidden = true;
  document.getElementById('ai-reinvest-section').hidden = true;
  document.getElementById('ai-approval-section').hidden = true;
  document.getElementById('prod-report-section').hidden = true;
  document.getElementById('ai-run-btn').disabled = false;

  // Auto-run AI analysis on demo load
  setTimeout(() => runAIAnalysis(), 500);
}

async function handleProductionCsvFile(file) {
  const text = await file.text();
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    showToast('Could not parse CSV', 'error', 'text-error');
    return;
  }
  const headers = lines[0].split(',').map(h => h.trim());
  const rows = lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = cols[i] ?? '');
    return obj;
  });

  state.productionDocuments = rows.map(r => ({
    text: r.text || r.description || r.notes || '',
    amount: parseFloat(r.amount || r.cost || 0) || 0,
    units: parseFloat(r.units || 0) || 0,
    rate: parseFloat(r.rate || 0) || 0,
    invoice_id: r.invoice_id || '',
    vendor: r.vendor || '',
    customer: r.customer || '',
    units_sold: parseFloat(r.units_sold || 0) || 0,
    sale_date: r.sale_date || '',
    channel: r.channel || 'B2B',
    category_name: r.category || 'Overhead',
    shared: r.shared === 'true' || r.shared === '1',
    fixed_charge: parseFloat(r.fixed_charge || 0) || 0,
    regular_hours: parseFloat(r.regular_hours || 0) || 0,
    overtime_hours: parseFloat(r.overtime_hours || 0) || 0,
  }));

  const total = state.productionDocuments.reduce((s, d) => s + d.amount, 0);
  document.getElementById('prod-staged-filename').textContent = file.name;
  document.getElementById('prod-staged-summary').textContent = `${state.productionDocuments.length} documents · Total ₹${total.toLocaleString('en-IN')} · AI categorization pending`;
  document.getElementById('prod-staged-preview').hidden = false;
  showToast(`Staged ${file.name} (${state.productionDocuments.length} documents)`);
}

async function runAIAnalysis() {
  const btn = document.getElementById('ai-run-btn');
  const original = btn.innerHTML;
  btn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">refresh</span> AI Analyzing...';
  btn.disabled = true;

  try {
    const resp = await fetch(`${API_BASE}/api/ai/analyze-production`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        documents: state.productionDocuments,
        batch_id: state.productionBatchId,
        product: state.productionProduct,
        units_produced: state.productionUnitsProduced,
        units_defective: state.productionUnitsDefective,
      }),
    });
    if (!resp.ok) throw new Error('AI analysis failed');
    const data = await resp.json();

    state.aiCategorized = data.categorized_documents;
    state.aiBatchDetails = data.batch_details;
    state.aiPnL = data.pnl;
    state.aiAnomalies = data.anomalies;
    state.aiReinvestment = data.reinvestment_options;
    state.aiAnalysisDone = true;

    renderAIResults();
  } catch {
    showToast('AI analysis failed', 'error', 'text-error');
  } finally {
    btn.innerHTML = original;
    btn.disabled = false;
  }
}

function renderAIResults() {
  // Agent pipeline banner
  const agents = [
    { name: 'Document Categorizer', role: 'Classifies each bill', icon: 'category', color: 'text-primary' },
    { name: 'Batch Extractor', role: 'Extracts batch details', icon: 'description', color: 'text-warning' },
    { name: 'P&L Calculator', role: 'Computes profit/loss (Python)', icon: 'calculate', color: 'text-clean' },
    { name: 'Anomaly Detector', role: 'Flags damage control', icon: 'warning', color: 'text-error' },
    { name: 'Reinvestment Proposer', role: 'Ranks investment options', icon: 'trending_up', color: 'text-ai' },
  ];

  const agentsHtml = agents.map((a, i) => `
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40 flex items-center gap-3">
      <span class="w-8 h-8 rounded-full bg-${a.color.replace('text-', '')}-container text-${a.color.replace('text-', '')} flex items-center justify-center shrink-0">
        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">${a.icon}</span>
      </span>
      <div class="flex-1 min-w-0">
        <p class="font-title text-title-sm text-on-surface truncate">${a.name}</p>
        <p class="font-body text-body-xs text-on-surface-variant truncate">${a.role}</p>
      </div>
      ${i < agents.length - 1 ? '<span class="material-symbols-outlined text-[14px] text-on-surface-variant">chevron_right</span>' : ''}
    </article>
  `).join('');

  const resultsSection = document.getElementById('ai-results-section');
  let agentsBanner = document.getElementById('ai-agents-banner');
  if (!agentsBanner) {
    agentsBanner = document.createElement('div');
    agentsBanner.id = 'ai-agents-banner';
    agentsBanner.className = 'mb-4';
    resultsSection.insertBefore(agentsBanner, resultsSection.firstChild);
  }
  agentsBanner.innerHTML = `
    <div class="bg-surface-card rounded-lg border border-outline-variant p-4 shadow-sm mb-4">
      <h3 class="font-headline text-headline-sm text-on-surface mb-3">AI Agent Pipeline</h3>
      <div class="flex flex-col sm:flex-row gap-3">${agentsHtml}</div>
      <p class="font-body text-body-xs text-on-surface-variant mt-3">
        <span class="material-symbols-outlined text-[14px] text-ai" aria-hidden="true">smart_toy</span>
        Each agent has one job. All money math is done in Python — never by the LLM.
      </p>
    </div>
  `;

  // Categorization grid
  const catGrid = document.getElementById('ai-categorization-grid');
  const catCounts = state.aiCategorized.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});

  catGrid.innerHTML = Object.entries(catCounts).map(([cat, count]) => {
    const icon = cat === 'material' ? 'attach_money' : cat === 'labour' ? 'people' : cat === 'utility' ? 'lightning_bolt' : cat === 'overhead' ? 'receipt' : 'point_of_sale';
    const color = cat === 'material' ? 'text-clean' : cat === 'labour' ? 'text-primary' : cat === 'utility' ? 'text-warning' : cat === 'overhead' ? 'text-policy' : 'text-ai';
    return `
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="material-symbols-outlined text-[18px] ${color}" aria-hidden="true">${icon}</span>
          <span class="font-mono text-mono-sm text-on-surface-variant">${count}</span>
        </div>
        <p class="font-title text-title-sm text-on-surface">${cat.charAt(0).toUpperCase() + cat.slice(1)}</p>
        <p class="font-body text-body-xs text-on-surface-variant">Agent: Document Categorizer</p>
      </article>
    `;
  }).join('');

  // Batch details
  const bd = state.aiBatchDetails;
  document.getElementById('ai-batch-details').innerHTML = `
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <span class="font-label text-label-sm text-on-surface-variant">Batch ID</span>
      <p class="font-mono text-mono-sm text-on-surface">${state.productionBatchId}</p>
    </article>
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <span class="font-label text-label-sm text-on-surface-variant">Product</span>
      <p class="font-body text-body-sm text-on-surface">${bd.product || 'AI Extracted'}</p>
    </article>
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <span class="font-label text-label-sm text-on-surface-variant">Units Produced</span>
      <p class="font-mono text-mono-sm text-on-surface tabular-nums">${state.productionUnitsProduced}</p>
    </article>
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <span class="font-label text-label-sm text-on-surface-variant">Units Defective</span>
      <p class="font-mono text-mono-sm text-on-surface tabular-nums">${state.productionUnitsDefective}</p>
    </article>
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <span class="font-label text-label-sm text-on-surface-variant">Agent</span>
      <p class="font-body text-body-sm text-on-surface">Batch Extractor</p>
    </article>
  `;

  // P&L
  const pnl = state.aiPnL;
  document.getElementById('pnl-revenue').textContent = formatINR(pnl.revenue);
  document.getElementById('pnl-cost').textContent = formatINR(pnl.total_cost);
  document.getElementById('pnl-net').textContent = formatSignedINR(pnl.net_profit);
  document.getElementById('pnl-margin').textContent = `${pnl.margin_percent}%`;
  document.getElementById('pnl-net').className = `font-title text-title-sm ${pnl.is_loss ? 'text-error' : 'text-clean'} tabular-nums`;

  // Add agent label to P&L section header
  const pnlSection = document.getElementById('ai-pnl-section');
  if (pnlSection && !pnlSection.querySelector('.agent-label')) {
    const agentLabel = document.createElement('p');
    agentLabel.className = 'agent-label font-body text-body-xs text-on-surface-variant mb-2';
    agentLabel.innerHTML = '<span class="material-symbols-outlined text-[14px] text-clean" aria-hidden="true">calculate</span> Agent: P&L Calculator (all math in Python, never LLM)';
    pnlSection.insertBefore(agentLabel, pnlSection.querySelector('.grid') || pnlSection.firstChild);
  }

  // Anomalies
  const anomalyList = document.getElementById('ai-anomaly-list');
  if (state.aiAnomalies.length === 0) {
    anomalyList.innerHTML = '<li class="p-3 rounded-md bg-clean-container/40 border border-outline-variant font-body text-body-sm text-on-surface-variant">No anomalies detected.</li>';
  } else {
    anomalyList.innerHTML = state.aiAnomalies.map(a => `
      <li class="p-3 rounded-md border border-outline-variant bg-${a.severity === 'critical' ? 'error' : a.severity === 'high' ? 'warning' : 'surface'}-container/40">
        <div class="flex items-start justify-between gap-2 mb-1">
          <span class="font-mono text-mono-xs text-on-surface-variant">${a.category}</span>
          <span class="font-label text-label-xs ${a.severity === 'critical' ? 'text-error' : a.severity === 'high' ? 'text-warning' : 'text-on-surface-variant'} bg-${a.severity === 'critical' ? 'error' : a.severity === 'high' ? 'warning' : 'surface'}-container/40 px-2 py-0.5 rounded">${a.severity}</span>
          <span class="font-mono text-mono-xs text-on-surface-variant">Agent: Anomaly Detector</span>
        </div>
        <p class="font-body text-body-sm text-on-surface mb-1">${a.flag}</p>
        <p class="font-mono text-mono-xs text-on-surface-variant">${a.evidence}</p>
        <p class="font-body text-body-xs text-on-surface-variant mt-1">${a.action}</p>
      </li>
    `).join('');
  }

  // Reinvestment
  const reinvestList = document.getElementById('ai-reinvest-list');
  if (state.aiReinvestment.length === 0) {
    reinvestList.innerHTML = '<p class="font-body text-body-sm text-on-surface-variant">No reinvestment options proposed.</p>';
  } else {
    reinvestList.innerHTML = state.aiReinvestment.map(opt => `
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="font-title text-title-sm text-on-surface">${opt.option}</span>
          <span class="font-label text-label-xs text-policy bg-policy-container/40 text-on-policy-container px-2 py-0.5 rounded">Rank ${opt.theme_count}</span>
        </div>
        <p class="font-body text-body-sm text-on-surface-variant mb-1">${opt.expected_impact}</p>
        <p class="font-mono text-mono-xs text-on-surface-variant">Estimated cost: ${formatINR(opt.estimated_cost)}</p>
        <p class="font-body text-body-xs text-on-surface-variant mt-1">Agent: Reinvestment Proposer</p>
      </article>
    `).join('');
  }

  // Show sections
  document.getElementById('ai-results-section').hidden = false;
  document.getElementById('ai-pnl-section').hidden = false;
  document.getElementById('ai-anomaly-section').hidden = false;
  document.getElementById('ai-reinvest-section').hidden = false;
  document.getElementById('ai-approval-section').hidden = false;
}

async function submitProductionApproval(approve) {
  const btn = approve ? document.getElementById('ai-approve-btn') : document.getElementById('ai-reject-btn');
  const original = btn.innerHTML;
  btn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">refresh</span> Processing...';
  btn.disabled = true;

  try {
    const resp = await fetch(`${API_BASE}/api/production/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ batch_id: state.productionBatchId, approve_costs: approve }),
    });
    if (!resp.ok) throw new Error('Approval failed');
    const data = await resp.json();
    showToast(data.message);

    if (approve) {
      state.productionApproved = true;
      renderProductionReport();
      document.getElementById('prod-report-section').hidden = false;
      document.getElementById('ai-approval-section').hidden = true;
    } else {
      navigateTo('landing');
    }
  } catch {
    showToast('Approval failed', 'error', 'text-error');
  } finally {
    btn.innerHTML = original;
    btn.disabled = false;
  }
}

function renderProductionReport() {
  const pnl = state.aiPnL;
  const content = document.getElementById('prod-report-content');
  content.innerHTML = `
    <div class="bg-surface-card rounded-lg border border-outline-variant p-6 shadow-sm">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <article class="p-4 rounded-md bg-clean-container/40 border border-outline-variant">
          <span class="font-label text-label-sm text-on-surface-variant">Revenue</span>
          <p class="font-title text-title-sm text-clean tabular-nums">${formatINR(pnl.revenue)}</p>
        </article>
        <article class="p-4 rounded-md border border-outline-variant bg-warning-container/40">
          <span class="font-label text-label-sm text-on-surface-variant">Total Cost</span>
          <p class="font-title text-title-sm text-on-surface tabular-nums">${formatINR(pnl.total_cost)}</p>
        </article>
        <article class="p-4 rounded-md border border-outline-variant ${pnl.is_loss ? 'bg-error-container/40' : 'bg-clean-container/40'}">
          <span class="font-label text-label-sm text-on-surface-variant">Net ${pnl.is_loss ? 'Loss' : 'Profit'}</span>
          <p class="font-title text-title-sm ${pnl.is_loss ? 'text-error' : 'text-clean'} tabular-nums">${formatSignedINR(pnl.net_profit)}</p>
        </article>
        <article class="p-4 rounded-md border border-outline-variant bg-surface-container-low">
          <span class="font-label text-label-sm text-on-surface-variant">Margin</span>
          <p class="font-title text-title-sm text-on-surface tabular-nums">${pnl.margin_percent}%</p>
        </article>
      </div>

      <div class="overflow-x-auto mb-6">
        <table class="w-full text-left border-collapse">
          <thead class="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th class="px-4 py-3 font-label text-label-sm text-on-surface-variant">Item</th>
              <th class="px-4 py-3 text-right font-label text-label-sm text-on-surface-variant">Amount</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant">
            <tr>
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Material Cost</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${formatINR(pnl.material_cost)}</td>
            </tr>
            <tr>
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Labour Cost</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${formatINR(pnl.labour_cost)}</td>
            </tr>
            <tr>
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Utility Cost</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${formatINR(pnl.utility_cost)}</td>
            </tr>
            <tr>
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Overhead Cost</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${formatINR(pnl.overhead_cost)}</td>
            </tr>
            <tr class="bg-surface-container-low/40 font-medium">
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Total Cost</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${formatINR(pnl.total_cost)}</td>
            </tr>
            <tr>
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Good Units</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${pnl.good_units}</td>
            </tr>
            <tr>
              <td class="px-4 py-3 font-body text-body-sm text-on-surface">Cost per Good Unit</td>
              <td class="px-4 py-3 text-right font-mono text-mono-sm tabular-nums text-on-surface">${formatINR(pnl.cost_per_good_unit)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-6 flex justify-end">
        <button type="button" class="px-6 py-3 rounded bg-crimson text-on-crimson hover:bg-crimson-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer" onclick="navigateTo('landing')">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">home</span>
          Return to Home
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// VENDOR REPORT
// ============================================================================
function renderVendorReportView() {
  const content = document.getElementById('vendor-report-content');
  if (content) {
    content.innerHTML = `
      <div class="bg-surface-card rounded-lg border border-outline-variant p-6 shadow-sm">
        <h2 class="font-headline text-headline-sm text-on-surface mb-4">Vendor Report</h2>
        <p class="font-body text-body-sm text-on-surface-variant">Vendor report coming soon.</p>
      </div>
    `;
  }
}

// ============================================================================
// INIT
// ============================================================================

async function checkBackend() {
  const badge = document.getElementById('backend-status');
  const badgeText = document.getElementById('backend-status-text');
  const banner = document.getElementById('backend-status-banner');
  
  try {
    const resp = await fetch(`${API_BASE}/api/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    if (resp.ok) {
      const data = await resp.json();
      state.backendAvailable = true;
      badge.className = 'w-3 h-3 rounded-full bg-green-500';
      badgeText.textContent = 'Backend Connected';
      badgeText.className = 'text-green-600';
      banner.hidden = true;
      return true;
    } else {
      throw new Error('Backend returned ' + resp.status);
    }
  } catch (err) {
    state.backendAvailable = false;
    state.backendError = err.message;
    badge.className = 'w-3 h-3 rounded-full bg-red-500';
    badgeText.textContent = 'Backend Disconnected';
    badgeText.className = 'text-red-600';
    banner.hidden = false;
    return false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  checkBackend();

  // Navigation
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav');
      navigateTo(target);
    });
  });

  // Chat launcher
  const launcher = document.getElementById('chat-launcher');
  const panel = document.getElementById('chat-panel');
  if (launcher && panel) {
    launcher.addEventListener('click', () => {
      panel.hidden = !panel.hidden;
      launcher.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
    });
  }

  // Start on landing
  navigateTo('landing');
});

// ============================================================================
// Chat (simple stub - delegates to existing chat.js if loaded)
// ============================================================================
// chat.js handles its own wiring via DOMContentLoaded
