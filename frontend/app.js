// LedgerLens Animated Frontend — Merges Stitch Design System + LedgerLens_AI_Invoice_Audit_v1.lottie

const SEGMENTS = {
  upload: { start: 0, end: 80, loop: true, label: 'upload · frames 0–80' },
  audit: { start: 80, end: 160, loop: true, label: 'audit · frames 80–160' },
  approval: { start: 160, end: 250, loop: true, label: 'approval · frames 160–250' },
  report: { start: 250, end: 330, loop: false, label: 'report · frames 250–330' },
};

const WORKFLOW_ORDER = ['upload', 'audit', 'approval', 'report', 'pnl', 'production-upload', 'production-audit', 'production-approval', 'production-report'];

const DEMO_BATCH_21 = {
  batchId: 'LL-2026-084',
  filename: 'demo_invoices_dec2026.csv',
  invoices: [
    { invoice_id: 'INV-2041', vendor: 'Sharma Traders', date: '2026-12-10', qty: 1, unit_price: 15593.22, gst_rate: 0.18, claimed_total: 18400, expected_total: 18400, status: 'FLAGGED', category: 'duplicate', repeat_offender: true, reason_short: 'Paid on 6 Dec', proposed_action: 'Freeze payment', evidence: 'Matches ledger entry L-2291, paid 6 Dec, ₹18,400' },
    { invoice_id: 'INV-2048', vendor: 'Kaveri Cloud Services', date: '2026-12-11', qty: 1, unit_price: 10000, gst_rate: 0.18, claimed_total: 13800, expected_total: 11800, status: 'FLAGGED', category: 'math_error', repeat_offender: false, reason_short: '₹2,000 overcharge', proposed_action: 'Request correction', evidence: 'Expected total ₹11,800, stated ₹13,800 (sandbox output)' },
    { invoice_id: 'INV-2052', vendor: 'Narmada Office Supplies', date: '2026-12-11', qty: 1, unit_price: 10508.47, gst_rate: 0.18, claimed_total: 12400, expected_total: 12400, status: 'FLAGGED', category: 'policy', repeat_offender: false, reason_short: 'Over ₹10,000 limit', proposed_action: 'Manual sign-off', evidence: 'Amount ₹12,400 exceeds SME auto-release threshold (₹10,000) without PO#' },
    { invoice_id: 'INV-2039', vendor: 'BluePeak Telecom', date: '2026-12-09', qty: 1, unit_price: 3559.32, gst_rate: 0.18, claimed_total: 4200, expected_total: 4200, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'GST 18% verified (₹3,559 + ₹641), 0 ledger collisions, contract rate matched' },
    { invoice_id: 'INV-2040', vendor: 'Vayu Courier Express', date: '2026-12-09', qty: 1, unit_price: 2669.49, gst_rate: 0.18, claimed_total: 3150, expected_total: 3150, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'GST 18% verified, no duplicate in ledger, within monthly freight cap' },
    { invoice_id: 'INV-2042', vendor: 'Deccan Paper Mill', date: '2026-12-10', qty: 10, unit_price: 250, gst_rate: 0.18, claimed_total: 2950, expected_total: 2950, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: '10 × ₹250 + 18% GST = ₹2,950 verified in Python sandbox' },
    { invoice_id: 'INV-2043', vendor: 'Surya Stationery', date: '2026-12-10', qty: 20, unit_price: 100, gst_rate: 0.18, claimed_total: 2360, expected_total: 2360, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Math & GST verified, 0 duplicates in bank_ledger' },
    { invoice_id: 'INV-2044', vendor: 'Indus Facility Care', date: '2026-12-10', qty: 1, unit_price: 3000, gst_rate: 0.18, claimed_total: 3540, expected_total: 3540, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Contract cleaning retainer matched, 0 prior flags' },
    { invoice_id: 'INV-2045', vendor: 'Lotus Print Studio', date: '2026-12-10', qty: 50, unit_price: 40, gst_rate: 0.18, claimed_total: 2360, expected_total: 2360, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Math & GST verified, clean vendor record' },
    { invoice_id: 'INV-2046', vendor: 'Metro Pantry Foods', date: '2026-12-11', qty: 1, unit_price: 1610.17, gst_rate: 0.18, claimed_total: 1900, expected_total: 1900, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'GST verified, within monthly pantry budget' },
    { invoice_id: 'INV-2047', vendor: 'Aravalli Hardware', date: '2026-12-11', qty: 4, unit_price: 550, gst_rate: 0.18, claimed_total: 2596, expected_total: 2596, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: '4 × ₹550 + 18% GST = ₹2,596 verified' },
    { invoice_id: 'INV-2049', vendor: 'Kaveri Cloud Services', date: '2026-12-11', qty: 1, unit_price: 2000, gst_rate: 0.18, claimed_total: 2360, expected_total: 2360, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Standard backup tier verified, separate from INV-2048' },
    { invoice_id: 'INV-2050', vendor: 'Zenith Broadband', date: '2026-12-11', qty: 1, unit_price: 1694.92, gst_rate: 0.18, claimed_total: 2000, expected_total: 2000, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Monthly fiber plan verified' },
    { invoice_id: 'INV-2051', vendor: 'Ganga Packaging', date: '2026-12-11', qty: 100, unit_price: 18, gst_rate: 0.18, claimed_total: 2124, expected_total: 2124, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: '100 × ₹18 + 18% GST = ₹2,124 verified' },
    { invoice_id: 'INV-2053', vendor: 'Vayu Courier Express', date: '2026-12-12', qty: 1, unit_price: 1500, gst_rate: 0.18, claimed_total: 1770, expected_total: 1770, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Express airbill verified, no duplicate' },
    { invoice_id: 'INV-2054', vendor: 'BluePeak Telecom', date: '2026-12-12', qty: 1, unit_price: 1500, gst_rate: 0.18, claimed_total: 1770, expected_total: 1770, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Branch PRI line verified' },
    { invoice_id: 'INV-2055', vendor: 'Apex Cables', date: '2026-12-12', qty: 10, unit_price: 200, gst_rate: 0.18, claimed_total: 2360, expected_total: 2360, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: '10 × ₹200 + 18% GST = ₹2,360 verified' },
    { invoice_id: 'INV-2056', vendor: 'Narmada Office Supplies', date: '2026-12-12', qty: 5, unit_price: 300, gst_rate: 0.18, claimed_total: 1770, expected_total: 1770, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Under policy cap, GST verified' },
    { invoice_id: 'INV-2057', vendor: 'Surya Stationery', date: '2026-12-12', qty: 12, unit_price: 120, gst_rate: 0.18, claimed_total: 1699, expected_total: 1699.2, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Rounded within ₹1 tolerance, 0 ledger collisions' },
    { invoice_id: 'INV-2058', vendor: 'Indus Facility Care', date: '2026-12-12', qty: 1, unit_price: 1400, gst_rate: 0.18, claimed_total: 1652, expected_total: 1652, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Sanitation consumables verified' },
    { invoice_id: 'INV-2059', vendor: 'Metro Pantry Foods', date: '2026-12-12', qty: 1, unit_price: 1219.49, gst_rate: 0.18, claimed_total: 1439, expected_total: 1439, status: 'READY_FOR_APPROVAL', category: 'clean', repeat_offender: false, reason_short: 'All checks passed', proposed_action: 'Release payment', evidence: 'Coffee & supplies verified' },
  ],
};

const WORKSPACE_CSV_FALLBACK = [
  { invoice_id: 'INV-101', vendor_name: 'PrintHub', date: '2026-12-10', qty: 100, unit_price: 200, gst_rate: 0.18, claimed_total: 23600 },
  { invoice_id: 'INV-102', vendor_name: 'CloudHost', date: '2026-12-08', qty: 1, unit_price: 4000, gst_rate: 0.18, claimed_total: 4720 },
  { invoice_id: 'INV-103', vendor_name: 'FastLogistics', date: '2026-12-11', qty: 10, unit_price: 500, gst_rate: 0.18, claimed_total: 7500 },
  { invoice_id: 'INV-104', vendor_name: 'PaperWorks', date: '2026-12-11', qty: 50, unit_price: 100, gst_rate: 0.18, claimed_total: 5900 },
  { invoice_id: 'INV-105', vendor_name: 'AlphaTech', date: '2026-12-12', qty: 1, unit_price: 15000, gst_rate: 0.18, claimed_total: 17700 },
];

const INITIAL_VENDOR_MEMORY = [
  { vendor_name: 'Sharma Traders', past_flags: 2, last_issue: 'Duplicate invoice INV-2041 (₹18,400) · 12 Dec 2026' },
  { vendor_name: 'Kaveri Cloud Services', past_flags: 1, last_issue: 'GST math overcharge (+₹2,000) · 12 Dec 2026' },
  { vendor_name: 'FastLogistics', past_flags: 2, last_issue: 'Repeated GST overcharge in Nov 2026' },
  { vendor_name: 'BluePeak Telecom', past_flags: 0, last_issue: 'No issues recorded' },
];

const LEDGER_SETTLED_FALLBACK = {
  'INV-100': '2026-11-28',
  'INV-102': '2026-12-08',
};

const state = {
  currentView: 'upload',
  backendAvailable: false,
  stagedMode: null, // 'demo' | 'workspace' | 'custom'
  stagedFilename: '',
  stagedCsvText: '',
  batchId: 'LL-2026-084',
  invoices: [],
  auditDurationSeconds: 0,
  cfoBrief: '',
  briefSource: '',
  ledgerRows: [],
  filter: 'all',
  expandedRows: new Set(['INV-2041', 'INV-2048']),
  proposedActions: {
    release: true,
    freeze: true,
    correct: true,
    flag: true,
  },
  vendors: structuredClone(INITIAL_VENDOR_MEMORY),
  auditTrail: [],
  auditTimerHandle: null,
  auditTimeouts: [],
  pnlData: null,
  pnlFlags: [],
  pnlFeedback: null,
  pnlInvestment: null,
  productionState: {
    batchId: '',
    product: '',
    unitsProduced: 0,
    unitsDefective: 0,
    batchDate: '',
    materialLots: [],
    labourEntries: [],
    utilityBills: [],
    overheads: [],
    sales: [],
    feedback: [],
  },
  productionFlags: [],
  productionApproval: null,
  productionReport: null,
};

// Format INR cleanly
function formatINR(num) {
  return '₹' + Math.round(Number(num) || 0).toLocaleString('en-IN');
}

// Toast helper
let toastTimer = null;
function showToast(msg, icon = 'check_circle', iconClass = 'text-clean') {
  const container = document.getElementById('toast-container');
  const msgEl = document.getElementById('toast-message');
  const iconEl = document.getElementById('toast-icon');
  msgEl.textContent = msg;
  iconEl.textContent = icon;
  iconEl.className = `material-symbols-outlined text-[20px] ${iconClass}`;
  container.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    container.hidden = true;
  }, 4500);
}

// ============================================================================
// LOTTIE ENGINE (dotLottie v2 State Machine + lottie-web Fallback)
// ============================================================================
const lottieController = {
  mode: 'none', // 'dotlottie' | 'lottie-web'
  instance: null,
  currentSegment: 'upload',
  widgetNode: null,

  initWidget() {
    const tpl = document.getElementById('lottie-widget-template');
    const frag = tpl.content.cloneNode(true);
    this.widgetNode = frag.getElementById('lottie-companion-card');
    this.mountTo('upload');

    this.widgetNode.querySelectorAll('.lottie-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const seg = btn.getAttribute('data-lottie-seg');
        this.playSegment(seg);
        if (WORKFLOW_ORDER.includes(seg)) {
          if (seg === 'audit' && state.invoices.length === 0) {
            loadDemoBatch(false);
          }
          if ((seg === 'approval' || seg === 'report') && state.invoices.length === 0) {
            loadDemoBatch(false);
          }
          navigateTo(seg, { skipLottie: true });
        }
      });
    });

    this.widgetNode.querySelector('#lottie-replay-btn').addEventListener('click', () => {
      this.playSegment(this.currentSegment, true);
    });

    this.widgetNode.querySelector('#lottie-expand-btn').addEventListener('click', openSpotlight);

    this.loadEngine();
  },

  mountTo(targetName) {
    if (!this.widgetNode) return;
    const dockId = targetName === 'spotlight' ? 'spotlight-stage-host' : `lottie-dock-${targetName}`;
    const dock = document.getElementById(dockId);
    if (dock && !dock.contains(this.widgetNode)) {
      dock.appendChild(this.widgetNode);
      if (this.mode === 'dotlottie' && this.instance && typeof this.instance.resize === 'function') {
        requestAnimationFrame(() => this.instance.resize());
      }
    }
  },

  async loadEngine() {
    const canvas = this.widgetNode.querySelector('#lottie-canvas');
    const loading = this.widgetNode.querySelector('#lottie-loading-overlay');
    const engineLabel = this.widgetNode.querySelector('#lottie-engine-label');

    // Attempt 1: @lottiefiles/dotlottie-web (native .lottie + state machine)
    const cdnUrls = [
      'https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web/+esm',
      'https://esm.sh/@lottiefiles/dotlottie-web',
    ];

    for (const url of cdnUrls) {
      try {
        const mod = await import(url);
        const DotLottie = mod.DotLottie;
        if (!DotLottie) continue;

        const dl = new DotLottie({
          canvas,
          src: './assets/LedgerLens_AI_Invoice_Audit_v1.lottie',
          autoplay: true,
          loop: false,
        });

        dl.addEventListener('load', () => {
          this.mode = 'dotlottie';
          this.instance = dl;
          loading.hidden = true;
          engineLabel.textContent = 'Interactive Flow · Synced';

          // Try starting native state machine for interactive hotspots
          if (typeof dl.stateMachineLoad === 'function') {
            try {
              dl.stateMachineLoad('ledgerlens_flow');
              dl.stateMachineStart();
              dl.addEventListener('stateMachineTransition', (ev) => {
                this.onStateMachineTransition(ev);
              });
            } catch {
              this.playSegment(this.currentSegment, true);
            }
          } else {
            this.playSegment(this.currentSegment, true);
          }
        });

        dl.addEventListener('loadError', () => {
          this.loadFallbackLottieWeb();
        });
        return;
      } catch {
        // Try next CDN or fallback
      }
    }

    await this.loadFallbackLottieWeb();
  },

  async loadFallbackLottieWeb() {
    if (this.mode === 'dotlottie' || this.mode === 'lottie-web') return;
    const canvas = this.widgetNode.querySelector('#lottie-canvas');
    const fallbackEl = this.widgetNode.querySelector('#lottie-svg-fallback');
    const loading = this.widgetNode.querySelector('#lottie-loading-overlay');
    const engineLabel = this.widgetNode.querySelector('#lottie-engine-label');

    try {
      await new Promise((resolve, reject) => {
        if (window.lottie) return resolve();
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/lottie-web@5.12.2/build/player/lottie.min.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });

      const animData = await fetch('./assets/animation.json').then((r) => r.json());
      canvas.hidden = true;
      fallbackEl.hidden = false;

      const anim = window.lottie.loadAnimation({
        container: fallbackEl,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: animData,
      });

      this.mode = 'lottie-web';
      this.instance = anim;
      loading.hidden = true;
      engineLabel.textContent = 'Vector Flow · Synced';
      this.playSegment(this.currentSegment, true);
    } catch {
      loading.innerHTML = `
        <span class="material-symbols-outlined text-[28px] text-primary">animation</span>
        <span class="font-label text-label-md text-on-surface text-center px-4">
          Animation CDN unavailable offline — UI motion remains active.
        </span>
      `;
    }
  },

  onStateMachineTransition(ev) {
    const nextState = ev?.toState;
    if (!nextState) return;
    if (nextState === 'approval' && state.currentView === 'audit') {
      const autoAdv = document.getElementById('auto-advance-toggle')?.checked;
      if (autoAdv) {
        this.updateSegmentButtons(nextState);
        completeAuditImmediately({ skipLottie: true });
      } else {
        // Keep the user on the Audit page until they explicitly click Inspect approval queue
        this.playSegment('audit', true);
      }
      return;
    }
    this.updateSegmentButtons(nextState);
    if (nextState === 'audit' && state.currentView === 'upload') {
      if (!state.stagedMode) loadDemoBatch(false);
      startAuditFlow({ skipLottie: true });
    } else if (nextState === 'report' && state.currentView === 'approval') {
      executeConfirmedActions({ skipLottie: true });
    } else if (nextState === 'upload' && (state.currentView === 'approval' || state.currentView === 'report')) {
      navigateTo('upload', { skipLottie: true });
    }
  },

  playSegment(segName, force = false) {
    const seg = SEGMENTS[segName];
    if (!seg) return;
    if (!force && this.currentSegment === segName && this.mode !== 'none') return;
    this.currentSegment = segName;
    this.updateSegmentButtons(segName);

    if (this.mode === 'dotlottie' && this.instance) {
      try {
        if (typeof this.instance.setLoop === 'function') {
          this.instance.setLoop(seg.loop);
        }
        if (typeof this.instance.setSegment === 'function') {
          this.instance.setSegment(seg.start, seg.end);
          this.instance.play();
        } else if (typeof this.instance.setFrame === 'function') {
          this.instance.setFrame(seg.start);
          this.instance.play();
        }
      } catch {
        // Ignore transient player error
      }
    } else if (this.mode === 'lottie-web' && this.instance) {
      this.instance.loop = seg.loop;
      this.instance.playSegments([seg.start, seg.end], true);
    }
  },

  updateSegmentButtons(activeSeg) {
    if (!this.widgetNode) return;
    const badge = this.widgetNode.querySelector('#lottie-stage-badge');
    if (badge) badge.textContent = activeSeg;

    this.widgetNode.querySelectorAll('.lottie-seg-btn').forEach((btn) => {
      const seg = btn.getAttribute('data-lottie-seg');
      if (seg === activeSeg) {
        btn.className = 'lottie-seg-btn px-2 py-1 rounded text-label-sm font-label bg-primary text-on-primary cursor-pointer';
      } else {
        btn.className = 'lottie-seg-btn px-2 py-1 rounded text-label-sm font-label bg-surface-container-low text-on-surface-variant hover:bg-surface-container cursor-pointer';
      }
    });
  },
};

function openSpotlight() {
  const dlg = document.getElementById('lottie-spotlight-dialog');
  lottieController.mountTo('spotlight');
  dlg.showModal();
}

function closeSpotlight() {
  const dlg = document.getElementById('lottie-spotlight-dialog');
  if (dlg.open) dlg.close();
  const dockTarget = WORKFLOW_ORDER.includes(state.currentView) ? state.currentView : 'upload';
  lottieController.mountTo(dockTarget);
}

// ============================================================================
// NAVIGATION & STEPPER SYNC
// ============================================================================
function navigateTo(viewName, opts = {}) {
  state.currentView = viewName;

  document.querySelectorAll('main > section[data-view]').forEach((sec) => {
    const isTarget = sec.getAttribute('data-view') === viewName;
    sec.hidden = !isTarget;
    if (isTarget) {
      sec.classList.remove('view-enter');
      void sec.offsetWidth;
      sec.classList.add('view-enter');
    }
  });

  // Update top workflow stepper
  const activeIdx = WORKFLOW_ORDER.indexOf(viewName);
  document.querySelectorAll('#workflow-stepper .stepper-pill').forEach((pill) => {
    const pillView = pill.getAttribute('data-nav');
    const pillIdx = WORKFLOW_ORDER.indexOf(pillView);
    const iconEl = pill.querySelector('.stepper-icon');

    if (pillView === viewName) {
      pill.className = 'stepper-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-on-primary transition-all duration-state-change cursor-pointer';
      iconEl.textContent = { upload: 'upload_file', audit: 'manage_search', approval: 'pending_actions', report: 'summarize', pnl: 'show_chart', 'production-upload': 'add_circle', 'production-audit': 'manage_search', 'production-approval': 'pending_actions', 'production-report': 'assessment' }[pillView];
    } else if (activeIdx > pillIdx && activeIdx !== -1) {
      pill.className = 'stepper-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-clean-container text-on-clean-container transition-all duration-state-change cursor-pointer';
      iconEl.textContent = 'check_circle';
    } else {
      pill.className = 'stepper-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all duration-state-change cursor-pointer';
      iconEl.textContent = { upload: 'upload_file', audit: 'manage_search', approval: 'pending_actions', report: 'summarize', pnl: 'show_chart', 'production-upload': 'add_circle', 'production-audit': 'manage_search', 'production-approval': 'pending_actions', 'production-report': 'assessment' }[pillView];
    }
  });

  // Highlight Vendor Memory nav button
  const vmBtn = document.getElementById('nav-vendor-memory');
  if (viewName === 'vendor-memory') {
    vmBtn.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-on-primary transition-colors duration-state-change cursor-pointer';
  } else {
    vmBtn.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors duration-state-change cursor-pointer';
  }

  // Mount and sync Lottie companion
  if (WORKFLOW_ORDER.includes(viewName)) {
    lottieController.mountTo(viewName);
    if (!opts.skipLottie) {
      lottieController.playSegment(viewName, true);
    }
  }

  // Render view-specific state
  if (viewName === 'approval') renderApprovalQueue();
  if (viewName === 'report') renderCfoReport();
  if (viewName === 'vendor-memory') renderVendorMemory();
  if (viewName === 'pnl') renderPnLView();
  if (viewName === 'production-upload') {
    lottieController.mountTo('production-upload');
    lottieController.playSegment('audit', true);
    initProductionUploadForm();
    wireProductionAddButtons();
  }
  if (viewName === 'production-audit') {
    lottieController.mountTo('production-audit');
    lottieController.playSegment('audit', true);
    renderProductionAuditView();
  }
  if (viewName === 'production-approval') {
    lottieController.mountTo('production-approval');
    lottieController.playSegment('approval', true);
    renderProductionApprovalView(state.productionState.batchId);
  }
  if (viewName === 'production-report') {
    lottieController.mountTo('production-report');
    lottieController.playSegment('report', true);
    renderProductionReportView();
  }
    renderProductionReportView();
  }

  // Let the read-only chat helper refresh its proposal list.
  window.dispatchEvent(new CustomEvent('ledgerlens:view-change', { detail: { view: viewName } }));
}

// ============================================================================
// CSV PARSING & LOCAL FALLBACK AUDIT ENGINE (mirrors audit_tools.py)
// ============================================================================
function parseCsvText(csvText) {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = cols[i] ?? '';
    });
    return {
      invoice_id: obj.invoice_id || 'INV-UNK',
      vendor_name: obj.vendor_name || obj.vendor || 'Unknown Vendor',
      date: obj.date || '2026-12-12',
      qty: Number(obj.qty || 1),
      unit_price: Number(obj.unit_price || 0),
      gst_rate: Number(obj.gst_rate || 0.18),
      claimed_total: Number(obj.claimed_total || 0),
    };
  });
}

function auditLocally(rows) {
  return rows.map((row) => {
    const expected = Math.round(row.qty * row.unit_price * (1 + row.gst_rate) * 100) / 100;
    const mathOk = Math.abs(row.claimed_total - expected) < 0.01;
    const paidDate = LEDGER_SETTLED_FALLBACK[row.invoice_id];
    const mem = state.vendors.find((v) => v.vendor_name === row.vendor_name && v.past_flags > 0);

    const reasons = [];
    let category = 'clean';
    let proposed_action = 'Release payment';

    if (paidDate) {
      reasons.push(`Duplicate (already paid on ${paidDate})`);
      category = 'duplicate';
      proposed_action = 'Freeze payment';
    }
    if (!mathOk) {
      const diff = Math.round(row.claimed_total - expected);
      reasons.push(`Math error (expected ${formatINR(expected)}, billed ${formatINR(row.claimed_total)})`);
      if (category === 'clean') {
        category = 'math_error';
        proposed_action = diff > 0 ? 'Request correction' : 'Verify invoice math';
      }
    }
    if (row.claimed_total > 10000) {
      reasons.push('Over ₹10,000 policy limit');
      if (category === 'clean') {
        category = 'policy';
        proposed_action = 'Manual sign-off';
      }
    }
    if (mem) {
      reasons.push(`Repeat offender (${mem.past_flags} past flags: ${mem.last_issue})`);
    }

    const status = reasons.length > 0 ? 'FLAGGED' : 'READY_FOR_APPROVAL';
    return {
      invoice_id: row.invoice_id,
      vendor: row.vendor_name,
      date: row.date,
      claimed_total: row.claimed_total,
      expected_total: expected,
      status,
      category,
      repeat_offender: Boolean(mem),
      reason_short: reasons.length ? reasons[0] : 'All checks passed',
      proposed_action,
      evidence: reasons.length
        ? reasons.join(' · ')
        : `GST ${Math.round(row.gst_rate * 100)}% verified (${row.qty} × ${formatINR(row.unit_price)}), 0 ledger collisions`,
    };
  });
}

// ============================================================================
// UPLOAD ACTIONS
// ============================================================================
function stageBatchPreview(filename, count, totalAmount, vendorCount) {
  document.getElementById('staged-filename').textContent = filename;
  document.getElementById('staged-summary').textContent = `${count} invoices · Total ${formatINR(totalAmount)} · ${vendorCount} unique vendors`;
  document.getElementById('staged-preview').hidden = false;
  document.getElementById('upload-error').hidden = true;
}

async function loadDemoBatch(notify = true) {
  state.stagedMode = 'demo';
  state.batchId = DEMO_BATCH_21.batchId;
  state.stagedFilename = DEMO_BATCH_21.filename;
  state.invoices = structuredClone(DEMO_BATCH_21.invoices);
  state.expandedRows = new Set(['INV-2041', 'INV-2048']);
  state.cfoBrief = '';
  state.briefSource = '';

  const total = state.invoices.reduce((s, r) => s + r.claimed_total, 0);
  const vendors = new Set(state.invoices.map((r) => r.vendor)).size;
  document.getElementById('batch-id-pill').innerHTML = `<span class="material-symbols-outlined text-[14px] text-on-surface-variant" aria-hidden="true">tag</span>Batch #${state.batchId}`;
  stageBatchPreview(state.stagedFilename, state.invoices.length, total, vendors);
  if (notify) {
    showToast(`Demo batch #${state.batchId} loaded (${state.invoices.length} invoices, ${formatINR(total)})`);
  }

  if (state.backendAvailable) {
    try {
      const resp = await fetch('/api/cfo-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          results: state.invoices.map((r) => ({
            invoice_id: r.invoice_id,
            vendor: r.vendor,
            claimed_total: r.claimed_total,
            expected_total: r.expected_total,
            status: r.status,
            reasons: r.evidence,
          })),
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        state.cfoBrief = data.brief || '';
        state.briefSource = data.brief_source || 'python-rule-engine';
      }
    } catch {
      // Non-fatal
    }
  }
}

async function loadWorkspaceCsv(notify = true) {
  state.stagedMode = 'workspace';
  state.batchId = 'LL-2026-WS1';
  state.stagedFilename = 'data/invoices.csv';
  state.cfoBrief = '';
  state.briefSource = '';

  let rows = WORKSPACE_CSV_FALLBACK;
  if (state.backendAvailable) {
    try {
      const resp = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'workspace' }),
      });
      if (resp.ok) {
        const data = await resp.json();
        state.invoices = normalizeBackendResults(data.results);
        state.cfoBrief = data.brief || '';
        state.briefSource = data.brief_source || 'python-rule-engine';
      } else {
        state.invoices = auditLocally(rows);
      }
    } catch {
      state.invoices = auditLocally(rows);
    }
  } else {
    state.invoices = auditLocally(rows);
  }

  state.expandedRows = new Set(state.invoices.filter((r) => r.status === 'FLAGGED').slice(0, 2).map((r) => r.invoice_id));
  const total = state.invoices.reduce((s, r) => s + r.claimed_total, 0);
  const vendors = new Set(state.invoices.map((r) => r.vendor)).size;
  document.getElementById('batch-id-pill').innerHTML = `<span class="material-symbols-outlined text-[14px] text-on-surface-variant" aria-hidden="true">tag</span>Batch #${state.batchId}`;
  stageBatchPreview(state.stagedFilename, state.invoices.length, total, vendors);
  if (notify) {
    showToast(`Audited workspace invoices.csv in Python (${state.invoices.length} invoices, ${formatINR(total)})`);
  }
}

async function handleCustomFile(file) {
  const text = await file.text();
  const rows = parseCsvText(text);
  if (rows.length === 0) {
    showToast('Could not parse rows from CSV file', 'error', 'text-error');
    return;
  }
  state.stagedMode = 'custom';
  state.batchId = 'LL-2026-CSV';
  state.stagedFilename = file.name;
  state.stagedCsvText = text;
  state.cfoBrief = '';
  state.briefSource = '';

  if (state.backendAvailable) {
    try {
      const resp = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'csv', csv_text: text, filename: file.name }),
      });
      if (resp.ok) {
        const data = await resp.json();
        state.invoices = normalizeBackendResults(data.results);
        state.cfoBrief = data.brief || '';
        state.briefSource = data.brief_source || 'python-rule-engine';
      } else {
        state.invoices = auditLocally(rows);
      }
    } catch {
      state.invoices = auditLocally(rows);
    }
  } else {
    state.invoices = auditLocally(rows);
  }

  state.expandedRows = new Set(state.invoices.filter((r) => r.status === 'FLAGGED').slice(0, 2).map((r) => r.invoice_id));
  const total = state.invoices.reduce((s, r) => s + r.claimed_total, 0);
  const vendors = new Set(state.invoices.map((r) => r.vendor)).size;
  document.getElementById('batch-id-pill').innerHTML = `<span class="material-symbols-outlined text-[14px] text-on-surface-variant" aria-hidden="true">tag</span>Batch #${state.batchId}`;
  stageBatchPreview(file.name, state.invoices.length, total, vendors);
  showToast(`Staged ${file.name} (${state.invoices.length} invoices, ${formatINR(total)})`);
}

function normalizeBackendResults(results) {
  return results.map((r) => {
    const reasons = r.reasons || '';
    let category = 'clean';
    let proposed_action = 'Release payment';
    if (reasons.includes('Duplicate')) {
      category = 'duplicate';
      proposed_action = 'Freeze payment';
    } else if (reasons.includes('Math error')) {
      category = 'math_error';
      proposed_action = 'Request correction';
    } else if (reasons.includes('policy limit')) {
      category = 'policy';
      proposed_action = 'Manual sign-off';
    }
    return {
      invoice_id: r.invoice_id,
      vendor: r.vendor,
      claimed_total: Number(r.claimed_total),
      expected_total: Number(r.expected_total),
      status: r.status,
      category,
      repeat_offender: reasons.includes('Repeat offender'),
      reason_short: r.status === 'FLAGGED' ? reasons.split(';')[0] : 'All checks passed',
      proposed_action,
      evidence: reasons || 'All checks passed',
    };
  });
}

// ============================================================================
// LIVE AUDIT STAGE (Synced to Lottie 80–160)
// ============================================================================
function clearAuditTimers() {
  clearInterval(state.auditTimerHandle);
  state.auditTimeouts.forEach((t) => clearTimeout(t));
  state.auditTimeouts = [];
}

function renderPipelineSteps(activeStepIdx, completedCount) {
  const total = state.invoices.length;
  const flaggedCount = state.invoices.filter((i) => i.status === 'FLAGGED').length;
  const stages = [
    { name: 'Extractor', detail: `Parsed ${total}/${total} invoices & GSTINs` },
    { name: 'Math & GST Auditor', detail: `Python sandbox verified ${total} line totals` },
    { name: 'Ledger Investigator', detail: `Bank ledger checked · ${flaggedCount} issue(s) isolated` },
    { name: 'Memory check', detail: 'Cross-referenced persistent vendor risk table' },
  ];

  document.getElementById('pipeline-status-count').textContent = `${completedCount} of 4 stages done`;
  const list = document.getElementById('pipeline-steps-list');
  list.innerHTML = stages.map((st, idx) => {
    const isDone = idx < completedCount;
    const isRunning = idx === activeStepIdx && completedCount < 4;

    if (isDone) {
      return `
        <li class="flex items-start gap-3.5 p-3.5 rounded-md bg-surface-container-low border border-outline-variant transition-all duration-200">
          <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-clean-container text-on-clean-container shrink-0">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
          </span>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <p class="font-title text-title-md text-on-surface">${st.name}</p>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-clean-container text-on-clean-container font-label text-label-md">Done</span>
            </div>
            <p class="font-body text-body-sm text-on-surface-variant mt-0.5">${st.detail}</p>
          </div>
        </li>`;
    }
    if (isRunning) {
      return `
        <li class="flex items-start gap-3.5 p-3.5 rounded-md bg-primary-container/60 border border-primary transition-all duration-200">
          <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary shrink-0">
            <span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">progress_activity</span>
          </span>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <p class="font-title text-title-md text-on-surface">${st.name}</p>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-md">Running</span>
            </div>
            <p class="font-mono text-mono-sm text-on-surface mt-1">${st.detail}</p>
          </div>
        </li>`;
    }
    return `
      <li class="flex items-start gap-3.5 p-3.5 rounded-md bg-surface-container-low/50 border border-outline-variant opacity-75">
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container text-on-surface-variant shrink-0">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">schedule</span>
        </span>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <p class="font-title text-title-md text-on-surface">${st.name}</p>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-md">Waiting</span>
          </div>
          <p class="font-body text-body-sm text-on-surface-variant mt-0.5">Queued in pipeline</p>
        </div>
      </li>`;
  }).join('');
}

function buildAuditLogEntries() {
  const totalAmt = state.invoices.reduce((s, r) => s + r.claimed_total, 0);
  const flagged = state.invoices.filter((r) => r.status === 'FLAGGED');
  const dup = flagged.find((r) => r.category === 'duplicate');
  const math = flagged.find((r) => r.category === 'math_error');
  const policy = flagged.find((r) => r.category === 'policy');

  const entries = [
    {
      time: '11:13:02',
      icon: 'check_circle',
      color: 'text-clean',
      bg: 'bg-surface-container-low',
      html: `Extractor parsed ${state.invoices.length} rows from <span class="font-mono text-mono-sm">${state.stagedFilename}</span> (${formatINR(totalAmt)} total).`,
    },
  ];
  if (dup) {
    entries.push({
      time: '11:13:15',
      icon: 'content_copy',
      color: 'text-error',
      bg: 'bg-surface-container-low',
      html: `Ledger Investigator flagged <span class="font-mono text-mono-sm">${dup.invoice_id}</span> (${formatINR(dup.claimed_total)}): ${dup.reason_short}.`,
    });
  }
  entries.push({
    time: '11:13:28',
    icon: 'warning',
    color: 'text-on-warning-container',
    bg: 'bg-warning-container border border-warning/30 text-on-warning-container',
    html: `Bank ledger sync verified ${state.invoices.length} entries; holding flagged payouts until human approval.`,
  });
  if (math) {
    entries.push({
      time: '11:13:39',
      icon: 'calculate',
      color: 'text-warning',
      bg: 'bg-surface-container-low',
      html: `Python sandbox detected GST mismatch on <span class="font-mono text-mono-sm">${math.invoice_id}</span>: expected ${formatINR(math.expected_total)}, stated ${formatINR(math.claimed_total)}.`,
    });
  }
  if (policy) {
    entries.push({
      time: '11:13:44',
      icon: 'policy',
      color: 'text-primary',
      bg: 'bg-surface-container-low',
      html: `Policy threshold check (> ₹10,000) flagged <span class="font-mono text-mono-sm">${policy.invoice_id}</span> (${policy.vendor}) for manual sign-off.`,
    });
  }
  entries.push({
    time: '11:13:50',
    icon: 'verified_user',
    color: 'text-clean',
    bg: 'bg-clean-container/60 border border-clean/20',
    html: `Audit paused at Human Tool Approval Gate — ${state.invoices.length - flagged.length} clean, ${flagged.length} flagged.`,
  });
  return entries;
}

function startAuditFlow(opts = {}) {
  clearAuditTimers();
  navigateTo('audit', opts);

  const totalAmt = state.invoices.reduce((s, r) => s + r.claimed_total, 0);
  document.getElementById('audit-heading').textContent = `Auditing Batch #${state.batchId}`;
  document.getElementById('audit-stream-id').textContent = `Stream: #${state.batchId}`;

  const logList = document.getElementById('live-activity-log');
  logList.innerHTML = '';
  document.getElementById('audit-skeleton').hidden = false;
  const handoffHint = document.getElementById('audit-handoff-hint');
  if (handoffHint) {
    handoffHint.textContent = 'Running audit checks...';
    handoffHint.className = 'font-body text-body-sm text-on-surface-variant';
  }

  const progressBar = document.getElementById('audit-progress-bar');
  progressBar.className = 'h-full progress-shimmer rounded-full transition-all duration-300';

  const setProgress = (pct) => {
    document.getElementById('audit-progress-pct').textContent = `${pct}%`;
    progressBar.style.width = `${pct}%`;
    document.querySelector('[role="progressbar"]').setAttribute('aria-valuenow', String(pct));
  };

  setProgress(12);
  renderPipelineSteps(0, 0);

  let elapsed = 0;
  const updateElapsed = () => {
    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const secs = String(elapsed % 60).padStart(2, '0');
    document.getElementById('audit-subheading').textContent = `${state.invoices.length} invoices totaling ${formatINR(totalAmt)} · Elapsed ${mins}:${secs}`;
  };
  updateElapsed();
  state.auditTimerHandle = setInterval(() => {
    elapsed += 1;
    updateElapsed();
  }, 1000);

  const entries = buildAuditLogEntries();
  const schedule = [
    { ms: 250, pct: 28, active: 1, done: 1, logIdx: 0 },
    { ms: 850, pct: 52, active: 1, done: 1, logIdx: 1 },
    { ms: 1450, pct: 70, active: 2, done: 2, logIdx: 2 },
    { ms: 2050, pct: 86, active: 3, done: 3, logIdx: 3 },
    { ms: 2650, pct: 100, active: 4, done: 4, logIdx: 4 },
  ];

  schedule.forEach((step) => {
    const t = setTimeout(() => {
      setProgress(step.pct);
      renderPipelineSteps(step.active, step.done);
      if (entries[step.logIdx]) {
        appendLogEntry(logList, entries[step.logIdx]);
      }
      if (step.pct === 100) {
        clearInterval(state.auditTimerHandle);
        if (entries[5]) {
          appendLogEntry(logList, entries[5]);
        }
        document.getElementById('audit-skeleton').hidden = true;
        progressBar.className = 'h-full bg-clean rounded-full transition-all duration-300';
        document.getElementById('audit-heading').textContent = `Audit complete — Batch #${state.batchId}`;
        if (handoffHint) {
          handoffHint.textContent = 'Audit complete · ready to review';
          handoffHint.className = 'font-label text-label-md text-clean';
        }
        state.auditDurationSeconds = Math.max(elapsed, 3);
        if (document.getElementById('auto-advance-toggle').checked) {
          const navT = setTimeout(() => {
            if (state.currentView === 'audit') navigateTo('approval');
          }, 1200);
          state.auditTimeouts.push(navT);
        }
      }
    }, step.ms);
    state.auditTimeouts.push(t);
  });
}

function appendLogEntry(ul, entry) {
  const li = document.createElement('li');
  li.className = `log-entry-enter flex items-start gap-3 p-3 rounded-md ${entry.bg}`;
  li.innerHTML = `
    <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0 mt-0.5">${entry.time}</span>
    <span class="material-symbols-outlined text-[18px] ${entry.color} shrink-0 mt-0.5" aria-hidden="true">${entry.icon}</span>
    <p class="font-body text-body-md text-on-surface">${entry.html}</p>
  `;
  ul.appendChild(li);
  ul.scrollTop = ul.scrollHeight;
}

function completeAuditImmediately(opts = {}) {
  clearAuditTimers();
  state.auditDurationSeconds = 3;
  navigateTo('approval', opts);
}

// ============================================================================
// APPROVAL QUEUE
// ============================================================================
function computeStats() {
  const clean = state.invoices.filter((i) => i.status === 'READY_FOR_APPROVAL');
  const flagged = state.invoices.filter((i) => i.status === 'FLAGGED');
  const duplicates = flagged.filter((i) => i.category === 'duplicate');
  const mathErrors = flagged.filter((i) => i.category === 'math_error');
  const policyReviews = flagged.filter((i) => i.category === 'policy');

  const cleanTotal = clean.reduce((s, r) => s + r.claimed_total, 0);
  const dupTotal = duplicates.reduce((s, r) => s + r.claimed_total, 0);
  const overchargeTotal = mathErrors.reduce((s, r) => s + Math.max(0, r.claimed_total - r.expected_total), 0);
  const heldTotal = flagged.filter((r) => r.category !== 'duplicate').reduce((s, r) => s + r.claimed_total, 0);

  return {
    clean,
    flagged,
    duplicates,
    mathErrors,
    policyReviews,
    cleanTotal,
    dupTotal,
    overchargeTotal,
    heldTotal,
    moneySaved: dupTotal + overchargeTotal,
  };
}

function renderApprovalQueue() {
  const stats = computeStats();

  // 4 Summary Cards
  document.getElementById('approval-summary-cards').innerHTML = `
    <article class="stagger-card stagger-1 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Ready to pay</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">${stats.clean.length} Clean · ${formatINR(stats.cleanTotal)}</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-clean-container text-on-clean-container shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">check_circle</span>
      </span>
    </article>

    <article class="stagger-card stagger-2 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Already settled</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">${stats.duplicates.length} Duplicate · ${formatINR(stats.dupTotal)}</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-error-container text-on-error-container shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">content_copy</span>
      </span>
    </article>

    <article class="stagger-card stagger-3 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Sandbox mismatch</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">${stats.mathErrors.length} Math error · ${formatINR(stats.overchargeTotal)} overcharge</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-warning-container text-on-warning-container shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">calculate</span>
      </span>
    </article>

    <article class="stagger-card stagger-4 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Threshold check</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">${stats.policyReviews.length} Policy review · over ₹10,000</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-policy-container text-on-policy-container shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">policy</span>
      </span>
    </article>
  `;

  // Filter chips
  const filters = [
    { id: 'all', label: `All (${state.invoices.length})`, icon: 'filter_list', iconClass: '' },
    { id: 'flagged', label: `Flagged (${stats.flagged.length})`, icon: 'flag', iconClass: 'text-error' },
    { id: 'clean', label: `Clean (${stats.clean.length})`, icon: 'check_circle', iconClass: 'text-clean' },
    { id: 'unverified', label: 'Unverified (0)', icon: 'sync_problem', iconClass: 'text-warning' },
  ];

  const filterBar = document.getElementById('approval-filter-bar');
  filterBar.innerHTML = filters.map((f) => {
    const active = state.filter === f.id;
    const cls = active
      ? 'bg-primary text-on-primary'
      : 'bg-surface-card text-on-surface border border-outline-variant hover:bg-surface-container-low';
    const iconColor = active ? '' : f.iconClass;
    return `
      <button type="button" data-filter="${f.id}" aria-pressed="${active}" class="filter-chip inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ${cls} font-label text-label-md cursor-pointer transition-colors duration-state-change">
        <span class="material-symbols-outlined text-[15px] ${iconColor}" aria-hidden="true">${f.icon}</span>
        ${f.label}
      </button>
    `;
  }).join('');

  filterBar.querySelectorAll('.filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.getAttribute('data-filter');
      renderApprovalQueue();
    });
  });

  // Table rows
  const filteredInvoices = state.invoices.filter((inv) => {
    if (state.filter === 'all') return true;
    if (state.filter === 'flagged') return inv.status === 'FLAGGED';
    if (state.filter === 'clean') return inv.status === 'READY_FOR_APPROVAL';
    return false;
  });

  const tbody = document.getElementById('invoice-tbody');
  const emptyState = document.getElementById('empty-filter-state');

  if (filteredInvoices.length === 0) {
    tbody.innerHTML = '';
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    tbody.innerHTML = filteredInvoices.map((inv) => {
      const expanded = state.expandedRows.has(inv.invoice_id);
      const badge = getStatusBadge(inv);
      const repeatChip = inv.repeat_offender
        ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-repeat-container text-on-repeat-container whitespace-nowrap"><span class="material-symbols-outlined text-[13px]" aria-hidden="true">history</span><span class="font-label text-label-md">Repeat offender</span></span>`
        : '';
      const actionColor = {
        duplicate: 'text-error',
        math_error: 'text-warning',
        policy: 'text-policy',
        clean: 'text-clean',
      }[inv.category] || 'text-on-surface';

      return `
        <tr data-inv-id="${inv.invoice_id}" class="invoice-row hover:bg-surface-container-low/60 cursor-pointer transition-colors duration-state-change">
          <td class="px-4 py-3.5 font-mono text-mono-md text-on-surface whitespace-nowrap">
            <span class="inline-flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-on-surface-variant chevron-icon ${expanded ? 'chevron-rotated' : ''}" aria-hidden="true">chevron_right</span>
              ${inv.invoice_id}
            </span>
          </td>
          <td class="px-4 py-3.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-body text-body-md text-on-surface">${inv.vendor}</span>
              ${repeatChip}
            </div>
          </td>
          <td class="px-4 py-3.5 text-right font-body text-body-md tabular-nums text-on-surface whitespace-nowrap">${formatINR(inv.claimed_total)}</td>
          <td class="px-4 py-3.5 whitespace-nowrap">${badge}</td>
          <td class="px-4 py-3.5 font-body text-body-sm text-on-surface-variant">
            <span class="inline-flex items-center gap-2">
              <span>${inv.reason_short}</span>
              ${inv.status === 'FLAGGED'
                ? `<button type="button" data-ask-why="${inv.invoice_id}" class="ask-why-btn" aria-label="Ask LedgerLens why ${inv.invoice_id} was flagged">
                     <span class="material-symbols-outlined text-[13px]" aria-hidden="true">forum</span>
                     Ask why
                   </button>`
                : ''}
            </span>
          </td>
          <td class="px-4 py-3.5 font-label text-label-md ${actionColor} whitespace-nowrap">${inv.proposed_action}</td>
        </tr>
        <tr id="ev-${inv.invoice_id}" ${expanded ? '' : 'hidden'} class="evidence-row bg-surface-container-low evidence-enter">
          <td colspan="6" class="px-5 py-3.5">
            <div class="flex items-start gap-2.5">
              <span class="material-symbols-outlined text-[18px] ${actionColor} mt-0.5 shrink-0" aria-hidden="true">fact_check</span>
              <div class="flex flex-col gap-0.5">
                <span class="font-label text-label-md text-on-surface">EVIDENCE</span>
                <span class="font-mono text-mono-sm text-on-surface-variant">${inv.evidence}</span>
              </div>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('tr.invoice-row').forEach((row) => {
      row.addEventListener('click', () => {
        const id = row.getAttribute('data-inv-id');
        if (state.expandedRows.has(id)) {
          state.expandedRows.delete(id);
        } else {
          state.expandedRows.add(id);
        }
        renderApprovalQueue();
      });
    });
  }

  // Proposed Actions Panel
  const actionCards = [
    {
      key: 'release',
      icon: 'payments',
      iconColor: 'text-clean',
      title: `Release ${stats.clean.length} payments (${formatINR(stats.cleanTotal)})`,
      amount: '',
    },
    {
      key: 'freeze',
      icon: 'ac_unit',
      iconColor: 'text-error',
      title: `Freeze ${stats.duplicates.length} duplicate(s)`,
      amount: formatINR(stats.dupTotal),
    },
    {
      key: 'correct',
      icon: 'mail',
      iconColor: 'text-warning',
      title: `Send correction request to ${stats.mathErrors.length} vendor(s)`,
      amount: '',
    },
    {
      key: 'flag',
      icon: 'history',
      iconColor: 'text-repeat',
      title: `Flag ${Math.max(1, stats.flagged.length ? 1 : 0)} repeat vendor in memory`,
      amount: '',
    },
  ];

  const actionsContainer = document.getElementById('proposed-actions-list');
  actionsContainer.innerHTML = actionCards.map((card) => {
    const isApproved = state.proposedActions[card.key];
    const approveCls = isApproved
      ? 'bg-clean-container text-on-clean-container border border-clean/30'
      : 'bg-surface-card text-on-surface-variant border border-outline-variant hover:bg-surface-container-low';
    const rejectCls = !isApproved
      ? 'bg-error-container text-on-error-container border border-error/30'
      : 'bg-surface-card text-on-surface-variant border border-outline-variant hover:bg-surface-container-low';

    return `
      <article class="rounded-md border border-outline-variant bg-surface-container-low/40 p-3.5 flex flex-col gap-2.5">
        <header class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-[18px] ${card.iconColor}" aria-hidden="true">${card.icon}</span>
            <h3 class="font-title text-title-sm text-on-surface">${card.title}</h3>
          </div>
          ${card.amount ? `<span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">${card.amount}</span>` : ''}
        </header>
        <footer class="flex items-center gap-2">
          <button type="button" data-action-key="${card.key}" data-choice="approve" class="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded ${approveCls} font-label text-label-md cursor-pointer transition-colors">
            <span class="material-symbols-outlined text-[15px]" aria-hidden="true">check</span>
            Approve
          </button>
          <button type="button" data-action-key="${card.key}" data-choice="reject" class="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded ${rejectCls} font-label text-label-md cursor-pointer transition-colors">
            <span class="material-symbols-outlined text-[15px]" aria-hidden="true">close</span>
            Reject
          </button>
        </footer>
      </article>
    `;
  }).join('');

  actionsContainer.querySelectorAll('button[data-action-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-action-key');
      const choice = btn.getAttribute('data-choice');
      state.proposedActions[key] = choice === 'approve';
      renderApprovalQueue();
    });
  });
}

function getStatusBadge(inv) {
  if (inv.category === 'duplicate') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">content_copy</span><span class="font-label text-label-md">Duplicate</span></span>`;
  }
  if (inv.category === 'math_error') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">calculate</span><span class="font-label text-label-md">Math error</span></span>`;
  }
  if (inv.category === 'policy') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-policy-container text-on-policy-container"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">policy</span><span class="font-label text-label-md">Policy review</span></span>`;
  }
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-clean-container text-on-clean-container"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">check_circle</span><span class="font-label text-label-md">Clean</span></span>`;
}

function openConfirmModal() {
  const stats = computeStats();
  const list = document.getElementById('confirm-modal-summary-list');
  const items = [];

  if (state.proposedActions.release) {
    items.push({ icon: 'check_circle', color: 'text-clean', text: `Release ${stats.clean.length} verified payments totaling ${formatINR(stats.cleanTotal)}` });
  }
  if (state.proposedActions.freeze && stats.duplicates.length) {
    items.push({ icon: 'ac_unit', color: 'text-error', text: `Freeze ${stats.duplicates.length} duplicate invoice(s) (${formatINR(stats.dupTotal)})` });
  }
  if (state.proposedActions.correct && stats.mathErrors.length) {
    items.push({ icon: 'mail', color: 'text-warning', text: `Send GST correction request to ${stats.mathErrors.map((m) => m.vendor).join(', ')}` });
  }
  if (state.proposedActions.flag) {
    items.push({ icon: 'history', color: 'text-repeat', text: 'Update vendor memory flags in persistent audit ledger' });
  }
  if (items.length === 0) {
    items.push({ icon: 'pause_circle', color: 'text-on-surface-variant', text: 'Hold all proposed actions — nothing will be written to bank_ledger.db' });
  }

  list.innerHTML = items.map((it) => `
    <li class="flex items-center gap-2.5 text-on-surface">
      <span class="material-symbols-outlined text-[17px] ${it.color} shrink-0" aria-hidden="true">${it.icon}</span>
      <span class="font-body text-body-sm">${it.text}</span>
    </li>
  `).join('');

  document.getElementById('confirm-dialog').showModal();
}

async function executeConfirmedActions(opts = {}) {
  const dlg = document.getElementById('confirm-dialog');
  if (dlg.open) dlg.close();

  const stats = computeStats();
  const nowStr = new Date().toLocaleTimeString('en-GB', { hour12: false });

  state.auditTrail = [];
  if (state.proposedActions.release) {
    state.auditTrail.push({ time: nowStr, text: `Finance Lead approved release of ${stats.clean.length} clean bills (${formatINR(stats.cleanTotal)}).` });
  } else {
    state.auditTrail.push({ time: nowStr, text: `Human reviewer held clean payouts (${formatINR(stats.cleanTotal)}).` });
  }
  if (state.proposedActions.freeze && stats.duplicates.length) {
    state.auditTrail.push({ time: nowStr, text: `Froze duplicate ${stats.duplicates[0].invoice_id} (${formatINR(stats.dupTotal)}) & updated vendor memory.` });
  }
  if (state.proposedActions.correct && stats.mathErrors.length) {
    state.auditTrail.push({ time: nowStr, text: `LedgerLens dispatched GST correction request for ${stats.mathErrors[0].invoice_id}.` });
  }

  if (state.backendAvailable) {
    try {
      const resp = await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          release_payouts: state.proposedActions.release,
          flag_vendors: state.proposedActions.flag,
          approved_invoices: stats.clean.map((c) => ({
            invoice_id: c.invoice_id,
            vendor: c.vendor,
            amount: c.claimed_total,
          })),
          vendors_to_flag: stats.flagged.slice(0, 2).map((f) => ({
            vendor: f.vendor,
            issue: `${f.invoice_id}: ${f.reason_short}`,
          })),
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data.messages) && data.messages.length) {
          state.auditTrail = data.messages.map((msg) => ({ time: nowStr, text: msg }));
        }
        await refreshVendorsFromBackend();
      }
    } catch {
      // Non-fatal
    }
  }

  showToast(`Batch #${state.batchId} executed — ${formatINR(stats.moneySaved)} saved`, 'verified', 'text-clean');
  navigateTo('report', opts);
}

// ============================================================================
// CFO REPORT
// ============================================================================
function animateCountUp(el, targetValue, prefix = '₹', suffix = '') {
  const duration = 650;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(targetValue * eased);
    el.textContent = `${prefix}${val.toLocaleString('en-IN')}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderCfoReport() {
  const stats = computeStats();
  const durationText = state.auditDurationSeconds ? `${state.auditDurationSeconds}s` : '1m 48s';
  document.getElementById('report-heading').textContent = `Audit complete in ${durationText}`;
  document.getElementById('report-subheading').textContent = `Batch #${state.batchId} · Signed off on 12 Dec 2026`;

  const releasedCount = state.proposedActions.release ? stats.clean.length : 0;
  const releasedAmt = state.proposedActions.release ? stats.cleanTotal : 0;

  document.getElementById('report-metric-cards').innerHTML = `
    <article class="stagger-card stagger-1 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Money saved</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-clean-container text-on-clean-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">savings</span>
        </span>
      </div>
      <p id="kpi-saved" class="font-headline text-display-lg-mobile text-clean tabular-nums">${formatINR(stats.moneySaved)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">Duplicate + GST overcharge prevented</span>
    </article>

    <article class="stagger-card stagger-2 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Payments released</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">payments</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-on-surface tabular-nums">${releasedCount} · ${formatINR(releasedAmt)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">Queued for NEFT/IMPS settlement</span>
    </article>

    <article class="stagger-card stagger-3 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Held</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warning-container text-on-warning-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">pause_circle</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-on-surface tabular-nums">${stats.mathErrors.length + stats.policyReviews.length} · ${formatINR(stats.heldTotal)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">Awaiting GST credit note &amp; PO review</span>
    </article>

    <article class="stagger-card stagger-4 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Frozen</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-error-container text-on-error-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">ac_unit</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-error tabular-nums">${stats.duplicates.length} · ${formatINR(stats.dupTotal)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">Blocked duplicate payout</span>
    </article>
  `;

  animateCountUp(document.getElementById('kpi-saved'), stats.moneySaved);

  const briefBadge = document.getElementById('brief-source-badge');
  if (briefBadge) {
    briefBadge.textContent = state.briefSource ? `2-Min CFO Brief · ${state.briefSource}` : '2-Min CFO Brief';
  }

  document.getElementById('report-exec-summary').textContent = state.cfoBrief || (
    `Out of ${state.invoices.length} vendor invoices submitted in Batch #${state.batchId}, ` +
    `${stats.clean.length} clean bills totaling ${formatINR(stats.cleanTotal)} were verified for payout. ` +
    `LedgerLens prevented ${formatINR(stats.moneySaved)} in erroneous payouts by catching ` +
    `${stats.duplicates.length} duplicate bill(s) and ${stats.mathErrors.length} GST calculation mismatch(es), ` +
    `while holding ${stats.policyReviews.length} high-value bill(s) for policy sign-off.`
  );

  const topIssuesEl = document.getElementById('report-top-issues');
  if (stats.flagged.length === 0) {
    topIssuesEl.innerHTML = `<li class="p-4 rounded-md bg-clean-container/40 border border-outline-variant font-body text-body-md text-on-surface">No anomalies detected in this batch.</li>`;
  } else {
    topIssuesEl.innerHTML = stats.flagged.map((f) => {
      const isDup = f.category === 'duplicate';
      const isMath = f.category === 'math_error';
      const bg = isDup ? 'bg-error-container/40' : isMath ? 'bg-warning-container/40' : 'bg-policy-container/40';
      const icon = isDup ? 'content_copy' : isMath ? 'calculate' : 'policy';
      const color = isDup ? 'text-error' : isMath ? 'text-warning' : 'text-policy';
      const savedAmt = isDup ? f.claimed_total : isMath ? Math.max(0, f.claimed_total - f.expected_total) : f.claimed_total;
      const rightText = isDup || isMath ? `${formatINR(savedAmt)} saved` : `${formatINR(savedAmt)} held`;

      return `
        <li class="flex items-start justify-between gap-4 p-4 rounded-md ${bg} border border-outline-variant">
          <div class="flex items-start gap-3">
            <span class="material-symbols-outlined text-[20px] ${color} mt-0.5 shrink-0" aria-hidden="true">${icon}</span>
            <div>
              <p class="font-title text-title-md text-on-surface">${f.invoice_id} · ${f.vendor}</p>
              <p class="font-body text-body-sm text-on-surface-variant mt-0.5">${f.evidence}</p>
            </div>
          </div>
          <span class="font-title text-title-md ${color} tabular-nums shrink-0">${rightText}</span>
        </li>
      `;
    }).join('');
  }

  const repeatVendor = state.vendors.find((v) => v.past_flags >= 2) || state.vendors[0];
  document.getElementById('report-memory-card').innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-repeat-container text-on-repeat-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">history</span>
        </span>
        <h2 class="font-title text-title-md text-on-surface">Memory updated</h2>
      </div>
      <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-md">
        <span class="material-symbols-outlined text-[13px]" aria-hidden="true">warning</span>
        High risk
      </span>
    </div>
    <p class="font-body text-body-md text-on-surface">
      Vendor ${repeatVendor.vendor_name} now has ${repeatVendor.past_flags} flags, risk raised to High.
    </p>
    <button id="inspect-memory-link" type="button" class="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline cursor-pointer text-left">
      <span>Inspect vendor memory</span>
      <span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>
    </button>
  `;
  document.getElementById('inspect-memory-link').addEventListener('click', () => navigateTo('vendor-memory'));

  const trail = state.auditTrail.length
    ? state.auditTrail
    : [{ time: '11:14:50', text: `Batch #${state.batchId} audited and staged for CFO review.` }];
  document.getElementById('report-audit-trail').innerHTML = trail.map((item) => `
    <li class="flex items-start gap-2.5">
      <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0 mt-0.5">${item.time}</span>
      <p class="font-body text-body-sm text-on-surface">${item.text}</p>
    </li>
  `).join('');
}

function downloadAuditCsv() {
  const header = ['invoice_id', 'vendor', 'claimed_total', 'expected_total', 'status', 'proposed_action', 'evidence'];
  const rows = state.invoices.map((r) => [
    r.invoice_id,
    `"${String(r.vendor).replace(/"/g, '""')}"`,
    r.claimed_total,
    r.expected_total,
    r.status,
    `"${String(r.proposed_action).replace(/"/g, '""')}"`,
    `"${String(r.evidence).replace(/"/g, '""')}"`,
  ].join(','));
  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `audit_log_${state.batchId}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Downloaded audit_log_${state.batchId}.csv (${state.invoices.length} entries)`);
}

// ============================================================================
// VENDOR MEMORY
// ============================================================================
async function refreshVendorsFromBackend() {
  if (!state.backendAvailable) return;
  try {
    const [vResp, lResp] = await Promise.all([
      fetch('/api/vendors'),
      fetch('/api/ledger'),
    ]);
    if (vResp.ok) {
      const data = await vResp.json();
      if (Array.isArray(data.vendors) && data.vendors.length) {
        const byName = new Map(state.vendors.map((v) => [v.vendor_name, v]));
        data.vendors.forEach((v) => byName.set(v.vendor_name, v));
        state.vendors = Array.from(byName.values());
      }
    }
    if (lResp.ok) {
      const lData = await lResp.json();
      if (Array.isArray(lData.ledger)) {
        state.ledgerRows = lData.ledger;
      }
    }
  } catch {
    // Ignore
  }
}

async function renderVendorMemory() {
  await refreshVendorsFromBackend();
  const ledgerBody = document.getElementById('bank-ledger-tbody');
  if (ledgerBody) {
    if (state.ledgerRows.length === 0) {
      ledgerBody.innerHTML = `<tr><td colspan="4" class="px-5 py-4 font-body text-body-sm text-on-surface-variant">No entries in bank_ledger.db yet.</td></tr>`;
    } else {
      ledgerBody.innerHTML = state.ledgerRows.map((row) => `
        <tr>
          <td class="px-5 py-3 font-mono text-mono-md text-on-surface">${row.invoice_id}</td>
          <td class="px-5 py-3 font-body text-body-md text-on-surface">${row.vendor_name}</td>
          <td class="px-5 py-3 text-right font-mono text-mono-md tabular-nums text-on-surface">${formatINR(row.amount_paid)}</td>
          <td class="px-5 py-3 font-mono text-mono-sm text-on-surface-variant">${row.paid_date}</td>
        </tr>
      `).join('');
    }
  }

  const tbody = document.getElementById('vendor-memory-tbody');
  tbody.innerHTML = state.vendors.map((v) => {
    const flags = Number(v.past_flags || 0);
    const risk = flags >= 2
      ? { label: 'High', cls: 'bg-error-container text-on-error-container', icon: 'warning' }
      : flags === 1
      ? { label: 'Medium', cls: 'bg-warning-container text-on-warning-container', icon: 'info' }
      : { label: 'Low', cls: 'bg-clean-container text-on-clean-container', icon: 'check_circle' };

    const repeatChip = flags >= 2
      ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-repeat-container text-on-repeat-container font-label text-label-md"><span class="material-symbols-outlined text-[13px]" aria-hidden="true">history</span>Repeat offender</span>`
      : '';

    const actionCell = flags > 0
      ? `<button type="button" data-clear-vendor="${v.vendor_name}" class="clear-flag-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-surface-card text-primary border border-outline-variant hover:bg-surface-container-low font-label text-label-md cursor-pointer"><span class="material-symbols-outlined text-[16px]" aria-hidden="true">check</span>Clear flag</button>`
      : `<span class="font-body text-body-sm text-on-surface-variant">Clean</span>`;

    return `
      <tr>
        <td class="px-5 py-4">
          <div class="flex items-center gap-2">
            <span class="font-title text-title-md text-on-surface">${v.vendor_name}</span>
            ${repeatChip}
          </div>
        </td>
        <td class="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">${flags} ${flags === 1 ? 'flag' : 'flags'}</td>
        <td class="px-5 py-4 font-body text-body-md text-on-surface-variant">${v.last_issue}</td>
        <td class="px-5 py-4">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full ${risk.cls} font-label text-label-md">
            <span class="material-symbols-outlined text-[14px]" aria-hidden="true">${risk.icon}</span>
            ${risk.label}
          </span>
        </td>
        <td class="px-5 py-4 text-right">${actionCell}</td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.clear-flag-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const name = btn.getAttribute('data-clear-vendor');
      const target = state.vendors.find((v) => v.vendor_name === name);
      if (target) {
        target.past_flags = 0;
        target.last_issue = 'Cleared by finance reviewer';
      }
      if (state.backendAvailable) {
        try {
          await fetch('/api/vendors/clear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vendor_name: name }),
          });
        } catch {
          // Ignore
        }
      }
      renderVendorMemory();
      showToast(`Cleared audit flag for ${name}`);
    });
  });
}

// ============================================================================
// PROFIT & LOSS VIEW
// ============================================================================

function formatINRPnL(num) {
  return '₹' + Math.abs(Number(num || 0)).toLocaleString('en-IN');
}

function formatSignedINR(num) {
  const n = Number(num || 0);
  const sign = n < 0 ? '-' : '';
  return sign + '₹' + Math.abs(n).toLocaleString('en-IN');
}

function marginColor(margin) {
  const m = Number(margin || 0);
  return m < 0 ? 'text-error' : m > 15 ? 'text-clean' : 'text-warning';
}

function resultBadge(isLoss, netProfit) {
  if (isLoss) {
    return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">trending_down</span><span class="font-label text-label-md">Loss ${formatSignedINR(netProfit)}</span></span>`;
  }
  return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-clean-container text-on-clean-container"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">trending_up</span><span class="font-label text-label-md">Profit ${formatSignedINR(netProfit)}</span></span>`;
}

async function fetchPnLData() {
  if (!state.backendAvailable) return;
  try {
    const [pnlResp, flagsResp, feedbackResp, investResp] = await Promise.all([
      fetch('/api/pnl/summary'),
      fetch('/api/production/audit', { method: 'POST' }),
      fetch('/api/feedback/analyze', { method: 'POST' }),
      fetch('/api/invest/options'),
    ]);
    const results = {};
    if (pnlResp.ok) results.pnl = await pnlResp.json();
    if (flagsResp.ok) results.flags = await flagsResp.json();
    if (feedbackResp.ok) results.feedback = await feedbackResp.json();
    if (investResp.ok) results.investment = await investResp.json();
    return results;
  } catch {
    return {};
  }
}

function renderPnLMetricCards(data) {
  const pnl = data.pnl || { batches: [], count: 0 };
  const batches = pnl.batches || [];
  const totalRevenue = batches.reduce((s, b) => s + Number(b.revenue || 0), 0);
  const totalCost = batches.reduce((s, b) => s + Number(b.total_cost || 0), 0);
  const totalNet = batches.reduce((s, b) => s + Number(b.net_profit || 0), 0);
  const lossCount = batches.filter(b => b.is_loss).length;
  const profitCount = batches.filter(b => !b.is_loss).length;

  document.getElementById('pnl-metric-cards').innerHTML = `
    <article class="stagger-card stagger-1 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Total Revenue</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-clean-container text-on-clean-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">attach_money</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-on-surface tabular-nums">${formatINRPnL(totalRevenue)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">Across ${batches.length} batch(es)</span>
    </article>
    <article class="stagger-card stagger-2 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Total Cost</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warning-container text-on-warning-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">paid</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-on-surface tabular-nums">${formatINRPnL(totalCost)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">Material + labour + utility + overheads</span>
    </article>
    <article class="stagger-card stagger-3 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Net Profit / Loss</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full ${totalNet < 0 ? 'bg-error-container text-on-error-container' : 'bg-clean-container text-on-clean-container'}">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${totalNet < 0 ? 'trending_down' : 'trending_up'}</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile ${totalNet < 0 ? 'text-error' : 'text-clean'} tabular-nums">${formatSignedINR(totalNet)}</p>
      <span class="font-body text-body-sm text-on-surface-variant">${profitCount} profitable · ${lossCount} loss</span>
    </article>
    <article class="stagger-card stagger-4 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Overall Margin</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">show_chart</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile ${marginColor(totalRevenue > 0 ? totalNet / totalRevenue * 100 : 0)} tabular-nums">${totalRevenue > 0 ? ((totalNet / totalRevenue) * 100).toFixed(2) : '0.00'}%</p>
      <span class="font-body text-body-sm text-on-surface-variant">Net profit ÷ revenue × 100</span>
    </article>
  `;
}

function renderPnLFlags(data) {
  const flags = data.flags || { flags: [], count: 0 };
  const flagList = flags.flags || [];
  document.getElementById('pnl-flag-count').textContent = `${flags.count} flag${flags.count !== 1 ? 's' : ''}`;
  const list = document.getElementById('pnl-flag-list');
  if (flagList.length === 0) {
    list.innerHTML = `<li class="p-3 rounded-md bg-clean-container/40 border border-outline-variant font-body text-body-sm text-on-surface-variant">No production anomalies detected.</li>`;
    return;
  }
  list.innerHTML = flagList.map(f => `
    <li class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-mono-xs text-on-surface-variant">${f.source}</span>
          <span class="font-label text-label-xs text-error bg-error-container/40 text-on-error-container px-2 py-0.5 rounded">${f.flag}</span>
        </div>
        <p class="font-body text-body-sm text-on-surface">${f.evidence}</p>
      </div>
    </li>
  `).join('');
}

function renderPnLBatches(data) {
  const pnl = data.pnl || { batches: [] };
  const batches = pnl.batches || [];
  const tbody = document.getElementById('pnl-batch-tbody');
  tbody.innerHTML = batches.map(b => {
    const isLoss = b.is_loss;
    const marginPct = Number(b.margin_percent || 0);
    return `
      <tr class="hover:bg-surface-container-low/60 transition-colors">
        <td class="px-5 py-3 font-mono text-mono-md text-on-surface whitespace-nowrap">${b.batch_id}</td>
        <td class="px-5 py-3 font-body text-body-md text-on-surface">${b.product}</td>
        <td class="px-5 py-3 text-right font-body text-body-md tabular-nums text-on-surface whitespace-nowrap">${formatINRPnL(b.revenue)}</td>
        <td class="px-5 py-3 text-right font-body text-body-md tabular-nums text-on-surface whitespace-nowrap">${formatINRPnL(b.total_cost)}</td>
        <td class="px-5 py-3 text-right font-body text-body-md tabular-nums ${isLoss ? 'text-error' : 'text-clean'} whitespace-nowrap">${formatSignedINR(b.net_profit)}</td>
        <td class="px-5 py-3 text-right font-body text-body-md tabular-nums ${marginColor(b.margin_percent)} whitespace-nowrap">${marginPct.toFixed(2)}%</td>
        <td class="px-5 py-3">${resultBadge(isLoss, b.net_profit)}</td>
      </tr>
    `;
  }).join('');
}

function renderPnLFeedback(data) {
  const feedback = data.feedback || { total_feedback: 0, themes: [], average_rating: '0', dominant_theme: null };
  document.getElementById('pnl-feedback-count').textContent = `${feedback.total_feedback} response${feedback.total_feedback !== 1 ? 's' : ''}`;
  document.getElementById('pnl-feedback-note').textContent = `Average rating: ${feedback.average_rating} · Dominant theme: ${feedback.dominant_theme || '—'}`;

  const grid = document.getElementById('pnl-theme-grid');
  grid.innerHTML = feedback.themes.map(t => {
    const share = Number(t.share_percent || 0);
    return `
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40 flex flex-col gap-1">
        <div class="flex items-center justify-between gap-2">
          <span class="font-title text-title-sm text-on-surface">${t.theme}</span>
          <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">${t.count}</span>
        </div>
        <div class="w-full bg-surface-container h-1.5 rounded overflow-hidden">
          <div class="bg-primary h-full rounded" style="width: ${share}%"></div>
        </div>
        <span class="font-body text-body-xs text-on-surface-variant">${share.toFixed(0)}% of feedback</span>
      </article>
    `;
  }).join('');
}

function renderPnLInvestment(data) {
  const investment = data.investment || { options: [], count: 0, disclaimer: '' };
  const options = investment.options || [];
  const list = document.getElementById('pnl-investment-list');
  if (options.length === 0) {
    list.innerHTML = `<p class="font-body text-body-sm text-on-surface-variant">No investment proposals yet.</p>`;
    return;
  }
  list.innerHTML = options.map(opt => `
    <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40 flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="font-title text-title-sm text-on-surface">${opt.option}</span>
          <span class="font-label text-label-xs text-policy bg-policy-container/40 text-on-policy-container px-2 py-0.5 rounded">Rank ${opt.rank}</span>
        </div>
        <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">${formatINRPnL(opt.estimated_cost)}</span>
      </div>
      <p class="font-body text-body-sm text-on-surface-variant">${opt.expected_impact}</p>
      <div class="flex items-center gap-2">
        <span class="font-body text-body-xs text-on-surface-variant">Theme: ${opt.matched_theme || '—'}</span>
        <span class="font-body text-body-xs text-on-surface-variant">Share: ${opt.theme_share_percent}</span>
      </div>
    </article>
  `).join('');
}

async function renderPnLView() {
  const data = await fetchPnLData();
  state.pnlData = data.pnl;
  state.pnlFlags = data.flags;
  state.pnlFeedback = data.feedback;
  state.pnlInvestment = data.investment;

  renderPnLMetricCards(data);
  renderPnLFlags(data);
  renderPnLBatches(data);
  renderPnLFeedback(data);
  renderPnLInvestment(data);
}

// ============================================================================
// ============================================================================
// PRODUCTION LIFECYCLE: Upload -> Audit -> Approve -> Report
// Mirrors the invoice audit flow: demo fallback + CSV upload + activity log
// ============================================================================

// Demo production batch (synthetic only) — used when backend is down
const DEMO_PRODUCTION_BATCH = {
  batchId: 'PB-2026-001',
  product: 'Eco Notebooks',
  date: '2026-12-10',
  unitsProduced: 1000,
  unitsDefective: 50,
  materialLots: [
    { invoice_id: 'INV-100', vendor: 'PrintHub', amount: 11800 },
    { invoice_id: 'INV-090', vendor: 'PrintHub', amount: 9800 },
  ],
  labourEntries: [
    { team: 'Printing Team', regularHrs: 40, otHrs: 10, rate: 200 },
  ],
  utilityBills: [
    { type: 'Electricity', units: 500, rate: 8, fixed: 500, period: 'Dec 2026' },
    { type: 'Water', units: 50, rate: 15, fixed: 100, period: 'Dec 2026' },
  ],
  overheads: [
    { category: 'Rent', amount: 5000, shared: true },
    { category: 'Maintenance', amount: 2000, shared: false },
  ],
  sales: [
    { customer: 'Corporate Client A', unitsSold: 900, price: 60, date: '2026-12-15', channel: 'B2B' },
    { customer: 'Retail Customer B', unitsSold: 50, price: 65, date: '2026-12-16', channel: 'B2C' },
  ],
  feedback: [
    { sale_id: 'S-2026-001', rating: 4, text: 'Delivery was late but quality ok', theme: 'late delivery' },
    { sale_id: 'S-2026-002', rating: 5, text: 'Great packaging, no damage', theme: 'packaging' },
    { sale_id: 'S-2026-003', rating: 3, text: 'Inconsistent quality between batches', theme: 'inconsistent quality' },
  ],
};

const DEMO_PRODUCTION_BATCH_2 = {
  batchId: 'PB-2026-002',
  product: 'Premium Folders',
  date: '2026-12-11',
  unitsProduced: 500,
  unitsDefective: 100,
  materialLots: [
    { invoice_id: 'INV-102', vendor: 'CloudHost', amount: 4720 },
    { invoice_id: 'INV-080', vendor: 'FastLogistics', amount: 6200 },
  ],
  labourEntries: [
    { team: 'Printing Team', regularHrs: 25, otHrs: 5, rate: 200 },
  ],
  utilityBills: [
    { type: 'Electricity', units: 200, rate: 8, fixed: 300, period: 'Dec 2026' },
    { type: 'Water', units: 30, rate: 15, fixed: 80, period: 'Dec 2026' },
  ],
  overheads: [
    { category: 'Transport', amount: 3000, shared: true },
    { category: 'Packaging', amount: 1500, shared: false },
  ],
  sales: [
    { customer: 'Office Depot C', unitsSold: 300, price: 80, date: '2026-12-15', channel: 'B2B' },
    { customer: 'Walk-in Customer D', unitsSold: 50, price: 85, date: '2026-12-16', channel: 'B2C' },
  ],
  feedback: [
    { sale_id: 'S-2026-004', rating: 2, text: 'Late delivery again, very frustrated', theme: 'late delivery' },
    { sale_id: 'S-2026-005', rating: 4, text: 'Product quality varies too much', theme: 'inconsistent quality' },
  ],
};

const DEMO_PRODUCTION_BATCH_3 = {
  batchId: 'PB-2026-003',
  product: 'Defective Widgets',
  date: '2026-12-12',
  unitsProduced: 200,
  unitsDefective: 80,
  materialLots: [
    { invoice_id: 'INV-070', vendor: 'PaperWorks', amount: 4400 },
  ],
  labourEntries: [
    { team: 'Assembly Team', regularHrs: 30, otHrs: 0, rate: 200 },
  ],
  utilityBills: [
    { type: 'Electricity', units: 100, rate: 8, fixed: 200, period: 'Dec 2026' },
  ],
  overheads: [
    { category: 'Maintenance', amount: 1000, shared: false },
  ],
  sales: [
    { customer: 'Distributor E', unitsSold: 100, price: 60, date: '2026-12-15', channel: 'B2B' },
  ],
  feedback: [
    { sale_id: 'S-2026-006', rating: 5, text: 'Packaging protected items well', theme: 'packaging' },
    { sale_id: 'S-2026-007', rating: 3, text: 'Quality not consistent', theme: 'inconsistent quality' },
  ],
};

const ALL_DEMO_PRODUCTION_BATCHES = [
  DEMO_PRODUCTION_BATCH,
  DEMO_PRODUCTION_BATCH_2,
  DEMO_PRODUCTION_BATCH_3,
];

// Local P&L computation (no backend needed)
function computeLocalPnL(batch) {
  const OT_MULTIPLIER = 1.5;

  const materialCost = batch.materialLots.reduce((s, l) => s + l.amount, 0);
  const labourCost = batch.labourEntries.reduce(
    (s, e) => s + e.regularHrs * e.rate + e.otHrs * e.rate * OT_MULTIPLIER,
    0
  );
  const utilityCost = batch.utilityBills.reduce(
    (s, u) => s + u.units * u.rate + u.fixed,
    0
  );
  const overheadCost = batch.overheads.reduce((s, o) => s + o.amount, 0);
  const totalCost = materialCost + labourCost + utilityCost + overheadCost;

  const goodUnits = batch.unitsProduced - batch.unitsDefective;
  const costPerGoodUnit = goodUnits > 0 ? totalCost / goodUnits : 0;

  const revenue = batch.sales.reduce((s, sale) => s + sale.unitsSold * sale.price, 0);
  const grossProfit = revenue - materialCost;
  const netProfit = revenue - totalCost; // negative = loss, never clamped
  const marginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  // Anomaly flags (local)
  const flags = [];
  batch.utilityBills.forEach((u) => {
    if (u.units === Math.floor(u.units) && u.units > 100) {
      flags.push({
        source: 'utility_bills',
        type: u.type,
        flag: 'Round-number units (possible estimate)',
        evidence: u.units + ' units, period ' + u.period,
      });
    }
  });
  batch.overheads.forEach((o) => {
    if (o.amount === Math.floor(o.amount) && o.amount > 1000) {
      flags.push({
        source: 'overheads',
        category: o.category,
        flag: 'Round-number overhead (possible estimate)',
        evidence: '\u20B9' + o.amount.toLocaleString('en-IN'),
      });
    }
  });
  batch.labourEntries.forEach((e) => {
    if (e.otHrs > e.regularHrs && e.regularHrs > 0) {
      flags.push({
        source: 'labour_entries',
        team: e.team,
        flag: 'Overtime hours exceed regular hours',
        evidence: 'regular=' + e.regularHrs + ', OT=' + e.otHrs,
      });
    }
  });

  return {
    batchId: batch.batchId,
    product: batch.product,
    unitsProduced: batch.unitsProduced,
    unitsDefective: batch.unitsDefective,
    goodUnits,
    materialCost,
    labourCost,
    utilityCost,
    overheadCost,
    totalCost,
    costPerGoodUnit,
    revenue,
    grossProfit,
    netProfit,
    isLoss: netProfit < 0,
    marginPct,
    overtimeMultiplier: OT_MULTIPLIER,
    allocationRule: 'units produced',
    flags,
  };
}

// --- Production State ---
state.productionCurrentBatch = null;
state.productionPnL = null;
state.productionFlags = [];
state.productionActivityLog = [];
state.productionTimerHandle = null;
state.productionTimeouts = [];

// --- Production Upload ---

function initProductionUploadForm() {
  // Default to first demo batch
  const demo = DEMO_PRODUCTION_BATCH;
  document.getElementById('prod-batch-id').value = demo.batchId;
  document.getElementById('prod-product').value = demo.product;
  document.getElementById('prod-units-produced').value = demo.unitsProduced;
  document.getElementById('prod-units-defective').value = demo.unitsDefective;
  document.getElementById('prod-batch-date').value = demo.date;

  // Initialize with demo data (always available, no backend needed)
  state.productionState.materialLots = [...demo.materialLots];
  state.productionState.labourEntries = [...demo.labourEntries];
  state.productionState.utilityBills = [...demo.utilityBills];
  state.productionState.overheads = [...demo.overheads];
  state.productionState.sales = [...demo.sales];
  state.productionState.feedback = [...demo.feedback];

  renderProductionLists();

  // Try to load approved invoices from backend for material selection (optional)
  if (state.backendAvailable) {
    refreshApprovedInvoices();
  }
}

async function refreshApprovedInvoices() {
  if (!state.backendAvailable) return;
  try {
    const resp = await fetch('/api/ledger');
    if (resp.ok) {
      const data = await resp.json();
      const container = document.getElementById('prod-material-list');
      container.innerHTML = data.ledger.map(row => `
        <label class="flex items-center gap-2 p-2 rounded border border-outline-variant bg-surface-container-low/40 cursor-pointer">
          <input type="checkbox" value="' + row.invoice_id + '" class="material-checkbox text-primary focus:ring-primary">
          <span class="font-mono text-mono-sm text-on-surface">' + row.invoice_id + '</span>
          <span class="font-mono text-mono-sm text-on-surface-variant">\u00b7 ' + row.vendor_name + '</span>
          <span class="font-mono text-mono-sm text-on-surface-variant ml-auto">' + formatINRPnL(row.amount_paid) + '</span>
          <span class="font-mono text-mono-sm text-on-surface-variant">' + row.paid_date + '</span>
        </label>
      `).join('');

      container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', (e) => {
          const invId = e.target.value;
          const row = data.ledger.find(r => r.invoice_id === invId);
          if (e.target.checked) {
            if (!state.productionState.materialLots.some(l => l.invoice_id === invId)) {
              state.productionState.materialLots.push({ invoice_id: invId, amount: row.amount_paid, vendor: row.vendor_name });
            }
          } else {
            state.productionState.materialLots = state.productionState.materialLots.filter(l => l.invoice_id !== invId);
          }
          renderProductionLists();
        });
      });
    }
  } catch {
    // Ignore
  }
}

function renderProductionLists() {
  // Material lots
  const matContainer = document.getElementById('prod-material-list');
  if (state.backendAvailable) {
    // Checkboxes handled by event listeners in refreshApprovedInvoices
    // Just update the checked state for lots we've added
    state.productionState.materialLots.forEach(lot => {
      const cb = matContainer.querySelector('input[value="' + lot.invoice_id + '"]');
      if (cb) cb.checked = true;
    });
  } else {
    matContainer.innerHTML = state.productionState.materialLots.map(l => `
      <div class="flex items-center gap-2 p-2 rounded border border-outline-variant bg-surface-container-low/40">
        <span class="font-mono text-mono-sm text-on-surface">' + l.invoice_id + '</span>
        <span class="font-mono text-mono-sm text-on-surface-variant">\u00b7 ' + (l.vendor || '') + '</span>
        <span class="font-mono text-mono-sm text-on-surface-variant ml-auto">' + formatINRPnL(l.amount) + '</span>
        <button type="button" data-remove-mat="' + l.invoice_id + '" class="text-error hover:text-error-container p-1">\u00d7</button>
      </div>
    `).join('');
    matContainer.querySelectorAll('[data-remove-mat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-mat');
        state.productionState.materialLots = state.productionState.materialLots.filter(l => l.invoice_id !== id);
        renderProductionLists();
      });
    });
  }

  // Labour entries
  const labContainer = document.getElementById('prod-labour-list');
  labContainer.innerHTML = state.productionState.labourEntries.map((e, i) => `
    <div class="flex items-center gap-2 p-2 rounded border border-outline-variant bg-surface-container-low/40">
      <span class="font-mono text-mono-sm text-on-surface">' + e.team + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">' + e.regularHrs + ' reg + ' + e.otHrs + ' OT</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">@ ' + formatINRPnL(e.rate) + '</span>
      <button type="button" data-remove="labour" data-idx="' + i + '" class="text-error hover:text-error-container p-1">\u00d7</button>
    </div>
  `).join('');

  // Utility bills
  const utilContainer = document.getElementById('prod-utility-list');
  utilContainer.innerHTML = state.productionState.utilityBills.map((e, i) => `
    <div class="flex items-center gap-2 p-2 rounded border border-outline-variant bg-surface-container-low/40">
      <span class="font-mono text-mono-sm text-on-surface">' + e.type + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">' + e.units + ' units @ ' + formatINRPnL(e.rate) + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">+ fixed ' + formatINRPnL(e.fixed) + '</span>
      <button type="button" data-remove="utility" data-idx="' + i + '" class="text-error hover:text-error-container p-1">\u00d7</button>
    </div>
  `).join('');

  // Overheads
  const ohContainer = document.getElementById('prod-overhead-list');
  ohContainer.innerHTML = state.productionState.overheads.map((e, i) => `
    <div class="flex items-center gap-2 p-2 rounded border border-outline-variant bg-surface-container-low/40">
      <span class="font-mono text-mono-sm text-on-surface">' + e.category + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">' + formatINRPnL(e.amount) + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">' + (e.shared ? 'shared' : 'not shared') + '</span>
      <button type="button" data-remove="overhead" data-idx="' + i + '" class="text-error hover:text-error-container p-1">\u00d7</button>
    </div>
  `).join('');

  // Sales
  const salesContainer = document.getElementById('prod-sales-list');
  salesContainer.innerHTML = state.productionState.sales.map((e, i) => `
    <div class="flex items-center gap-2 p-2 rounded border border-outline-variant bg-surface-container-low/40">
      <span class="font-mono text-mono-sm text-on-surface">' + e.customer + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">' + e.unitsSold + ' units @ ' + formatINRPnL(e.price) + '</span>
      <span class="font-mono text-mono-sm text-on-surface-variant">' + e.channel + '</span>
      <button type="button" data-remove="sale" data-idx="' + i + '" class="text-error hover:text-error-container p-1">\u00d7</button>
    </div>
  `).join('');

  // Wire remove buttons
  document.querySelectorAll('[data-remove="labour"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-idx'));
      state.productionState.labourEntries.splice(idx, 1);
      renderProductionLists();
    });
  });
  document.querySelectorAll('[data-remove="utility"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-idx'));
      state.productionState.utilityBills.splice(idx, 1);
      renderProductionLists();
    });
  });
  document.querySelectorAll('[data-remove="overhead"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-idx'));
      state.productionState.overheads.splice(idx, 1);
      renderProductionLists();
    });
  });
  document.querySelectorAll('[data-remove="sale"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-idx'));
      state.productionState.sales.splice(idx, 1);
      renderProductionLists();
    });
  });
}

function wireProductionAddButtons() {
  document.getElementById('add-material-btn').addEventListener('click', () => {
    const invInput = document.getElementById('prod-material-invoice');
    const amtInput = document.getElementById('prod-material-amount');
    const venInput = document.getElementById('prod-material-vendor');
    const invId = invInput.value.trim();
    const amount = parseFloat(amtInput.value);
    const vendor = venInput.value.trim() || 'Unknown Vendor';
    if (!invId || isNaN(amount)) return;
    if (state.productionState.materialLots.some(l => l.invoice_id === invId)) return;
    state.productionState.materialLots.push({ invoice_id: invId, amount, vendor });
    invInput.value = '';
    amtInput.value = '';
    venInput.value = '';
    renderProductionLists();
  });

  document.getElementById('add-labour-btn').addEventListener('click', () => {
    const team = document.getElementById('prod-labour-team').value.trim();
    const reg = parseFloat(document.getElementById('prod-labour-reg').value) || 0;
    const ot = parseFloat(document.getElementById('prod-labour-ot').value) || 0;
    const rate = parseFloat(document.getElementById('prod-labour-rate').value) || 0;
    if (!team) return;
    state.productionState.labourEntries.push({ team, regularHrs: reg, otHrs: ot, rate });
    document.getElementById('prod-labour-team').value = '';
    document.getElementById('prod-labour-reg').value = '';
    document.getElementById('prod-labour-ot').value = '';
    document.getElementById('prod-labour-rate').value = '';
    renderProductionLists();
  });

  document.getElementById('add-util-btn').addEventListener('click', () => {
    const type = document.getElementById('prod-util-type').value.trim();
    const units = parseFloat(document.getElementById('prod-util-units').value) || 0;
    const rate = parseFloat(document.getElementById('prod-util-rate').value) || 0;
    const fixed = parseFloat(document.getElementById('prod-util-fixed').value) || 0;
    if (!type) return;
    state.productionState.utilityBills.push({ type, units, rate, fixed, period: document.getElementById('prod-batch-date').value.slice(0, 7) });
    document.getElementById('prod-util-type').value = '';
    document.getElementById('prod-util-units').value = '';
    document.getElementById('prod-util-rate').value = '';
    document.getElementById('prod-util-fixed').value = '';
    renderProductionLists();
  });

  document.getElementById('add-oh-btn').addEventListener('click', () => {
    const category = document.getElementById('prod-oh-category').value.trim();
    const amount = parseFloat(document.getElementById('prod-oh-amount').value) || 0;
    const shared = document.getElementById('prod-oh-shared').checked;
    if (!category) return;
    state.productionState.overheads.push({ category, amount, shared });
    document.getElementById('prod-oh-category').value = '';
    document.getElementById('prod-oh-amount').value = '';
    document.getElementById('prod-oh-shared').checked = false;
    renderProductionLists();
  });

  document.getElementById('add-sale-btn').addEventListener('click', () => {
    const customer = document.getElementById('prod-sale-customer').value.trim();
    const units = parseFloat(document.getElementById('prod-sale-units').value) || 0;
    const price = parseFloat(document.getElementById('prod-sale-price').value) || 0;
    if (!customer) return;
    state.productionState.sales.push({ customer, unitsSold: units, price, channel: 'B2B', date: document.getElementById('prod-batch-date').value });
    document.getElementById('prod-sale-customer').value = '';
    document.getElementById('prod-sale-units').value = '';
    document.getElementById('prod-sale-price').value = '';
    renderProductionLists();
  });
}

// Demo batch loading functions
function loadDemoProductionBatch(batch) {
  document.getElementById('prod-batch-id').value = batch.batchId;
  document.getElementById('prod-product').value = batch.product;
  document.getElementById('prod-units-produced').value = batch.unitsProduced;
  document.getElementById('prod-units-defective').value = batch.unitsDefective;
  document.getElementById('prod-batch-date').value = batch.date;
  document.getElementById('prod-ot-multiplier').value = '1.5';

  state.productionState.materialLots = [...batch.materialLots];
  state.productionState.labourEntries = [...batch.labourEntries];
  state.productionState.utilityBills = [...batch.utilityBills];
  state.productionState.overheads = [...batch.overheads];
  state.productionState.sales = [...batch.sales];
  state.productionState.feedback = [...batch.feedback];

  renderProductionLists();

  // Update status pill
  const pill = document.getElementById('prod-batch-status-pill');
  pill.innerHTML = '<span class="material-symbols-outlined text-[14px] text-on-primary-container" aria-hidden="true">check_circle</span>Demo Loaded';
  pill.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-mono text-mono-sm';

  showToast(`Demo batch ${batch.batchId} loaded (${batch.unitsProduced} units, ${batch.materialLots.length} material lots)`);
}

// CSV parsing for production upload
function parseProductionCsvText(csvText) {
  const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  const headers = lines[0].split(',').map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    const obj = {};
    headers.forEach((h, i) => { obj[h] = cols[i] ?? ''; });
    return obj;
  });
  return rows;
}

async function handleProductionCsvFile(file) {
  const text = await file.text();
  const rows = parseProductionCsvText(text);
  if (!rows || rows.length === 0) {
    showToast('Could not parse rows from CSV file', 'error', 'text-error');
    return;
  }

  const batchId = document.getElementById('prod-batch-id').value.trim() || 'PB-CSV-001';
  const product = document.getElementById('prod-product').value.trim() || 'CSV Import';
  const unitsProduced = parseInt(document.getElementById('prod-units-produced').value) || 0;
  const unitsDefective = parseInt(document.getElementById('prod-units-defective').value) || 0;
  const batchDate = document.getElementById('prod-batch-date').value;

  const materialLots = [];
  const labourEntries = [];
  const utilityBills = [];
  const overheads = [];
  const sales = [];

  rows.forEach((r) => {
    const invId = r.invoice_id || r.invoice || r.material_invoice;
    const amount = parseFloat(r.amount || r.material_amount || r.cost || 0);
    const vendor = r.vendor || r.material_vendor || 'Unknown';

    if (invId && amount > 0) {
      materialLots.push({ invoice_id: invId, amount, vendor });
    } else if (r.type === 'labour' || (r.team && r.regular_hours !== undefined)) {
      labourEntries.push({
        team: r.team || 'Team',
        regularHrs: parseFloat(r.regular_hours || r.regular || 0),
        otHrs: parseFloat(r.overtime_hours || r.ot || 0),
        rate: parseFloat(r.rate || 0),
      });
    } else if (r.type === 'utility' || r.utility_type) {
      utilityBills.push({
        type: r.utility_type || r.type || 'Utility',
        units: parseFloat(r.units || 0),
        rate: parseFloat(r.rate || 0),
        fixed: parseFloat(r.fixed || r.fixed_charge || 0),
        period: r.period || batchDate.slice(0, 7),
      });
    } else if (r.type === 'overhead' || r.category) {
      overheads.push({ category: r.category || r.type || 'Overhead', amount: parseFloat(r.amount || 0), shared: false });
    } else if (r.type === 'sale' || r.customer) {
      sales.push({ customer: r.customer, unitsSold: parseFloat(r.units_sold || r.units || 0), price: parseFloat(r.price || 0), channel: r.channel || 'B2B', date: r.sale_date || batchDate });
    }
  });

  state.productionState.materialLots = materialLots;
  state.productionState.labourEntries = labourEntries;
  state.productionState.utilityBills = utilityBills;
  state.productionState.overheads = overheads;
  state.productionState.sales = sales;
  state.productionState.feedback = [];

  document.getElementById('prod-batch-id').value = batchId;
  document.getElementById('prod-product').value = product;
  document.getElementById('prod-units-produced').value = unitsProduced;
  document.getElementById('prod-units-defective').value = unitsDefective;
  document.getElementById('prod-batch-date').value = batchDate;

  renderProductionLists();
  showToast('Staged ' + rows.length + ' row(s) from ' + file.name);
}

// Submit production upload (stages batch locally + backend if available)
async function submitProductionUpload() {
  const batchId = document.getElementById('prod-batch-id').value.trim();
  const product = document.getElementById('prod-product').value.trim();
  const unitsProduced = parseInt(document.getElementById('prod-units-produced').value) || 0;
  const unitsDefective = parseInt(document.getElementById('prod-units-defective').value) || 0;
  const batchDate = document.getElementById('prod-batch-date').value;

  // Build local batch object
  const batch = {
    batchId,
    product,
    date: batchDate,
    unitsProduced,
    unitsDefective,
    materialLots: [...state.productionState.materialLots],
    labourEntries: [...state.productionState.labourEntries],
    utilityBills: [...state.productionState.utilityBills],
    overheads: [...state.productionState.overheads],
    sales: [...state.productionState.sales],
    feedback: [...state.productionState.feedback],
  };

  // Compute local P&L immediately (works without backend)
  state.productionPnL = computeLocalPnL(batch);
  state.productionFlags = state.productionPnL.flags;
  state.productionCurrentBatch = batch;

  // Try to send to backend if available
  if (state.backendAvailable) {
    try {
      const resp = await fetch('/api/production/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch_id: batchId,
          product,
          units_produced: unitsProduced,
          units_defective: unitsDefective,
          batch_date: batchDate,
          material_lots: batch.materialLots,
          labour_entries: batch.labourEntries.map(e => ({ team: e.team, regular_hours: e.regularHrs, overtime_hours: e.otHrs, rate: e.rate })),
          utility_bills: batch.utilityBills,
          overheads: batch.overheads,
          sales: batch.sales.map(s => ({ customer: s.customer, units_sold: s.unitsSold, price: s.price, sale_date: s.date, channel: s.channel })),
        }),
      });
      if (!resp.ok) {
        showToast('Backend rejected upload. Using local demo data.', 'warning', 'text-warning');
      }
    } catch {
      // Backend unreachable — continue with local data
    }
  }

  showToast('Production batch ' + batchId + ' staged locally.');
  navigateTo('production-audit');
}

// --- Production Audit ---

function buildProductionActivityLog(batch, pnl) {
  const entries = [
    {
      time: '11:13:02',
      icon: 'check_circle',
      color: 'text-clean',
      bg: 'bg-surface-container-low',
      html: 'Extractor parsed production batch <span class="font-mono text-mono-sm">' + batch.batchId + '</span> (' + batch.product + ').',
    },
    {
      time: '11:13:15',
      icon: 'calculate',
      color: 'text-on-surface',
      bg: 'bg-surface-container-low',
      html: 'Python sandbox computed material cost ' + formatINRPnL(pnl.materialCost) + ', labour ' + formatINRPnL(pnl.labourCost) + ', utility ' + formatINRPnL(pnl.utilityCost) + ', overheads ' + formatINRPnL(pnl.overheadCost) + '.',
    },
  ];

  if (pnl.flags.length > 0) {
    entries.push({
      time: '11:13:28',
      icon: 'warning',
      color: 'text-warning',
      bg: 'bg-warning-container border border-warning/30 text-on-warning-container',
      html: 'Production Auditor flagged ' + pnl.flags.length + ' anomaly(s) in labour/utility/overhead entries.',
    });
  }

  entries.push({
    time: '11:13:44',
    icon: 'policy',
    color: 'text-primary',
    bg: 'bg-surface-container-low',
    html: 'Cost breakdown: total cost ' + formatINRPnL(pnl.totalCost) + ', good units ' + pnl.goodUnits + ', cost per good unit ' + formatINRPnL(pnl.costPerGoodUnit) + '.',
  });

  entries.push({
    time: '11:13:50',
    icon: 'pending_actions',
    color: 'text-on-surface',
    bg: 'bg-surface-container-low',
    html: 'Production audit paused at Human Tool Approval Gate — ' + (pnl.isLoss ? 'LOSS' : 'PROFIT') + ' of ' + formatSignedINR(pnl.netProfit) + ' (' + pnl.marginPct.toFixed(2) + '% margin).',
  });

  return entries;
}

function renderProductionAuditView() {
  const batch = state.productionCurrentBatch;
  const pnl = state.productionPnL;
  if (!batch || !pnl) return;

  // Header
  document.getElementById('prod-audit-batch-id').textContent = 'Batch #' + batch.batchId;
  document.getElementById('prod-audit-product').textContent = batch.product;

  // Activity log
  const logList = document.getElementById('prod-audit-activity-log');
  logList.innerHTML = '';
  const entries = buildProductionActivityLog(batch, pnl);

  // Anomaly flags
  const flagList = document.getElementById('prod-audit-flag-list');
  document.getElementById('prod-audit-flag-count').textContent = pnl.flags.length + ' flag' + (pnl.flags.length !== 1 ? 's' : '');
  if (pnl.flags.length === 0) {
    flagList.innerHTML = '<li class="p-3 rounded-md bg-clean-container/40 border border-outline-variant font-body text-body-sm text-on-surface-variant">No production anomalies detected.</li>';
  } else {
    flagList.innerHTML = pnl.flags.map(f => `
      <li class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-mono-xs text-on-surface-variant">' + f.source + '</span>
            <span class="font-label text-label-xs text-error bg-error-container/40 text-on-error-container px-2 py-0.5 rounded">' + f.flag + '</span>
          </div>
          <p class="font-body text-body-sm text-on-surface">' + f.evidence + '</p>
        </div>
      </li>
    `).join('');
  }

  // Simulate staged animation like invoice audit
  const schedule = [
    { ms: 300, pct: 25, logIdx: 0 },
    { ms: 800, pct: 50, logIdx: 1 },
    { ms: 1400, pct: 75, logIdx: pnl.flags.length > 0 ? 2 : 3 },
    { ms: 2000, pct: 100, logIdx: pnl.flags.length > 0 ? 3 : 4 },
  ];

  schedule.forEach((step) => {
    const t = setTimeout(() => {
      document.getElementById('prod-audit-progress').style.width = step.pct + '%';
      document.getElementById('prod-audit-progress-pct').textContent = step.pct + '%';
      if (entries[step.logIdx]) {
        const li = document.createElement('li');
        li.className = 'log-entry-enter flex items-start gap-3 p-3 rounded-md ' + entries[step.logIdx].bg;
        li.innerHTML = `
          <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0 mt-0.5">' + entries[step.logIdx].time + '</span>
          <span class="material-symbols-outlined text-[18px] ' + entries[step.logIdx].color + ' shrink-0 mt-0.5" aria-hidden="true">' + entries[step.logIdx].icon + '</span>
          <p class="font-body text-body-md text-on-surface">' + entries[step.logIdx].html + '</p>
        `;
        logList.appendChild(li);
        logList.scrollTop = logList.scrollHeight;
      }
      if (step.pct === 100) {
        document.getElementById('prod-audit-skeleton').hidden = true;
        document.getElementById('prod-audit-progress-bar').className = 'h-full bg-clean rounded-full transition-all duration-300';
      }
    }, step.ms);
    state.productionTimeouts.push(t);
  });
}

// --- Production Approval ---

function renderProductionApprovalView() {
  const batch = state.productionCurrentBatch;
  const pnl = state.productionPnL;
  if (!batch || !pnl) return;

  document.getElementById('prod-approval-batch-id').textContent = 'Batch #' + batch.batchId;
  document.getElementById('prod-approval-product').textContent = batch.product;

  const container = document.getElementById('prod-approval-summary-cards');
  container.innerHTML = `
    <article class="stagger-card stagger-1 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Material Cost</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">' + formatINRPnL(pnl.materialCost) + '</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface-variant shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">attach_money</span>
      </span>
    </article>
    <article class="stagger-card stagger-2 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Labour Cost</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">' + formatINRPnL(pnl.labourCost) + '</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface-variant shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">people</span>
      </span>
    </article>
    <article class="stagger-card stagger-3 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Utility + Overheads</span>
        <p class="font-title text-title-lg text-on-surface tabular-nums">' + formatINRPnL(pnl.utilityCost + pnl.overheadCost) + '</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-low text-on-surface-variant shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">lightning_bolt</span>
      </span>
    </article>
    <article class="stagger-card stagger-4 h-full bg-surface-card rounded-lg border border-outline-variant p-5 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="font-label text-label-md text-on-surface-variant">Net Profit / Loss</span>
        <p class="font-title text-title-lg ' + (pnl.isLoss ? 'text-error' : 'text-clean') + ' tabular-nums">' + formatSignedINR(pnl.netProfit) + '</p>
      </div>
      <span class="inline-flex items-center justify-center w-9 h-9 rounded-full ' + (pnl.isLoss ? 'bg-error-container text-on-error-container' : 'bg-clean-container text-on-clean-container') + ' shrink-0">
        <span class="material-symbols-outlined text-[20px]" aria-hidden="true">' + (pnl.isLoss ? 'trending_down' : 'trending_up') + '</span>
      </span>
    </article>
  `;

  const list = document.getElementById('prod-approval-list');
  list.innerHTML = `
    <li class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
      <div class="flex items-center justify-between gap-2">
        <span class="font-body text-body-sm text-on-surface">Approve production costs for batch <span class="font-mono text-mono-sm">' + batch.batchId + '</span>?</span>
        <span class="font-mono text-mono-sm text-on-surface-variant">Status: STAGED \u2192 APPROVED</span>
      </div>
      <p class="font-body text-body-sm text-on-surface-variant mt-1">Only approved batches proceed to the P&amp;L report.</p>
    </li>
  `;
}

async function submitProductionApproval(approve) {
  const batchId = state.productionCurrentBatch.batchId;

  // Try backend if available
  if (state.backendAvailable) {
    try {
      const resp = await fetch('/api/production/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batch_id: batchId, approve_costs: approve }),
      });
      if (!resp.ok) throw new Error('Approval failed');
      const data = await resp.json();
      showToast(data.message);
    } catch {
      showToast('Backend unreachable. Continuing locally.', 'warning', 'text-warning');
    }
  } else {
    showToast('Production costs ' + (approve ? 'approved' : 'rejected') + ' locally.');
  }

  if (approve) {
    navigateTo('production-report');
  } else {
    navigateTo('production-upload');
  }
}

// --- Production Report ---

function renderProductionReportView() {
  const pnl = state.productionPnL;
  const batch = state.productionCurrentBatch;
  if (!pnl || !batch) return;

  // Metric cards
  document.getElementById('prod-report-batch-id').textContent = 'Batch #' + batch.batchId;
  document.getElementById('prod-report-product').textContent = batch.product;

  const container = document.getElementById('prod-report-metric-cards');
  container.innerHTML = `
    <article class="stagger-card stagger-1 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Total Revenue</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-clean-container text-on-clean-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">attach_money</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-on-surface tabular-nums">' + formatINRPnL(pnl.revenue) + '</p>
      <span class="font-body text-body-sm text-on-surface-variant">Across ' + batch.sales.length + ' sale(s)</span>
    </article>
    <article class="stagger-card stagger-2 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Total Cost</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warning-container text-on-warning-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">paid</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile text-on-surface tabular-nums">' + formatINRPnL(pnl.totalCost) + '</p>
      <span class="font-body text-body-sm text-on-surface-variant">Material + labour + utility + overheads</span>
    </article>
    <article class="stagger-card stagger-3 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Net Profit / Loss</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full ' + (pnl.isLoss ? 'bg-error-container text-on-error-container' : 'bg-clean-container text-on-clean-container') + '">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">' + (pnl.isLoss ? 'trending_down' : 'trending_up') + '</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile ' + (pnl.isLoss ? 'text-error' : 'text-clean') + ' tabular-nums">' + formatSignedINR(pnl.netProfit) + '</p>
      <span class="font-body text-body-sm text-on-surface-variant">' + (pnl.isLoss ? 'Loss' : 'Profit') + '</span>
    </article>
    <article class="stagger-card stagger-4 h-full bg-surface-card rounded-lg border border-outline-variant p-6 shadow-[0_2px_10px_rgba(31,47,87,0.05)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between">
        <span class="font-label text-label-md text-on-surface-variant">Margin %</span>
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary-container">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">show_chart</span>
        </span>
      </div>
      <p class="font-headline text-display-lg-mobile ' + marginColor(pnl.marginPct) + ' tabular-nums">' + pnl.marginPct.toFixed(2) + '%</p>
      <span class="font-body text-body-sm text-on-surface-variant">Net profit \u00f7 revenue \u00d7 100</span>
    </article>
  `;

  // Batch detail table
  const tbody = document.getElementById('prod-report-batch-tbody');
  tbody.innerHTML = `
    <tr class="hover:bg-surface-container-low/60 transition-colors">
      <td class="px-5 py-3 font-mono text-mono-md text-on-surface whitespace-nowrap">' + pnl.batchId + '</td>
      <td class="px-5 py-3 font-body text-body-md text-on-surface">' + pnl.product + '</td>
      <td class="px-5 py-3 text-right font-body text-body-md tabular-nums text-on-surface whitespace-nowrap">' + formatINRPnL(pnl.revenue) + '</td>
      <td class="px-5 py-3 text-right font-body text-body-md tabular-nums text-on-surface whitespace-nowrap">' + formatINRPnL(pnl.totalCost) + '</td>
      <td class="px-5 py-3 text-right font-body text-body-md ' + (pnl.isLoss ? 'text-error' : 'text-clean') + ' tabular-nums whitespace-nowrap">' + formatSignedINR(pnl.netProfit) + '</td>
      <td class="px-5 py-3 text-right font-body text-body-md ' + marginColor(pnl.marginPct) + ' tabular-nums whitespace-nowrap">' + pnl.marginPct.toFixed(2) + '%</td>
      <td class="px-5 py-3 font-mono text-mono-sm text-on-surface-variant">APPROVED</td>
      <td class="px-5 py-3">' + resultBadge(pnl.isLoss, pnl.netProfit) + '</td>
    </tr>
  `;

  // Cost breakdown detail
  const detailContainer = document.getElementById('prod-report-cost-breakdown');
  detailContainer.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Material Cost</span>
        <p class="font-title text-title-sm text-on-surface tabular-nums">' + formatINRPnL(pnl.materialCost) + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Labour Cost</span>
        <p class="font-title text-title-sm text-on-surface tabular-nums">' + formatINRPnL(pnl.labourCost) + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Utility Cost</span>
        <p class="font-title text-title-sm text-on-surface tabular-nums">' + formatINRPnL(pnl.utilityCost) + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Overhead Cost</span>
        <p class="font-title text-title-sm text-on-surface tabular-nums">' + formatINRPnL(pnl.overheadCost) + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Good Units</span>
        <p class="font-title text-title-sm text-on-surface tabular-nums">' + pnl.goodUnits + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Cost per Good Unit</span>
        <p class="font-title text-title-sm text-on-surface tabular-nums">' + formatINRPnL(pnl.costPerGoodUnit) + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">Gross Profit</span>
        <p class="font-title text-title-sm ' + (pnl.grossProfit < 0 ? 'text-error' : 'text-clean') + ' tabular-nums">' + formatSignedINR(pnl.grossProfit) + '</p>
      </article>
      <article class="p-3 rounded-md border border-outline-variant bg-surface-container-low/40">
        <span class="font-label text-label-sm text-on-surface-variant">OT Multiplier</span>
        <p class="font-title text-title-sm text-on-source tabular-nums">' + pnl.overtimeMultiplier + '\u00d7</p>
      </article>
    </div>
  `;
}

// ============================================================================
async function checkBackend() {
  const badge = document.getElementById('backend-status-badge');
  try {
    const resp = await fetch('/api/health');
    if (resp.ok) {
      state.backendAvailable = true;
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-clean"></span>Python Audit Engine Connected`;
      await refreshVendorsFromBackend();
      return;
    }
  } catch {
    // Static mode
  }
  state.backendAvailable = false;
  badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-primary"></span>Standalone Interactive Mode`;
}

function init() {
  lottieController.initWidget();
  checkBackend();

  // Top nav buttons
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav');
      if ((target === 'audit' || target === 'approval' || target === 'report' || target === 'pnl' || target === 'production-upload' || target === 'production-audit' || target === 'production-approval' || target === 'production-report') && state.invoices.length === 0) {
        loadDemoBatch(false);
      }
      if (target === 'audit') {
        startAuditFlow();
      } else {
        navigateTo(target);
      }
    });
  });

  // Upload actions
  document.getElementById('load-demo-btn').addEventListener('click', () => loadDemoBatch(true));
  document.getElementById('load-workspace-csv-btn').addEventListener('click', () => loadWorkspaceCsv(true));

  const fileInput = document.getElementById('csv-file-input');
  const dropzone = document.getElementById('dropzone');

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleCustomFile(fileInput.files[0]);
    }
  });

  ['dragenter', 'dragover'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('dropzone-active');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dropzone-active');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleCustomFile(file);
  });

  document.getElementById('run-audit-btn').addEventListener('click', () => {
    if (!state.stagedMode || state.invoices.length === 0) {
      document.getElementById('upload-error').hidden = false;
      return;
    }
    startAuditFlow();
  });

  // Audit -> Approval
  document.getElementById('inspect-approval-btn').addEventListener('click', () => completeAuditImmediately());

  // Approval Modal
  document.getElementById('open-confirm-modal').addEventListener('click', openConfirmModal);
  document.getElementById('close-confirm-modal').addEventListener('click', () => document.getElementById('confirm-dialog').close());
  document.getElementById('cancel-confirm-modal').addEventListener('click', () => document.getElementById('confirm-dialog').close());
  document.getElementById('execute-confirm-modal').addEventListener('click', () => executeConfirmedActions());

  // CFO Report buttons
  document.getElementById('download-csv-btn').addEventListener('click', downloadAuditCsv);
  document.getElementById('run-next-batch-btn').addEventListener('click', () => navigateTo('upload'));

  // Vendor memory back button
  document.getElementById('back-to-queue-btn').addEventListener('click', () => {
    if (state.invoices.length === 0) loadDemoBatch(false);
    navigateTo('approval');
  });

  // P&L back button
  const backToReportBtn = document.getElementById('back-to-report-btn');
  if (backToReportBtn) {
    backToReportBtn.addEventListener('click', () => navigateTo('report'));
  }

  // Production lifecycle buttons
  const backToPnlBtn = document.getElementById('back-to-pnl-btn');
  if (backToPnlBtn) {
    backToPnlBtn.addEventListener('click', () => navigateTo('pnl'));
  }

  const backToUploadBtn = document.getElementById('back-to-upload-btn');
  if (backToUploadBtn) {
    backToUploadBtn.addEventListener('click', () => navigateTo('production-upload'));
  }

  const backToReportBtn2 = document.getElementById('back-to-report-btn2');
  if (backToReportBtn2) {
    backToReportBtn2.addEventListener('click', () => navigateTo('report'));
  }

  document.getElementById('run-production-upload-btn')?.addEventListener('click', submitProductionUpload);
  document.getElementById('load-demo-pb-1-btn')?.addEventListener('click', () => loadDemoProductionBatch(DEMO_PRODUCTION_BATCH));
  document.getElementById('load-demo-pb-2-btn')?.addEventListener('click', () => loadDemoProductionBatch(DEMO_PRODUCTION_BATCH_2));
  document.getElementById('load-demo-pb-3-btn')?.addEventListener('click', () => loadDemoProductionBatch(DEMO_PRODUCTION_BATCH_3));
  document.getElementById('run-production-approve-btn')?.addEventListener('click', () => navigateTo('production-approval'));
  document.getElementById('prod-approve-reject-btn')?.addEventListener('click', () => submitProductionApproval(false));
  document.getElementById('prod-approve-accept-btn')?.addEventListener('click', () => submitProductionApproval(true));
  document.getElementById('prod-report-next-batch-btn')?.addEventListener('click', () => navigateTo('upload'));

  // Production CSV file upload
  const prodCsvInput = document.getElementById('prod-csv-file-input');
  if (prodCsvInput) {
    prodCsvInput.addEventListener('change', () => {
      if (prodCsvInput.files && prodCsvInput.files.length > 0) {
        handleProductionCsvFile(prodCsvInput.files[0]);
      }
    });
  }

  const prodDropzone = document.getElementById('prod-csv-dropzone');
  if (prodDropzone) {
    ['dragenter', 'dragover'].forEach((ev) => {
      prodDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        prodDropzone.classList.add('dropzone-active');
      });
    });
    ['dragleave', 'drop'].forEach((ev) => {
      prodDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        prodDropzone.classList.remove('dropzone-active');
      });
    });
    prodDropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleProductionCsvFile(file);
    });
  }

  // Spotlight modal
  document.getElementById('open-spotlight-btn').addEventListener('click', openSpotlight);
  document.getElementById('close-spotlight-modal').addEventListener('click', closeSpotlight);
  document.getElementById('lottie-spotlight-dialog').addEventListener('cancel', (e) => {
    e.preventDefault();
    closeSpotlight();
  });

  // Toast close
  document.getElementById('toast-close').addEventListener('click', () => {
    document.getElementById('toast-container').hidden = true;
  });
}

document.addEventListener('DOMContentLoaded', init);
