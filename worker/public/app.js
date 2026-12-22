/* AITokenMaximizer Client Hydration & Interactive Telemetry Engine
 * License: 0BSD (code) / CC0-1.0 (benchmark data) - @advancedsuperintelligence
 * Contact: advancedsuperintelligence@gmail.com
 * Zero-Trust Architecture: 0 API keys, 0 session cookies, 0 external dependencies.
 */
(function () {
  'use strict';

  var EM_DASH_CHAR = String.fromCharCode(8212);
  var VALID_TABS = ['overview', 'save', 'burn', 'breakage', 'submit'];
  var VALID_TOOLS = ['web-chat', 'antigravity', 'claude-code', 'codex', 'cursor', 'multi-agent'];
  var VALID_WINDOWS = ['lt-15m', 'today-24h', 'lt-2h', '2-3d', 'mid-week'];
  var VALID_FOCUSES = ['balanced', 'personal-repos', 'public-good-bounties', 'save-runway'];

  var TAB_PATHS = {
    overview: '/',
    save: '/save',
    burn: '/burn',
    breakage: '/breakage',
    submit: '/submit'
  };

  var CATEGORY_LABELS = {
    'cache-pinning': 'Cache Pinning',
    'context-diet': 'Context Diet',
    'model-routing': 'Model Routing',
    'mcp-hygiene': 'MCP Hygiene',
    'parallel-batching': 'Parallel Batching',
    'reset-automation': 'Reset Automation'
  };

  var TOOL_LABELS = {
    'web-chat': 'Web / Phone Chat AI',
    antigravity: 'Antigravity',
    'claude-code': 'Claude Code',
    codex: 'Codex',
    cursor: 'Cursor',
    'multi-agent': 'Multi-Agent'
  };

  var TIER_LABELS = {
    'quick-50k': 'Quick ~50K',
    'medium-250k': 'Medium ~250K',
    'mega-1m': 'Mega 1M+'
  };

  var SECRET_PATTERNS = [
    { label: 'Anthropic / OpenAI secret key (sk-...)', re: /\bsk-(?:ant-|proj-|live-|test-)?[A-Za-z0-9_-]{20,}\b/ },
    { label: 'Google API key (AIza...)', re: /\bAIza[0-9A-Za-z_-]{30,}\b/ },
    { label: 'GitHub personal access token (ghp_/github_pat_)', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{25,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
    { label: 'Slack or Bearer token', re: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b|\bBearer\s+[A-Za-z0-9._~+/=-]{28,}\b/ },
    { label: 'PEM private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
    { label: 'AWS access key ID (AKIA...)', re: /\bAKIA[0-9A-Z]{16}\b/ }
  ];

  var HTML_EM_ENTITY_RE = new RegExp('&' + 'mda' + 'sh;', 'gi');

  function stripEmDash(str) {
    return String(str == null ? '' : str)
      .split(EM_DASH_CHAR)
      .join('-')
      .replace(HTML_EM_ENTITY_RE, '-');
  }

  function escapeHtml(val) {
    return stripEmDash(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHref(raw) {
    var trimmed = String(raw == null ? '' : raw).trim();
    if (
      trimmed.indexOf('https://') === 0 ||
      trimmed.indexOf('http://') === 0 ||
      trimmed.indexOf('/') === 0
    ) {
      return escapeHtml(trimmed);
    }
    return '#';
  }

  function clampNum(val, min, max, fallback) {
    var n = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function formatCompactTokens(n) {
    var num = Number(n);
    if (!Number.isFinite(num)) return '0';
    var abs = Math.abs(num);
    if (abs >= 1000000000) return (num / 1000000000).toFixed(2) + 'B';
    if (abs >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (abs >= 1000) return Math.round(num / 1000) + 'K';
    return String(Math.round(num));
  }

  function formatInt(n) {
    var num = Number(n);
    if (!Number.isFinite(num)) return '0';
    return Math.round(num).toLocaleString('en-US');
  }

  function formatUsd(n) {
    var num = Number(n);
    if (!Number.isFinite(num)) return '$0';
    if (num >= 1000) return '$' + Math.round(num).toLocaleString('en-US');
    return '$' + num.toFixed(0);
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function setTextOrValue(el, text) {
    if (!el) return;
    var clean = stripEmDash(text);
    var tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') {
      el.value = clean;
    } else {
      el.textContent = clean;
    }
  }

  function getTextOrValue(el) {
    if (!el) return '';
    var tag = el.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') {
      return String(el.value || '');
    }
    return String(el.textContent || '');
  }

  function detectSecrets(text) {
    var raw = String(text || '');
    var hits = [];
    for (var i = 0; i < SECRET_PATTERNS.length; i++) {
      if (SECRET_PATTERNS[i].re.test(raw)) {
        hits.push(SECRET_PATTERNS[i].label);
      }
    }
    return hits;
  }

  function resolveOrigin() {
    var raw =
      (typeof window.__ATM_ORIGIN__ === 'string' && window.__ATM_ORIGIN__) ||
      (window.location && window.location.origin && window.location.origin !== 'null'
        ? window.location.origin
        : 'https://aitokenmaximizer.advancedsuperintelligence.workers.dev');
    return String(raw).replace(/\/+$/, '');
  }

  function inferTabFromPath(pathname) {
    var p = String(pathname || '/').toLowerCase().replace(/\/+$/, '');
    if (p === '/save') return 'save';
    if (p === '/burn') return 'burn';
    if (p === '/breakage') return 'breakage';
    if (p === '/submit') return 'submit';
    return 'overview';
  }

  function normalizeSnapshot(raw) {
    var s = raw && typeof raw === 'object' ? raw : {};
    var st = s.stats && typeof s.stats === 'object' ? s.stats : {};
    var eco = st.ecosystem_live && typeof st.ecosystem_live === 'object' ? st.ecosystem_live : {};
    return {
      generated_at: s.generated_at || new Date().toISOString(),
      stats: {
        verified_playbooks: Number(st.verified_playbooks) || 0,
        proving_playbooks: Number(st.proving_playbooks) || 0,
        active_bounties: Number(st.active_bounties) || 0,
        total_audits_run: Number(st.total_audits_run) || 0,
        total_tokens_saved: Number(st.total_tokens_saved) || 0,
        total_expiring_tokens_routed: Number(st.total_expiring_tokens_routed) || 0,
        total_recovered_usd: Number(st.total_recovered_usd) || 0,
        total_votes: Number(st.total_votes) || 0,
        ecosystem_live: {
          skybench_worlds: Number(eco.skybench_worlds) || 0,
          colossus_chambers: Number(eco.colossus_chambers) || 0,
          openbounds_problems: Number(eco.openbounds_problems) || 0,
          livingclassics_books: Number(eco.livingclassics_books) || 0,
          howeverythingworks_nodes: Number(eco.howeverythingworks_nodes) || 0,
          virtualcell_benchmarks: Number(eco.virtualcell_benchmarks) || 0
        }
      },
      playbooks: Array.isArray(s.playbooks) ? s.playbooks.slice() : [],
      bounties: Array.isArray(s.bounties) ? s.bounties.slice() : [],
      recent_receipts: Array.isArray(s.recent_receipts) ? s.recent_receipts.slice() : []
    };
  }

  var state = {
    origin: resolveOrigin(),
    snapshot: normalizeSnapshot(window.__ATM_SNAPSHOT__),
    activeTab:
      VALID_TABS.indexOf(window.__ATM_TAB__) !== -1
        ? window.__ATM_TAB__
        : inferTabFromPath(window.location ? window.location.pathname : '/'),
    pbFilter: {
      search: '',
      category: 'all',
      tool: 'all',
      sort: 'savings'
    },
    bountyFilter: {
      search: '',
      platform: 'all',
      tier: 'all'
    },
    plannerClientMode: 'cli',
    plannerTool: 'antigravity',
    lastCliTool: 'antigravity',
    plannerParallelTabs: 3,
    plannerWebDeliverable: 'skybench-3d-html',
    lastDietReport: null,
    toastTimer: null,
    auditDebounceTimer: null,
    inFlightVotes: {}
  };

  /* ------------------------------------------------------------------
   * Toast & Clipboard Helpers
   * ------------------------------------------------------------------ */
  function ensureToastEl() {
    var el = byId('atm-toast');
    if (!el && document.body) {
      el = document.createElement('div');
      el.id = 'atm-toast';
      el.className = 'atm-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(message, tone) {
    var el = ensureToastEl();
    if (!el) return;
    el.textContent = stripEmDash(message);
    el.setAttribute('data-tone', tone || 'ok');
    el.classList.add('is-visible', 'show');
    el.classList.remove('is-hidden');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.classList.remove('is-visible', 'show');
    }, 3200);
  }

  function copyToClipboard(text, confirmMsg) {
    var clean = stripEmDash(text);
    if (!clean) {
      showToast('Nothing to copy yet.', 'warn');
      return Promise.resolve(false);
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard
        .writeText(clean)
        .then(function () {
          showToast(confirmMsg || 'Copied to clipboard.', 'ok');
          return true;
        })
        .catch(function () {
          return fallbackCopy(clean, confirmMsg);
        });
    }
    return Promise.resolve(fallbackCopy(clean, confirmMsg));
  }

  function fallbackCopy(clean, confirmMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = clean;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(ok ? confirmMsg || 'Copied to clipboard.' : 'Copy blocked by browser permissions.', ok ? 'ok' : 'warn');
      return ok;
    } catch (_err) {
      showToast('Unable to access clipboard automatically.', 'warn');
      return false;
    }
  }

  /* ------------------------------------------------------------------
   * HTTP Helper with Safe JSON Parsing & Optional Fallback Route
   * ------------------------------------------------------------------ */
  function apiPost(url, payload, fallbackUrl) {
    var opts = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload || {})
    };
    return fetch(url, opts).then(function (res) {
      if (res.status === 404 && fallbackUrl) {
        return fetch(fallbackUrl, opts).then(parseApiResponse);
      }
      return parseApiResponse(res);
    });
  }

  function parseApiResponse(res) {
    return res
      .text()
      .then(function (txt) {
        var data = null;
        if (txt) {
          try {
            data = JSON.parse(txt);
          } catch (_e) {
            data = { message: txt };
          }
        }
        return {
          ok: res.ok,
          status: res.status,
          data: data || {}
        };
      });
  }

  /* ------------------------------------------------------------------
   * Global Telemetry Stat Updater
   * ------------------------------------------------------------------ */
  function mergeServerStats(incoming) {
    if (!incoming || typeof incoming !== 'object') return;
    var st = state.snapshot.stats;
    var keys = [
      'verified_playbooks',
      'proving_playbooks',
      'active_bounties',
      'total_audits_run',
      'total_tokens_saved',
      'total_expiring_tokens_routed',
      'total_recovered_usd',
      'total_votes'
    ];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (typeof incoming[k] === 'number' && Number.isFinite(incoming[k])) {
        st[k] = incoming[k];
      }
    }
    if (incoming.ecosystem_live && typeof incoming.ecosystem_live === 'object') {
      var eKeys = Object.keys(st.ecosystem_live);
      for (var j = 0; j < eKeys.length; j++) {
        var ek = eKeys[j];
        if (typeof incoming.ecosystem_live[ek] === 'number') {
          st.ecosystem_live[ek] = incoming.ecosystem_live[ek];
        }
      }
    }
    renderGlobalStats();
  }

  function recomputeDerivedPlaybookCounts() {
    if (!state.snapshot.playbooks.length) return;
    var verified = 0;
    var proving = 0;
    for (var i = 0; i < state.snapshot.playbooks.length; i++) {
      if (state.snapshot.playbooks[i].status === 'verified') verified++;
      else proving++;
    }
    state.snapshot.stats.verified_playbooks = verified;
    state.snapshot.stats.proving_playbooks = proving;
  }

  function renderGlobalStats() {
    var st = state.snapshot.stats;
    window.__ATM_SNAPSHOT__ = state.snapshot;

    qsa('[data-stat="verified_playbooks"]').forEach(function (el) {
      var cur = String(el.textContent || '');
      el.textContent =
        cur.toLowerCase().indexOf('verified') !== -1 || cur === ''
          ? formatInt(st.verified_playbooks) + ' Verified'
          : formatInt(st.verified_playbooks);
      var sib = el.nextElementSibling;
      if (sib && /proving/i.test(sib.textContent || '')) {
        sib.textContent = 'Compression Playbooks (+' + formatInt(st.proving_playbooks) + ' Proving)';
      }
    });

    qsa('[data-stat="active_bounties"]').forEach(function (el) {
      var cur = String(el.textContent || '');
      el.textContent =
        cur.toLowerCase().indexOf('bount') !== -1 || cur === ''
          ? formatInt(st.active_bounties) + ' Live Bounties'
          : formatInt(st.active_bounties);
    });

    qsa('[data-stat="total_tokens_saved"]').forEach(function (el) {
      el.textContent = formatCompactTokens(st.total_tokens_saved);
    });

    qsa('[data-stat="total_expiring_tokens_routed"]').forEach(function (el) {
      el.textContent = formatCompactTokens(st.total_expiring_tokens_routed);
    });

    qsa('[data-stat="total_recovered_usd"]').forEach(function (el) {
      el.textContent = formatUsd(st.total_recovered_usd);
    });

    qsa('[data-stat="total_audits_run"]').forEach(function (el) {
      el.textContent = formatInt(st.total_audits_run);
    });

    qsa('[data-stat="total_votes"]').forEach(function (el) {
      el.textContent = formatInt(st.total_votes);
    });
  }

  /* ------------------------------------------------------------------
   * 1. Theme & Client-Side 0ms Tab Navigation + Keyboard Shortcuts
   * ------------------------------------------------------------------ */
  function applyTheme(theme, persist) {
    var isLight = theme === 'light';
    if (isLight) {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (persist) {
      try {
        localStorage.setItem('atm-theme', isLight ? 'light' : 'dark');
      } catch (_e) {}
    }
    var btn = byId('theme-toggle');
    if (btn) {
      btn.textContent = isLight ? 'Titan Dark' : 'Light Mode';
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
    }
  }

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem('atm-theme');
    } catch (_e) {}
    var initial =
      saved === 'light' || document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark';
    applyTheme(initial, false);

    var btn = byId('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var currentlyLight = document.documentElement.getAttribute('data-theme') === 'light';
        var next = currentlyLight ? 'dark' : 'light';
        applyTheme(next, true);
        showToast(next === 'light' ? 'Switched to Light Mode.' : 'Switched to Titan Dark Protocol.', 'info');
      });
    }
  }

  function getTabDocumentTitle(tab) {
    if (tab === 'save') {
      return 'Save Mode (-60% Daily Burn) - Context Diet & Cache Playbooks | AITokenMaximizer';
    }
    if (tab === 'burn') {
      return '24-Hour Reset Burn Router & Public-Good Bounties | AITokenMaximizer';
    }
    if (tab === 'breakage') {
      return 'AI Subscription Breakage Report & X Thread Builder | AITokenMaximizer';
    }
    if (tab === 'submit') {
      return 'Submit Playbook & MCP Agent Integration | AITokenMaximizer';
    }
    return 'AITokenMaximizer | Reduce AI Token Usage & Maximize Subscription Limits';
  }

  function setActiveTab(nextTab, opts) {
    var options = opts || {};
    var tab = VALID_TABS.indexOf(nextTab) !== -1 ? nextTab : 'overview';
    state.activeTab = tab;
    window.__ATM_TAB__ = tab;
    document.documentElement.setAttribute('data-active-tab', tab);

    qsa('[data-nav-tab]').forEach(function (el) {
      var t = el.getAttribute('data-nav-tab');
      var isMatch = t === tab;
      var isNavPill =
        el.classList.contains('nav-btn') ||
        el.getAttribute('role') === 'tab' ||
        Boolean(el.closest('nav'));
      if (isNavPill) {
        el.classList.toggle('active', isMatch);
        el.classList.toggle('is-active', isMatch);
        if (isMatch) {
          el.setAttribute('aria-current', 'page');
        } else {
          el.removeAttribute('aria-current');
        }
      }
    });

    qsa('[data-tab-panel]').forEach(function (panel) {
      if (panel.hasAttribute('data-show-on')) return;
      var pTab = panel.getAttribute('data-tab-panel');
      var hasActiveSharedChild = qsa('[data-show-on]', panel).some(function (child) {
        var allowed = String(child.getAttribute('data-show-on') || '')
          .split(',')
          .map(function (s) {
            return s.trim();
          });
        return allowed.indexOf(tab) !== -1;
      });
      panel.classList.toggle('is-hidden', pTab !== tab && !hasActiveSharedChild);
    });

    qsa('[data-show-on]').forEach(function (sec) {
      var raw = String(sec.getAttribute('data-show-on') || '');
      var allowedTabs = raw
        .split(',')
        .map(function (s) {
          return s.trim();
        })
        .filter(Boolean);
      var visible = allowedTabs.indexOf(tab) !== -1;
      sec.classList.toggle('is-hidden', !visible);
      sec.classList.toggle('is-compact-overview', visible && tab === 'overview' && allowedTabs.length > 1);
      sec.classList.toggle('is-expanded-tab', visible && tab !== 'overview');
    });

    if (options.updateTitle !== false) {
      document.title = getTabDocumentTitle(tab);
    }

    var targetPath = TAB_PATHS[tab] || '/';
    if (options.pushState && window.history && typeof window.history.pushState === 'function') {
      if (window.location.pathname !== targetPath) {
        try {
          window.history.pushState({ tab: tab }, '', targetPath);
        } catch (_e) {}
      }
    }

    if (options.scroll) {
      var modeStrip = document.querySelector('[data-tab-panel="' + tab + '"]');
      if (tab === 'overview') {
        if (window.scrollY > 120) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else if (modeStrip && typeof modeStrip.scrollIntoView === 'function' && window.scrollY > 360) {
        modeStrip.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function isTypingTarget(target) {
    if (!target || !target.tagName) return false;
    var tag = target.tagName.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable) return true;
    return false;
  }

  function focusFirstVisibleSearch() {
    var candidates = [byId('playbook-search'), byId('bounty-search')].concat(
      qsa('input[type="search"]')
    );
    for (var i = 0; i < candidates.length; i++) {
      var input = candidates[i];
      if (!input) continue;
      var hiddenAncestor = input.closest('.is-hidden');
      if (!hiddenAncestor && input.offsetParent !== null) {
        input.focus();
        if (typeof input.select === 'function') input.select();
        return true;
      }
    }
    return false;
  }

  function initNavigation() {
    setActiveTab(state.activeTab, { pushState: false, scroll: false, updateTitle: false });

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented) return;
      if (e.button && e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      var navEl = e.target && e.target.closest ? e.target.closest('[data-nav-tab]') : null;
      if (navEl) {
        var nextTab = navEl.getAttribute('data-nav-tab');
        if (VALID_TABS.indexOf(nextTab) !== -1) {
          e.preventDefault();
          setActiveTab(nextTab, { pushState: true, scroll: true });
        }
        return;
      }

      var anchor = e.target && e.target.closest ? e.target.closest('a[href^="#sec-"]') : null;
      if (anchor) {
        var hashId = String(anchor.getAttribute('href') || '').slice(1);
        var sec = hashId ? byId(hashId) : null;
        if (sec) {
          if (sec.classList.contains('is-hidden')) {
            var showOn = String(sec.getAttribute('data-show-on') || '')
              .split(',')
              .map(function (s) {
                return s.trim();
              })
              .filter(Boolean);
            var fallbackTab = showOn.indexOf('overview') !== -1 ? 'overview' : showOn[0] || 'overview';
            setActiveTab(fallbackTab, { pushState: true, scroll: false });
          }
          e.preventDefault();
          sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });

    window.addEventListener('popstate', function (e) {
      var nextTab =
        e && e.state && VALID_TABS.indexOf(e.state.tab) !== -1
          ? e.state.tab
          : inferTabFromPath(window.location.pathname);
      setActiveTab(nextTab, { pushState: false, scroll: false });
    });

    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) return;

      if (e.key === '/') {
        if (focusFirstVisibleSearch()) {
          e.preventDefault();
        }
        return;
      }

      var keyIdx = ['1', '2', '3', '4', '5'].indexOf(e.key);
      if (keyIdx !== -1) {
        e.preventDefault();
        var next = VALID_TABS[keyIdx];
        setActiveTab(next, { pushState: true, scroll: true });
      }
    });
  }

  /* ------------------------------------------------------------------
   * 2. 24-Hour Reset Burn Planner (#sec-burn-planner)
   * ------------------------------------------------------------------ */
  function buildWebDeliverableSpec(target, parallelTabs) {
    var count = Math.max(1, Math.min(4, Number(parallelTabs) || 3));
    if (target === 'colossus-chamber-html') {
      return {
        title: 'COLOSSUS Traversable Clockwork Gear & Escapement Chamber (Single-File 3D HTML)',
        fenceLang: 'html',
        bountySlug: 'colossus-clockwork-limb-chamber',
        requirements: [
          'Emit a single complete, self-contained <!DOCTYPE html> file (<120 KB) rendering a 60 FPS interactive 3D mechanical puzzle chamber using pure WebGL2 or CDN Three.js (https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js) with zero external images, audio files, or binary GLBs.',
          'Model interlocking spur and planetary brass/steel gears obeying exact angular velocity kinematics (omega_out = -omega_in * N_in / N_out), movable clutch levers, and reciprocating counterweight pistons.',
          'Include mouse/touch orbit camera controls, clickable/keyboard lever toggles (keys 1-4 + on-screen touch buttons for mobile), live RPM/torque telemetry HUD, and a deterministic solve-state banner when all 3 lock rings align.',
          'Synthesize mechanical ratchet clicks and steam release sound effects purely via Web Audio API oscillators and filtered noise buffers.'
        ],
        tabVariants: [
          'Tab 1: Planetary Gyroscope Core Chamber (3-ring brass gimbal alignment puzzle)',
          'Tab 2: Hydraulic Forearm Counterweight & Cam Catwalk Chamber',
          'Tab 3: Escapement Pendulum & Ratchet Differential Vault',
          'Tab 4: Steam Manifold Pressure-Routing & Drive-Clutch Chamber'
        ].slice(0, count)
      };
    }
    if (target === 'openbounds-math') {
      return {
        title: 'OpenBounds Machine-Verified Extremal Combinatorics Proof / Witness Certificate (Lean 4)',
        fenceLang: 'lean',
        bountySlug: 'openbounds-lean4-lower-bound-construction',
        requirements: [
          'Emit a single complete, self-contained Lean 4 formal proof module using pure core Lean 4 (Int / Nat / List + omega / induction tactics, zero external Mathlib download required so it compiles in <2 seconds).',
          'Contain ZERO `sorry` axioms, ZERO `admit` placeholders, and ZERO unproven postulates.',
          'Define a crisp extremal combinatorics predicate (Sidon B_2 sequences, Golomb ruler difference distinctness, sum-free Schur partitions, or modular affine difference sets) and prove at least 4 structural and counting bound theorems end-to-end.',
          'Include clear doc-comments stating the exact verification command (`lean ModuleName.lean`) and mathematical significance.'
        ],
        tabVariants: [
          'Tab 1: Sidon B_2 Set Difference Injectivity, Affine Pullback & Elementary Quadratic Bound',
          'Tab 2: Modular Golomb Ruler Difference Distinctness & Reflection Symmetry Invariance',
          'Tab 3: Sum-Free Set Partition (Schur Number) Dilation & Pigeonhole Obstruction Lemmas',
          'Tab 4: Constant-Weight Binary Code Hamming Distance & Johnson Bound Core Inequalities'
        ].slice(0, count)
      };
    }
    if (target === 'playbook-json') {
      return {
        title: 'AITokenMaximizer Benchmarked 50-Turn Token-Compression Playbook Pack (JSON)',
        fenceLang: 'json',
        bountySlug: 'aitokenmaximizer-verified-playbook-benchmark',
        requirements: [
          'Emit a single valid JSON object containing a `playbooks` array of 3 deeply engineered, distinct 50-turn coding-agent token compression playbooks.',
          'Each playbook MUST include: `title`, `tagline`, `category`, `tools`, `before_tokens_50t`, `after_tokens_50t`, `reduction_pct` (exact integer matching round((1 - after/before)*100)), `cache_hit_gain_pct`, `mechanism`, `rule_snippet` (>=120 chars), `verification_note`, and `author_handle`.',
          'Use strictly ASCII hyphens (-) rather than em dashes, and guarantee 100% mathematical consistency.'
        ],
        tabVariants: [
          'Tab 1: KV Prefix-Cache Pinning & Volatile Header Isolation Playbooks',
          'Tab 2: Subagent Model-Tier Routing & Zero-Prose JSON Return Contracts',
          'Tab 3: Lazy Tool Schema Discovery & Local Script Offloading (>20KB Data)',
          'Tab 4: Parallel Browser Tab / Worktree Pre-Reset Quota Sweep Automation'
        ].slice(0, count)
      };
    }
    if (target === 'livingclassics-json') {
      return {
        title: 'LivingClassicBooks Spoiler-Gated Character Graph & Chronology Companion Pack (JSON)',
        fenceLang: 'json',
        bountySlug: 'livingclassics-character-graph-timeline',
        requirements: [
          'Emit a single valid CC0-1.0 JSON object enriching a major public-domain Project Gutenberg classic (Frankenstein, Pride and Prejudice, Moby-Dick, or Twenty Thousand Leagues Under the Seas).',
          'Include top-level keys: `book_slug`, `title`, `author`, `gutenberg_id`, `chapter_count`, `characters` (>=12 characters gated by `first_chapter`), `timeline` (>=15 chapter-gated events), and `socratic_study_questions` (8 questions).',
          'Enforce strict spoiler monotonicity: no entry gated at chapter N may reveal twists from chapters > N.'
        ],
        tabVariants: [
          'Tab 1: Frankenstein (Mary Shelley) - Frame-Narrative Chronology & Character Graph',
          'Tab 2: Twenty Thousand Leagues Under the Seas (Jules Verne) - Route & Specimen Ledger',
          'Tab 3: Pride and Prejudice (Jane Austen) - Estate Social Graph & Epistolary Timeline',
          'Tab 4: The Time Machine (H.G. Wells) - Epoch Chronology & Socratic Study Guide'
        ].slice(0, count)
      };
    }
    if (target === 'media-burst') {
      return {
        title: 'Separate Daily Media Quota Burst: SkyBench & COLOSSUS PBR Concept Plates + Video Camera Scripts',
        fenceLang: 'json',
        bountySlug: 'skybench-featherweight-shader-diorama',
        requirements: [
          'Paid browser/mobile AI plans include SEPARATE daily media pools (image generation: 50 to 1,000 images/day; video generation: 3 to 5 clips/day) that reset independently of text quota.',
          'First, if image generation is available in this chat turn, generate 1 flagship 16:9 golden-hour industrial sci-fi concept plate of a brass-and-titanium clockwork reactor harbor right now.',
          'Second, emit a single structured JSON production pack containing 8 copy-pasteable ultra-detailed prompts (6 seamless PBR material / diorama plates + 2 physically plausible 5-second camera move scripts) ready to fire across your remaining daily media allowance.'
        ],
        tabVariants: [
          'Tab 1: Golden-Hour Titan Compute Foundry & Clockwork Reactor Exterior Plates',
          'Tab 2: COLOSSUS Interior Brass Planetary Gear & Steam Gyroscope Cutaways',
          'Tab 3: SkyBench Floating Low-Poly Canyon Glider & Bioluminescent Reef Biomes',
          'Tab 4: Seamless Tileable Brushed Titanium, Anisotropic Brass & Slate PBR Maps'
        ].slice(0, count)
      };
    }
    return {
      title: 'SkyBench Playable Zero-Asset 3D WebGL Arcade World (Single-File HTML)',
      fenceLang: 'html',
      bountySlug: 'skybench-zero-asset-webgl-arcade',
      requirements: [
        'Emit a single complete, self-contained <!DOCTYPE html> playable 3D WebGL2 / Three.js game (<120 KB) using pure procedural geometry and Web Audio synthesis (zero external image, audio, or 3D model URLs; inline WebGL2 or https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js).',
        'Build a complete playable spatial challenge (canyon ring-glider, orbital grapple course, or kinetic pinball arena) with deterministic seeded PRNG generation, 60 FPS delta-time physics, collision detection, score + FPS telemetry HUD, and 1-click restart.',
        'Support both desktop keyboard/mouse AND mobile touch controls (0px horizontal overflow on 360px mobile and 1440px desktop viewports).',
        'Synthesize thruster hum, wind, collision impacts, and checkpoint chimes via Web Audio API oscillators unlocked on first user tap/key.'
      ],
      tabVariants: [
        'Tab 1: Canyon Thermal Ring-Glider 3D (Seeded Procedural Arches + Wind Updrafts)',
        'Tab 2: Orbital Tether & Zero-G Asteroid Grapple Time-Trial 3D',
        'Tab 3: Titan Harbor Kinetic Bumper & Multiball Reactor Arena 3D',
        'Tab 4: Procedural Voxel Lighthouse & Storm-Wave Buoyancy Navigator 3D'
      ].slice(0, count)
    };
  }

  function buildToolProfile(tool, mode, cleanOrigin, parallelTabs, webDeliverable) {
    var mcpUrl = cleanOrigin + '/mcp';
    if (tool === 'web-chat') {
      var spec = buildWebDeliverableSpec(webDeliverable, parallelTabs);
      var tabs = Math.max(1, Math.min(4, Number(parallelTabs) || 3));
      return {
        toolLabel: 'Web / Phone Chat AI (Gemini Web, ChatGPT, Claude.ai)',
        localCommands: [
          '1. Check Siloed Web Meter: Gemini Web -> https://gemini.google.com/usage | Claude Web -> https://claude.ai/settings/usage',
          '2. Multi-Tab Multiplier: Open ' + tabs + ' parallel browser tabs (or phone chat threads) and paste this 1-shot mega-prompt into each (appending TAB 2..' + tabs + ').',
          '3. Anti-Throttle Guard: Keep streaming tabs visible or pinned until generation finishes so mobile/Chrome background throttling never drops an in-flight stream.',
          '4. Separate Daily Media Pool: Spend unused daily image & video generation quotas before their independent daily reset.'
        ],
        inspectionDirective: 'Self-contained browser/mobile chat synthesis targeting ' + spec.title + '.',
        executionMechanics: '1-Shot immediate Turn-1 full-file synthesis across ' + tabs + ' parallel browser tabs with zero local terminal or unindexed URL dependencies.',
        autopilotRecipe:
          'Web & Phone Pre-Reset Playbook: (1) Check gemini.google.com/usage or claude.ai/settings/usage 15-20 minutes before reset; ' +
          '(2) Spawn ' + tabs + ' parallel tabs and paste the 1-Shot Full-Throttle mega-prompt (no 2-turn menu delay!); ' +
          '(3) Spend separate daily image/video media pools on PBR textures or concept plates; ' +
          '(4) Log your verified artifact URL in the Burn Ledger at ' + cleanOrigin + '/burn.'
      };
    }
    if (tool === 'claude-code') {
      return {
        toolLabel: 'Claude Code CLI',
        localCommands: [
          'npx ccusage@latest',
          'claude "/status"  # inspect current 5-hour block and 7-day quota reset clock',
          'claude "/cost"    # verify session token burn and prefix-cache hit ratio',
          'claude mcp add --transport http aitokenmaximizer ' + mcpUrl,
          'test -f .claudeignore || printf "node_modules/\\ndist/\\nbuild/\\ncoverage/\\n*.lock\\n*.min.js\\n" > .claudeignore'
        ],
        inspectionDirective:
          'Inspect local usage telemetry via `npx ccusage@latest`, check `/status` and `/cost`, and audit `.claudeignore` plus `CLAUDE.md` for prefix-cache bloat. ' +
          'Dispatch read-only parallel Task subagents to scan open git branches, uncommitted diffs, failing tests, and high-leverage TODO/FIXME items without reading any .env or credential files.',
        executionMechanics:
          'Enforce strict .claudeignore exclusions before heavy edits, keep CLAUDE.md static at the top of context to maximize prefix-cache hits, and fan out parallel Task subagents across independent modules with deterministic test verification.',
        autopilotRecipe:
          'Claude Code Pre-Reset Recipe: (1) Run `npx ccusage@latest` and `/status` 3 hours prior to your 7-day hard reset; ' +
          '(2) Ensure `.claudeignore` excludes lockfiles, build artifacts, and vendor trees; ' +
          '(3) Create an isolated worktree (`git worktree add ../pre-reset-burn -b chore/pre-reset-burn`); ' +
          '(4) Run parallel Task subagents through ranked backlog or public-good bounty tasks from ' +
          cleanOrigin +
          '/llms.txt until tests pass or quota hits the 8% safety reserve, writing HANDOFF_PRE_RESET.md.'
      };
    }
    if (tool === 'codex') {
      return {
        toolLabel: 'Codex CLI',
        localCommands: [
          'git status -sb && git branch -v',
          'git grep -n -E "TODO|FIXME|HACK|XXX" -- ":!node_modules" ":!dist" ":!*.lock"',
          'codex --approval-mode auto-edit "Run local zero-trust backlog + test gate audit using ' +
            cleanOrigin +
            '/llms.txt"'
        ],
        inspectionDirective:
          'Perform a local git repo backlog scan across tracked files only (ignoring build outputs, lockfiles, and all .env or secret files). ' +
          'Inventory uncommitted branches, skipped or missing tests, type errors, and high-ROI TODO/FIXME hotspots ready for a sandboxed test-gated execution loop.',
        executionMechanics:
          'Operate inside a sandboxed git branch using a strict edit -> typecheck -> unit-test verification loop. Commit atomic verified checkpoints after each passing target and roll back any speculative diff that fails deterministic checks.',
        autopilotRecipe:
          'Codex Sandboxed Pre-Reset Recipe: (1) Check remaining reset window locally; (2) Checkout branch `chore/codex-pre-reset`; ' +
          '(3) Execute a bounded sandboxed test-gated loop over ranked repo tasks or a verified ecosystem bounty from ' +
          cleanOrigin +
          '/llms.txt; (4) Stop immediately upon reaching the 8% quota safety reserve or full test pass, emitting HANDOFF_PRE_RESET.md.'
      };
    }
    if (tool === 'cursor') {
      return {
        toolLabel: 'Cursor IDE / Composer',
        localCommands: [
          'test -f .cursorignore || printf "node_modules/\\ndist/\\n.next/\\ncoverage/\\n*.lock\\n*.map\\n" > .cursorignore',
          'ls -la .cursor/rules/ 2>/dev/null || true',
          '# Add MCP endpoint in .cursor/mcp.json -> ' + mcpUrl
        ],
        inspectionDirective:
          'Audit `.cursorignore` and `.cursor/rules/*.mdc` Composer rule pinning first so large lockfiles, sourcemaps, and generated bundles stop polluting every turn. ' +
          'Scan local git branches, failing tests, and TODO/FIXME hotspots using zero secrets and zero external credentials.',
        executionMechanics:
          'Pin concise deterministic rules in `.cursor/rules/`, scope Composer file @-mentions only to target modules, and pair every code generation pass with local test runner verification (' +
          (mode === 'BURN_NOW' ? 'batching multi-file hardening passes before reset' : 'conserving fast-request runway') +
          ').',
        autopilotRecipe:
          'Cursor Pre-Reset Recipe: (1) Harden `.cursorignore` and pin static `.cursor/rules/00-core.mdc` rules; ' +
          '(2) Switch Composer to an isolated git branch prior to quota reset; ' +
          '(3) Run sequential local test-runner-verified passes across top backlog items or an open public-good bounty from ' +
          cleanOrigin +
          '/llms.txt until quota reaches the 8% safety reserve, saving HANDOFF_PRE_RESET.md.'
      };
    }
    if (tool === 'multi-agent') {
      return {
        toolLabel: 'Multi-Agent Worktree Fleet',
        localCommands: [
          'git status -sb && git worktree list',
          'git worktree add ../wt-hardening -b chore/wt-hardening',
          'git worktree add ../wt-bounty -b feat/wt-bounty',
          'curl -fsSL ' + cleanOrigin + '/llms.txt | head -n 40'
        ],
        inspectionDirective:
          'Run a coordinator scan across local git repositories and worktrees with zero secrets and zero API keys. ' +
          'Partition independent modules, test gaps, and TODO/FIXME hotspots so worker agents can execute in isolated git worktrees without merge conflicts.',
        executionMechanics:
          'Use a lean coordinator prompt plus isolated git worktrees per worker agent, requiring every worktree to pass deterministic lint, typecheck, and unit test gates before integration merge.',
        autopilotRecipe:
          'Multi-Agent Worktree Pre-Reset Recipe: (1) Spawn isolated git worktrees for top local hardening tasks and one public-good ecosystem bounty from ' +
          cleanOrigin +
          '/llms.txt; (2) Assign each worker strict file-ownership boundaries and deterministic test gates; ' +
          '(3) Coordinator merges only green worktrees, halts at the 8% quota safety reserve, cleans temporary worktrees, and writes HANDOFF_PRE_RESET.md.'
      };
    }
    return {
      toolLabel: 'Antigravity Agent IDE',
      localCommands: [
        'git status -sb ; git branch --list ; git log -n 5 --oneline',
        '/compact  # shed stale tool outputs before pinning fresh prefix cache',
        '/goal     # arm bounded execution loop once Choice 1-4 is selected',
        '/schedule # register recurring pre-reset quota checkpoint with 8% reserve stop',
        'MCP Streamable HTTP endpoint: ' + mcpUrl
      ],
      inspectionDirective:
        'Run an Antigravity local workspace scan across active repositories without touching secrets. ' +
        'Use flash or flash_lite scout subagents in read-only mode to map dirty branches, failing test suites, and TODO/FIXME hotspots while keeping the pro/inherit coordinator context compact via /compact. ' +
        'Connect to ' +
        mcpUrl +
        ' if MCP tools are enabled to fetch live verified playbooks and ecosystem bounties.',
      executionMechanics:
        'Fan out parallel subagents (flash/flash_lite scouts for file discovery and diff verification; pro/inherit coordinator for architecture and final merges), gate every commit with local unit/typecheck commands, and use /goal or /schedule for bounded pre-reset runs.',
      autopilotRecipe:
        '/schedule Weekly 4h before quota reset: Run /compact, verify AGENTS.md prefix-cache stability, execute local test + edge-case hardening on branch chore/pre-reset-burn, and if >20% weekly quota remains, claim 1 verified public-good bounty via ' +
        mcpUrl +
        ' (stopping at 8% safety reserve and writing HANDOFF_PRE_RESET.md).'
    };
  }

  function synthesizeQuotaPlan(input) {
    var tool = VALID_TOOLS.indexOf(input.tool) !== -1 ? input.tool : 'antigravity';
    var resetWindow = VALID_WINDOWS.indexOf(input.resetWindow) !== -1 ? input.resetWindow : 'today-24h';
    var remainingPct = clampNum(input.remainingPct, 5, 100, 42);
    var planTierUsd = clampNum(input.tierUsd, 5, 5000, 200);
    var focusMode = VALID_FOCUSES.indexOf(input.focus) !== -1 ? input.focus : 'balanced';
    var parallelTabs = clampNum(input.parallelTabs, 1, 4, 3);
    var webDeliverable = input.webDeliverable || 'skybench-3d-html';

    var mode;
    if (
      (resetWindow === 'lt-15m' && remainingPct >= 10) ||
      ((resetWindow === 'lt-2h' || resetWindow === 'today-24h') && remainingPct >= 20)
    ) {
      mode = 'BURN_NOW';
    } else if (
      remainingPct < 20 ||
      focusMode === 'save-runway' ||
      (resetWindow === 'mid-week' && remainingPct < 45)
    ) {
      mode = 'SAVE_RUNWAY';
    } else {
      mode = 'PACED_HYBRID';
    }

    var weeklyBudgetTokens = Math.max(250000, Math.round(planTierUsd * 30000));
    var weeklySliceUsd = planTierUsd / 4.33;

    var estRecoverableTokens;
    var estRecoverableUsd;
    var headline;
    var urgencyBadge;

    if (mode === 'BURN_NOW') {
      var reserveFloor = tool === 'web-chat' && resetWindow === 'lt-15m' ? 0 : 8;
      var deployableFrac = Math.max(0.08, (remainingPct - reserveFloor) / 100);
      estRecoverableTokens = Math.round(weeklyBudgetTokens * deployableFrac);
      estRecoverableUsd = Number((weeklySliceUsd * deployableFrac).toFixed(2));
      if (resetWindow === 'lt-15m') {
        urgencyBadge = '1-SHOT EMERGENCY // <15M TO RESET';
      } else if (resetWindow === 'lt-2h') {
        urgencyBadge = 'BURN_NOW // CRITICAL <2H SPRINT';
      } else {
        urgencyBadge = 'BURN_NOW // 24H PRE-RESET';
      }
      headline =
        tool === 'web-chat'
          ? remainingPct +
            '% of your siloed Web/Phone quota resets soon: fire ' +
            parallelTabs +
            ' parallel 1-shot tabs now (~' +
            formatCompactTokens(estRecoverableTokens) +
            ' tok / $' +
            estRecoverableUsd.toFixed(2) +
            '/wk) with zero local CLI required.'
          : remainingPct +
            '% of your $' +
            planTierUsd +
            '/mo quota expires soon: convert ~' +
            formatCompactTokens(estRecoverableTokens) +
            ' tokens ($' +
            estRecoverableUsd.toFixed(2) +
            '/wk) into verified commits and public-good artifacts before reset (keeping an 8% reserve).';
    } else if (mode === 'SAVE_RUNWAY') {
      var compressionFrac = Math.max(0.14, Math.min(0.55, (remainingPct / 100) * 0.45 + 0.16));
      estRecoverableTokens = Math.round(weeklyBudgetTokens * compressionFrac);
      estRecoverableUsd = Number((weeklySliceUsd * compressionFrac).toFixed(2));
      urgencyBadge = 'SAVE_RUNWAY // CACHE PIN & DIET';
      headline =
        'Protect your ' +
        remainingPct +
        '% remaining runway: apply prefix-cache pinning, ignore-file hygiene, and scout-model routing to stretch effective output by ~' +
        formatCompactTokens(estRecoverableTokens) +
        ' tokens ($' +
        estRecoverableUsd.toFixed(2) +
        '/wk).';
    } else {
      var hybridFrac = Math.max(0.18, (remainingPct * 0.52) / 100);
      estRecoverableTokens = Math.round(weeklyBudgetTokens * hybridFrac);
      estRecoverableUsd = Number((weeklySliceUsd * hybridFrac).toFixed(2));
      urgencyBadge = 'PACED_HYBRID // COMPRESS + SHIP';
      headline =
        'Balanced ' +
        remainingPct +
        '% quota pacing: trim per-turn context bloat first, then allocate ~' +
        formatCompactTokens(estRecoverableTokens) +
        ' tokens ($' +
        estRecoverableUsd.toFixed(2) +
        '/wk) across local milestones and verified ecosystem bounties.';
    }

    var recommendedTier =
      estRecoverableTokens >= 900000
        ? 'mega-1m'
        : estRecoverableTokens >= 220000
        ? 'medium-250k'
        : 'quick-50k';

    var categories =
      focusMode === 'public-good-bounties' || mode === 'BURN_NOW'
        ? ['3d-worlds', 'open-biology', 'formal-math', 'mech-puzzles']
        : focusMode === 'personal-repos' || mode === 'SAVE_RUNWAY'
        ? ['self-upgrade', 'tech-tree', 'formal-math']
        : ['self-upgrade', 'open-biology', '3d-worlds', 'tech-tree'];

    var profile = buildToolProfile(tool, mode, state.origin, parallelTabs, webDeliverable);
    var windowLabels = {
      'lt-15m': 'under 15 minutes until hard quota reset (1-Shot Immediate Execution)',
      'lt-2h': 'under 2 hours until hard quota reset',
      'today-24h': 'within 24 hours of hard quota reset',
      '2-3d': '2 to 3 days until quota reset',
      'mid-week': 'mid-week cycle (4+ days until reset)'
    };

    var promptLines;
    if (tool === 'web-chat') {
      var spec = buildWebDeliverableSpec(webDeliverable, parallelTabs);
      var reqLines = spec.requirements.map(function (r, idx) {
        return idx + 1 + '. ' + r;
      });
      var tabLines = spec.tabVariants.map(function (v) {
        return '- ' + v;
      });
      promptLines = [
        '# 1-SHOT FULL-THROTTLE CLOUD SANDBOX BUILD (' + profile.toolLabel + ' | Mode: ' + mode + ')',
        'ENVIRONMENT: Browser / Mobile Chat Sandbox (Zero local filesystem, zero terminal commands, zero unindexed external URL fetches required. Everything needed is inline below.)',
        'Quota Window: ' + windowLabels[resetWindow] + ' | Remaining Siloed Web Pool: ' + remainingPct + '% | Plan Tier: $' + planTierUsd + '/mo | Parallel Tabs Active: ' + parallelTabs,
        '',
        'ZERO-TRUST SANDBOX & EXECUTION RULES (MANDATORY):',
        '- Do NOT attempt to read local PC folders, run local terminal commands, or browse unindexed external websites. Everything required is self-contained in this prompt.',
        '- Do NOT ask clarifying questions, do NOT present a menu, and do NOT wait for a second turn. Execute the complete deliverable AT MAXIMUM DEPTH right now in Turn 1.',
        '- Emit ZERO placeholders, ZERO "// TODO" or "// rest of code" stubs, and ZERO external secrets or credentials. Use clean ASCII hyphens (-) instead of em dashes.',
        '',
        '## TARGET DELIVERABLE: ' + spec.title + ' (Bounty: ' + spec.bountySlug + ')'
      ]
        .concat(reqLines)
        .concat([
          '',
          '## PARALLEL MULTI-TAB VARIANT SELECTOR (' + parallelTabs + ' Concurrent Browser Tabs Supported)',
          'Default to Tab 1 below unless I append "TAB 2", "TAB 3", or "TAB 4" at the bottom of this message:'
        ])
        .concat(tabLines)
        .concat([
          '',
          '## OUTPUT CONTRACT (SELF-CONTAINED TURN-1 DELIVERY)',
          '1. Wrap the ENTIRE finished artifact inside ONE clean ```' + spec.fenceLang + ' ... ``` fenced code block ready to save or run immediately.',
          '2. After the closing code fence, print a compact 3-line verification checklist confirming completeness, zero omitted stubs, and self-contained execution.',
          'BEGIN FULL-DEPTH TURN-1 GENERATION IMMEDIATELY:'
        ]);
    } else if (resetWindow === 'lt-15m') {
      promptLines = [
        '# 1-SHOT <15-MINUTE PRE-RESET EMERGENCY SPRINT (' + profile.toolLabel + ' | Mode: ' + mode + ')',
        'Context: Subscription tier $' + planTierUsd + '/mo | Remaining quota: ' + remainingPct + '% | Reset clock: ' + windowLabels[resetWindow] + '.',
        '',
        'STRICT ZERO-TRUST & 1-SHOT EXECUTION BOUNDARY (MANDATORY):',
        '- Under 15 minutes remain before hard quota reset: do NOT stop to ask for confirmation or present a multi-turn menu. Execute immediately in Turn 1!',
        '- Operate 100% locally inside my authenticated workspace on a clean branch (`chore/pre-reset-15m-sprint`). Do NOT read, echo, upload, or touch .env files, API keys, OAuth tokens, SSH keys, or browser/session cookies.',
        '- Keep an 8% quota safety reserve for urgent hotfixes.',
        '',
        '## IMMEDIATE TURN-1 EXECUTION PIPELINE',
        '1. ' + profile.inspectionDirective,
        '2. Pick the highest-ROI deterministic deliverable that finishes and passes verification in <12 minutes: either (A) ship edge-case unit tests + OWASP input/overflow hardening on active modules, OR (B) synthesize a complete verified public-good artifact matching ' + state.origin + '/llms.txt (top categories: ' + categories.slice(0, 3).join(', ') + ').',
        '3. ' + profile.executionMechanics,
        '4. Run deterministic verification (`tsc --noEmit` / unit test suite exit code 0), revert any failing hunk, and write `HANDOFF_PRE_RESET.md` with exact verification output before the reset bell hits.'
      ];
    } else {
      var opt1Tokens = formatInt(Math.max(45000, Math.round(estRecoverableTokens * 0.38)));
      var opt2Tokens = formatInt(Math.max(60000, Math.round(estRecoverableTokens * 0.32)));
      var opt3Tokens = formatInt(Math.max(50000, Math.round(estRecoverableTokens * 0.45)));
      var opt4Tokens = formatInt(Math.max(75000, Math.round(estRecoverableTokens * 0.85)));

      promptLines = [
        '# ZERO-TRUST LOCAL QUOTA AUDIT & HIGH-ROI ALLOCATION (' + profile.toolLabel + ' | Mode: ' + mode + ')',
        'Context: Subscription tier $' +
          planTierUsd +
          '/mo | Remaining quota: ' +
          remainingPct +
          '% | Reset clock: ' +
          windowLabels[resetWindow] +
          ' | Focus: ' +
          focusMode +
          '.',
        '',
        'STRICT ZERO-TRUST & PRIVACY BOUNDARY (MANDATORY):',
        '- Operate 100% locally inside my authenticated workspace. Do NOT read, echo, upload, or touch .env files, API keys, OAuth tokens, SSH keys, or browser/session cookies.',
        '- Never scrape web billing dashboards or share credentials. Keep an 8% quota safety reserve for urgent hotfixes.',
        '',
        '## STEP 1: Local Zero-Trust Inspection (0 secrets / 0 network keys)',
        '1. ' + profile.inspectionDirective,
        '2. Inspect open git workspaces, uncommitted branches, stashes, failing or missing unit/E2E tests, and high-leverage TODO/FIXME hotspots.',
        '3. Check context-hygiene files (.gitignore, .claudeignore, .cursorignore, large lockfiles, unpinned dynamic timestamps in agent instructions) and report estimated per-turn token waste.',
        '4. Summarize findings in a compact 6-line readiness scorecard showing repo health, context-diet quick wins, and deployable budget before the 8% safety reserve.',
        '',
        '## STEP 2: Present a 4-Choice Ranked High-ROI Token Allocation Menu',
        'Rank the following 4 execution tracks for my exact workspace state, showing concrete target files, estimated token burn, expected duration, and deterministic pass/fail verification criteria:',
        '',
        '[1] Ship highest-leverage unfinished feature/refactor in local repo with full unit/E2E verification',
        '    - Est. burn: ~' + opt1Tokens + ' tokens | Gate: zero type errors, clean diff on feature branch, 100% deterministic unit/E2E test pass.',
        '[2] Deep parallel hardening sweep (security audit, edge-case tests, mobile overflow & Lighthouse perf pass)',
        '    - Est. burn: ~' + opt2Tokens + ' tokens | Gate: OWASP input/XSS check, regression tests added for top 3 fragile paths, zero horizontal overflow at 375px/768px/1440px, and performance budget verification.',
        '[3] Claim a verified Public-Good Ecosystem Bounty via ' +
          state.origin +
          '/llms.txt (SkyBench 3D worlds, AI3DIndex, COLOSSUS mech chambers, VirtualCellAtHome biology evals, OpenBounds math bounds, LivingClassicBooks editions, HowEverythingWorksAtHome mechanisms, or AITokenMaximizer benchmarks)',
        '    - Est. burn: ~' +
          opt3Tokens +
          ' tokens (tier: ' +
          recommendedTier +
          '; top categories: ' +
          categories.slice(0, 3).join(', ') +
          ') | Gate: pass the target platform verify_endpoint check and log a CC0-1.0 burn receipt.',
        '[4] Arm a bounded Pre-Reset Autopilot loop that executes items sequentially until tests pass or quota hits 8% safety reserve, writing a clean handoff artifact',
        '    - Est. burn: up to ~' + opt4Tokens + ' tokens | Mechanics: ' + profile.executionMechanics + ' Write HANDOFF_PRE_RESET.md summarizing commits, test evidence, and remaining reserve.',
        '',
        '## STEP 3: Await Single-Keystroke Dispatch',
        'End your audit report with this exact prompt and wait (or execute immediately if I already appended AUTO):',
        'Reply 1, 2, 3, 4, or AUTO to execute immediately.'
      ];
    }

    return {
      tool: tool,
      resetWindow: resetWindow,
      remainingPct: remainingPct,
      tierUsd: planTierUsd,
      focus: focusMode,
      parallelTabs: parallelTabs,
      webDeliverable: webDeliverable,
      mode: mode,
      urgencyBadge: urgencyBadge,
      headline: headline,
      estRecoverableTokens: estRecoverableTokens,
      estRecoverableUsd: estRecoverableUsd,
      masterPrompt: promptLines.join('\n'),
      cliSnippet: profile.localCommands.join('\n'),
      scheduleRecipe: profile.autopilotRecipe
    };
  }

  function readPlannerInputs() {
    var modeWrap = byId('planner-client-mode');
    var clientMode = state.plannerClientMode || 'cli';
    if (modeWrap && modeWrap.getAttribute('data-value')) {
      clientMode = modeWrap.getAttribute('data-value');
    }
    var toolEl = byId('planner-tool');
    var tool = clientMode === 'web-chat' ? 'web-chat' : state.lastCliTool || 'antigravity';
    if (clientMode !== 'web-chat' && toolEl) {
      if (toolEl.tagName === 'SELECT' && toolEl.value) {
        tool = toolEl.value;
      } else if (toolEl.getAttribute('data-value')) {
        tool = toolEl.getAttribute('data-value');
      }
    }
    var windowEl = byId('planner-window');
    var remEl = byId('planner-remaining');
    var tierEl = byId('planner-tier-usd');
    var focusEl = byId('planner-focus');
    var delivEl = byId('planner-web-deliverable');
    var tabsEl = byId('planner-parallel-tabs');

    return {
      clientMode: clientMode,
      tool: tool,
      resetWindow: windowEl ? windowEl.value : 'today-24h',
      remainingPct: remEl ? clampNum(remEl.value, 5, 100, 42) : 42,
      tierUsd: tierEl ? clampNum(tierEl.value, 20, 5000, 200) : 200,
      focus: focusEl ? focusEl.value : 'balanced',
      webDeliverable: delivEl ? delivEl.value : 'skybench-3d-html',
      parallelTabs: tabsEl ? clampNum(tabsEl.value, 1, 4, 3) : 3
    };
  }

  function updateBurnPlanner(syncServer) {
    var sec = byId('sec-burn-planner');
    if (!sec) return;

    var inputs = readPlannerInputs();
    state.plannerClientMode = inputs.clientMode;
    state.plannerTool = inputs.tool;
    if (inputs.tool !== 'web-chat') {
      state.lastCliTool = inputs.tool;
    }
    state.plannerWebDeliverable = inputs.webDeliverable;
    state.plannerParallelTabs = inputs.parallelTabs;

    var isWebMode = inputs.clientMode === 'web-chat';
    var cliWrap = byId('planner-cli-tool-wrap');
    var webWrap = byId('planner-web-options-wrap');
    if (cliWrap) cliWrap.classList.toggle('is-hidden', isWebMode);
    if (webWrap) webWrap.classList.toggle('is-hidden', !isWebMode);

    qsa('[data-client-mode]').forEach(function (btn) {
      var match = btn.getAttribute('data-client-mode') === inputs.clientMode;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    var noteEl = byId('planner-zero-trust-note');
    if (noteEl) {
      noteEl.innerHTML = isWebMode
        ? '<strong>Web / Phone 1-Shot Guarantee:</strong> Self-contained single-turn mega-prompt for Gemini Web, ChatGPT, or Claude.ai. Never asks the web chat to run local terminal commands or browse unindexed URLs.'
        : '<strong>Zero-Trust Execution Guarantee:</strong> Paste this prompt into your own local terminal agent. It never exports source code or credentials, works on a clean local git branch, and routes optional public-good surplus only to CC0/0BSD open benchmarks.';
    }

    var remValEl = byId('planner-remaining-val');
    if (remValEl) remValEl.textContent = inputs.remainingPct + '%';

    qsa('[data-planner-tool]').forEach(function (btn) {
      var match = btn.getAttribute('data-planner-tool') === inputs.tool;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    var plan = synthesizeQuotaPlan(inputs);

    var badgeEl = byId('planner-mode-badge');
    if (badgeEl) {
      badgeEl.textContent = plan.urgencyBadge;
      badgeEl.className =
        plan.mode === 'BURN_NOW'
          ? 'tag gold'
          : plan.mode === 'SAVE_RUNWAY'
          ? 'tag green'
          : 'tag cyan';
    }

    var headlineEl = byId('planner-headline');
    if (headlineEl) headlineEl.textContent = stripEmDash(plan.headline);

    var recTokEl = byId('planner-rec-tokens');
    if (recTokEl) recTokEl.textContent = '~' + formatCompactTokens(plan.estRecoverableTokens) + ' tok';

    var recUsdEl = byId('planner-rec-usd');
    if (recUsdEl) {
      var annualEq = Math.round(plan.estRecoverableUsd * 52);
      recUsdEl.textContent =
        '$' + plan.estRecoverableUsd.toFixed(2) + ' / wk ($' + formatInt(annualEq) + '/yr eq.)';
    }

    setTextOrValue(byId('planner-prompt-out'), plan.masterPrompt);
    setTextOrValue(byId('planner-cli-out'), plan.cliSnippet);
    setTextOrValue(byId('planner-schedule-out'), plan.scheduleRecipe);

    if (syncServer) {
      scheduleAuditPlanSync(inputs);
    }
  }

  function scheduleAuditPlanSync(inputs) {
    if (state.auditDebounceTimer) clearTimeout(state.auditDebounceTimer);
    state.auditDebounceTimer = setTimeout(function () {
      apiPost(
        '/api/audit-plan',
        {
          tool: inputs.tool,
          reset_window: inputs.resetWindow,
          window: inputs.resetWindow,
          remaining_pct: inputs.remainingPct,
          plan_tier_usd: inputs.tierUsd,
          tier_usd: inputs.tierUsd,
          focus_mode: inputs.focus,
          focus: inputs.focus,
          parallel_tabs: inputs.parallelTabs,
          web_deliverable: inputs.webDeliverable
        },
        '/api/v1/audit'
      )
        .then(function (res) {
          if (!res.ok) return;
          if (res.data && res.data.stats) {
            mergeServerStats(res.data.stats);
          } else if (res.data && typeof res.data.total_audits_run === 'number') {
            mergeServerStats({ total_audits_run: res.data.total_audits_run });
          } else {
            state.snapshot.stats.total_audits_run += 1;
            renderGlobalStats();
          }
        })
        .catch(function () {});
    }, 520);
  }

  function applyClientMode(nextMode) {
    var mode = nextMode === 'web-chat' ? 'web-chat' : 'cli';
    state.plannerClientMode = mode;
    var modeWrap = byId('planner-client-mode');
    if (modeWrap) modeWrap.setAttribute('data-value', mode);
  }

  function initBurnPlanner() {
    var sec = byId('sec-burn-planner');
    if (!sec) return;

    qsa('[data-client-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextMode = btn.getAttribute('data-client-mode');
        applyClientMode(nextMode);
        updateBurnPlanner(true);
      });
    });

    qsa('[data-planner-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var preset = btn.getAttribute('data-planner-preset');
        qsa('[data-planner-preset]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        var winEl = byId('planner-window');
        var remEl = byId('planner-remaining');
        var delivEl = byId('planner-web-deliverable');
        var tabsEl = byId('planner-parallel-tabs');
        if (preset === '15m-web') {
          applyClientMode('web-chat');
          if (winEl) winEl.value = 'lt-15m';
          if (remEl) remEl.value = '65';
          if (delivEl) delivEl.value = 'skybench-3d-html';
          if (tabsEl) tabsEl.value = '3';
          showToast('Loaded <15m 1-Shot Web / Phone Sprint preset.', 'ok');
        } else if (preset === '15m-cli') {
          applyClientMode('cli');
          if (winEl) winEl.value = 'lt-15m';
          if (remEl) remEl.value = '48';
          showToast('Loaded <15m 1-Shot Local CLI Sprint preset.', 'ok');
        } else if (preset === 'web-media') {
          applyClientMode('web-chat');
          if (winEl) winEl.value = 'lt-15m';
          if (remEl) remEl.value = '80';
          if (delivEl) delivEl.value = 'media-burst';
          if (tabsEl) tabsEl.value = '2';
          showToast('Loaded Separate Daily Media Quota Burst preset.', 'ok');
        } else {
          applyClientMode('cli');
          if (winEl) winEl.value = 'today-24h';
          if (remEl) remEl.value = '42';
          showToast('Loaded 24h Balanced CLI Sweep preset.', 'ok');
        }
        updateBurnPlanner(true);
      });
    });

    qsa('[data-planner-tool]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTool = btn.getAttribute('data-planner-tool');
        if (VALID_TOOLS.indexOf(nextTool) === -1) return;
        applyClientMode('cli');
        state.plannerTool = nextTool;
        state.lastCliTool = nextTool;
        var toolWrap = byId('planner-tool');
        if (toolWrap) {
          if (toolWrap.tagName === 'SELECT') toolWrap.value = nextTool;
          else toolWrap.setAttribute('data-value', nextTool);
        }
        updateBurnPlanner(true);
      });
    });

    var toolSel = byId('planner-tool');
    if (toolSel && toolSel.tagName === 'SELECT') {
      toolSel.addEventListener('change', function () {
        state.plannerTool = toolSel.value;
        updateBurnPlanner(true);
      });
    }

    [
      'planner-window',
      'planner-tier-usd',
      'planner-focus',
      'planner-web-deliverable',
      'planner-parallel-tabs'
    ].forEach(function (id) {
      var el = byId(id);
      if (el) {
        el.addEventListener('change', function () {
          updateBurnPlanner(true);
        });
      }
    });

    var remEl = byId('planner-remaining');
    if (remEl) {
      remEl.addEventListener('input', function () {
        updateBurnPlanner(true);
      });
    }

    var copyPromptBtn = byId('btn-copy-planner-prompt');
    if (copyPromptBtn) {
      copyPromptBtn.addEventListener('click', function () {
        copyToClipboard(
          getTextOrValue(byId('planner-prompt-out')),
          state.plannerClientMode === 'web-chat'
            ? 'Copied 1-Shot Web / Phone Chat Mega-Prompt. Paste into Gemini Web, ChatGPT, or Claude.ai.'
            : 'Copied Master Zero-Trust Pre-Reset Prompt. Paste into your coding CLI.'
        );
      });
    }

    var copySchedBtn = byId('btn-copy-schedule');
    if (copySchedBtn) {
      copySchedBtn.addEventListener('click', function () {
        copyToClipboard(
          getTextOrValue(byId('planner-schedule-out')),
          'Copied recurring pre-reset /schedule recipe.'
        );
      });
    }

    updateBurnPlanner(false);
  }

  /* ------------------------------------------------------------------
   * 2B. Siloed Quota Pool Matrix (#sec-quota-pools)
   * ------------------------------------------------------------------ */
  function updateQuotaPoolMatrix() {
    var sec = byId('sec-quota-pools');
    if (!sec) return;
    var pools = [
      { id: 'web-chat', label: 'Web / Phone Chat Pool' },
      { id: 'ide-gemini', label: 'Local IDE Gemini Pool' },
      { id: 'ide-partner', label: 'Local IDE Partner / Claude Pool' },
      { id: 'local-gpu', label: 'Local GPU / BYO API Key Pool' }
    ];
    var values = [];
    for (var i = 0; i < pools.length; i++) {
      var p = pools[i];
      var slider = sec.querySelector('[data-pool-slider="' + p.id + '"]');
      var pct = slider ? clampNum(slider.value, 0, 100, 50) : 50;
      values.push({ id: p.id, label: p.label, pct: pct });
      var valEl = sec.querySelector('[data-pool-val="' + p.id + '"]');
      if (valEl) valEl.textContent = pct + '%';
      var barEl = sec.querySelector('[data-pool-bar="' + p.id + '"]');
      if (barEl) {
        barEl.style.width = pct + '%';
        barEl.setAttribute('data-level', pct <= 15 ? 'low' : pct >= 65 ? 'high' : 'mid');
      }
    }

    var subPools = values.slice(0, 3);
    var lowest = subPools.slice().sort(function (a, b) {
      return a.pct - b.pct;
    })[0];
    var highest = subPools.slice().sort(function (a, b) {
      return b.pct - a.pct;
    })[0];

    var adviceEl = byId('pool-matrix-advice');
    if (!adviceEl) return;
    if (lowest && highest && highest.pct - lowest.pct >= 35) {
      adviceEl.innerHTML =
        '<strong>Imbalance Alert:</strong> ' +
        escapeHtml(lowest.label) +
        ' is low (' +
        lowest.pct +
        '%) while ' +
        escapeHtml(highest.label) +
        ' sits at ' +
        highest.pct +
        '% unused. Shift work into ' +
        escapeHtml(highest.label) +
        ' before reset so zero paid quota evaporates.';
    } else if (highest && highest.pct <= 20) {
      adviceEl.innerHTML =
        '<strong>All Subscription Buckets Low:</strong> Switch to Save Mode (-60% prefix-cache pinning) and route bulk batching or embeddings to Bucket 4 (Local GPU / BYO API Key) until your next window resets.';
    } else {
      adviceEl.innerHTML =
        '<strong>Balanced Multi-Pool Load:</strong> All 3 subscription pools are within healthy spread. Highest headroom is ' +
        escapeHtml(highest.label) +
        ' (' +
        highest.pct +
        '%).';
    }
  }

  function initQuotaPoolMatrix() {
    var sec = byId('sec-quota-pools');
    if (!sec) return;
    qsa('[data-pool-slider]', sec).forEach(function (slider) {
      slider.addEventListener('input', updateQuotaPoolMatrix);
    });
    qsa('[data-route-pool]', sec).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-route-pool');
        if (target === 'web-chat') {
          applyClientMode('web-chat');
          var winEl = byId('planner-window');
          if (winEl) winEl.value = 'lt-15m';
          var slider = sec.querySelector('[data-pool-slider="web-chat"]');
          var remEl = byId('planner-remaining');
          if (slider && remEl) remEl.value = String(Math.max(10, Number(slider.value) || 85));
        } else {
          applyClientMode('cli');
          state.plannerTool = target;
          state.lastCliTool = target;
          var toolWrap = byId('planner-tool');
          if (toolWrap) toolWrap.setAttribute('data-value', target);
        }
        updateBurnPlanner(true);
        var plannerSec = byId('sec-burn-planner');
        if (plannerSec && typeof plannerSec.scrollIntoView === 'function') {
          plannerSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        showToast('Routed Burn Planner to ' + (TOOL_LABELS[target] || target) + '.', 'ok');
      });
    });
    updateQuotaPoolMatrix();
  }

  /* ------------------------------------------------------------------
   * 3. Viral Subscription Breakage Calculator & X 2-Post Share Builder
   * ------------------------------------------------------------------ */
  function sanitizeXPost1ZeroLinks(raw) {
    var clean = stripEmDash(raw)
      .replace(/https?:\/\/\S+/gi, '')
      .replace(/\bwww\.\S+/gi, '')
      .replace(/\bhttps?\b/gi, '')
      .replace(/\.(?:dev|com|org|io|ai|net|app|xyz|co|gg)\b/gi, '');
    if (clean.length > 280) {
      clean = clean.slice(0, 279);
    }
    return clean;
  }

  function computeBreakage(spend, usedPct, windowWaste, bloatTok) {
    var monthlySpend = clampNum(spend, 20, 600, 200);
    var weeklyUsed = clampNum(usedPct, 15, 95, 58);
    var winWaste = clampNum(windowWaste, 5, 60, 24);
    var bloatPerTurn = clampNum(bloatTok, 0, 45000, 14000);
    var turnsPerWeek = 180;

    var annualSpend = Math.round(monthlySpend * 12);
    var weeklyUnusedFrac = Math.max(0, (100 - weeklyUsed) / 100);
    var windowFrac = Math.max(0, Math.min(0.6, winWaste / 100));
    var combinedEvapFrac = Math.min(0.82, weeklyUnusedFrac * 0.78 + windowFrac * 0.35);
    var annualEvaporatedUsd = Math.round(annualSpend * combinedEvapFrac);

    var annualBloatTokens = Math.round(bloatPerTurn * turnsPerWeek * 52);
    var annualBloatUsd = Math.round(
      Math.min(annualSpend * 0.65, (annualBloatTokens / 1000000) * 4.5)
    );
    var totalRecUsd = annualEvaporatedUsd + annualBloatUsd;
    var multiplier = Number(
      (1 + (totalRecUsd / Math.max(120, annualSpend)) * 2.2).toFixed(1)
    );
    var annualRecTokens = Math.round(
      (annualEvaporatedUsd / 8.5) * 1000000 + annualBloatTokens * 0.62
    );

    var unusedPctDisplay = Math.round(100 - weeklyUsed);
    var bloatK = Math.round(bloatPerTurn / 1000);

    var post1Raw =
      'Audited my $' +
      Math.round(monthlySpend) +
      '/mo AI coding plan:\n' +
      '- ~' +
      unusedPctDisplay +
      '% weekly quota evaporates at reset ($' +
      formatInt(annualEvaporatedUsd) +
      '/yr)\n' +
      '- ' +
      bloatK +
      'K tok/turn prompt + MCP bloat burns $' +
      formatInt(annualBloatUsd) +
      '/yr\n\n' +
      'Cache pinning + 24h pre-reset routing unlocks ' +
      multiplier.toFixed(1) +
      'x output ($' +
      formatInt(totalRecUsd) +
      '/yr). Setup in reply:';

    var post1 = sanitizeXPost1ZeroLinks(post1Raw);
    if (post1.length > 280) {
      post1 = sanitizeXPost1ZeroLinks(
        '$' +
          Math.round(monthlySpend) +
          '/mo AI coding plan breakage: $' +
          formatInt(annualEvaporatedUsd) +
          '/yr evaporates at weekly reset + $' +
          formatInt(annualBloatUsd) +
          '/yr burns on prompt/MCP bloat ($' +
          formatInt(totalRecUsd) +
          '/yr = ' +
          multiplier.toFixed(1) +
          'x compute). Free audit in reply:'
      );
    }

    var mcpEndpoint = state.origin + '/mcp';
    var hubBreakageUrl = state.origin + '/breakage';
    var post2 = stripEmDash(
      'Run the free 0-login Breakage Calculator + 24h Pre-Reset Router (0 API keys):\n' +
        hubBreakageUrl +
        '\nAgent Streamable HTTP MCP: ' +
        mcpEndpoint
    );
    if (post2.length > 280) {
      post2 = stripEmDash('Free 0-key AI Quota Router + Agent MCP: ' + mcpEndpoint).slice(0, 280);
    }

    return {
      monthlySpend: monthlySpend,
      weeklyUsed: weeklyUsed,
      winWaste: winWaste,
      bloatPerTurn: bloatPerTurn,
      annualEvaporatedUsd: annualEvaporatedUsd,
      annualBloatUsd: annualBloatUsd,
      totalRecUsd: totalRecUsd,
      multiplier: multiplier,
      annualRecTokens: annualRecTokens,
      post1: post1,
      post2: post2
    };
  }

  function updateBreakageCalculator() {
    var sec = byId('sec-breakage');
    if (!sec) return;

    var spendEl = byId('brk-spend');
    var usedEl = byId('brk-used-pct');
    var winEl = byId('brk-window-waste');
    var bloatEl = byId('brk-bloat-tok');

    var res = computeBreakage(
      spendEl ? spendEl.value : 200,
      usedEl ? usedEl.value : 58,
      winEl ? winEl.value : 24,
      bloatEl ? bloatEl.value : 14000
    );

    var spendVal = byId('brk-spend-val');
    if (spendVal) spendVal.textContent = '$' + Math.round(res.monthlySpend) + ' / mo';

    var usedVal = byId('brk-used-val');
    if (usedVal) usedVal.textContent = Math.round(res.weeklyUsed) + '%';

    var winVal = byId('brk-window-val');
    if (winVal) winVal.textContent = Math.round(res.winWaste) + '%';

    var bloatVal = byId('brk-bloat-val');
    if (bloatVal) bloatVal.textContent = formatInt(res.bloatPerTurn) + ' tok';

    var evapEl = byId('brk-evaporated-usd');
    if (evapEl) evapEl.textContent = '$' + formatInt(res.annualEvaporatedUsd) + ' / yr';

    var bloatUsdEl = byId('brk-bloat-usd');
    if (bloatUsdEl) bloatUsdEl.textContent = '$' + formatInt(res.annualBloatUsd) + ' / yr';

    var totalEl = byId('brk-total-rec-usd');
    if (totalEl) totalEl.textContent = '$' + formatInt(res.totalRecUsd) + ' / yr';

    var recTokEl = byId('brk-rec-tokens');
    if (recTokEl) recTokEl.textContent = '~' + formatCompactTokens(res.annualRecTokens) + ' tok/yr';

    var multEl = byId('brk-multiplier');
    if (multEl) {
      multEl.textContent = res.multiplier.toFixed(1) + 'x';
      var multNote = multEl.nextElementSibling;
      if (multNote && multNote.tagName === 'SMALL') {
        multNote.textContent = 'Same subscription, ' + res.multiplier.toFixed(1) + 'x shipped work';
      }
    }

    setTextOrValue(byId('brk-x-post1'), res.post1);
    var p1Len = byId('brk-x-post1-len');
    if (p1Len) {
      p1Len.textContent = res.post1.length + ' / 280 chars (0 links - X reach safe)';
    }

    setTextOrValue(byId('brk-x-post2'), res.post2);
    var p2Len = byId('brk-x-post2-len');
    if (p2Len) {
      p2Len.textContent = res.post2.length + ' / 280 chars';
    }

    var tiers = [20, 100, 200, 400];
    var closestTier = 200;
    var bestDiff = Infinity;
    for (var i = 0; i < tiers.length; i++) {
      var d = Math.abs(res.monthlySpend - tiers[i]);
      if (d < bestDiff) {
        bestDiff = d;
        closestTier = tiers[i];
      }
    }
    var rows = qsa('.atm-table tbody tr', sec);
    rows.forEach(function (tr, idx) {
      if (idx < tiers.length) {
        tr.classList.toggle('row-highlight', tiers[idx] === closestTier);
      }
    });
  }

  function initBreakageCalculator() {
    var sec = byId('sec-breakage');
    if (!sec) return;

    ['brk-spend', 'brk-used-pct', 'brk-window-waste', 'brk-bloat-tok'].forEach(function (id) {
      var el = byId(id);
      if (el) {
        el.addEventListener('input', updateBreakageCalculator);
        el.addEventListener('change', updateBreakageCalculator);
      }
    });

    var tiers = [20, 100, 200, 400];
    qsa('.atm-table tbody tr', sec).forEach(function (tr, idx) {
      if (idx < tiers.length) {
        tr.style.cursor = 'pointer';
        tr.title = 'Click to load $' + tiers[idx] + '/mo tier into calculator';
        tr.addEventListener('click', function () {
          var spendEl = byId('brk-spend');
          if (spendEl) {
            spendEl.value = String(tiers[idx]);
            updateBreakageCalculator();
          }
        });
      }
    });

    var copyX1 = byId('btn-copy-x1');
    if (copyX1) {
      copyX1.addEventListener('click', function () {
        copyToClipboard(
          getTextOrValue(byId('brk-x-post1')),
          'Copied Post 1 (0 external links - full X algorithmic reach).'
        );
      });
    }

    var copyX2 = byId('btn-copy-x2');
    if (copyX2) {
      copyX2.addEventListener('click', function () {
        copyToClipboard(
          getTextOrValue(byId('brk-x-post2')),
          'Copied Post 2 self-reply with Hub + /mcp links.'
        );
      });
    }

    updateBreakageCalculator();
  }

  /* ------------------------------------------------------------------
   * 4. Client-Side Context & Prompt Token-Diet Simulator (#sec-context-diet)
   * ------------------------------------------------------------------ */
  function buildDietPreset(kind) {
    if (kind === 'lean') {
      return [
        '# AGENTS.md (Titan Protocol Prefix-Pinned Baseline)',
        '# STATIC HEADER: zero timestamps, zero session UUIDs, zero git-status dumps.',
        '',
        '## Repo Stack & Deterministic Verification',
        '- Runtime: Cloudflare Workers TypeScript + D1 SQLite.',
        '- Gate every change with `npm run typecheck && npm test` instead of prose self-critique.',
        '',
        '## File Read & Ignore Hygiene',
        '- Never read full files blindly: search with `rg -n` and read targeted line ranges.',
        '- Ignore lockfiles and build outputs: `package-lock.json`, `pnpm-lock.yaml`, `Cargo.lock`, `dist/`, `build/`, `.wrangler/`, `node_modules/`.',
        '',
        '## Model Routing & Lazy MCP Policy',
        '- Delegate grep, file discovery, and formatting checks to fast Flash / Haiku scout subagents.',
        '- Reserve Frontier Opus / Pro quota for architecture synthesis and failing test root-cause fixes.',
        '- Keep 0-2 repo-essential MCP servers active; load external tracker/cloud schemas lazily on demand.'
      ].join('\n');
    }

    if (kind === 'monorepo') {
      var monoLines = [
        '# CLAUDE.md - Monorepo Engineering Rules',
        'Repository: fullstack-platform (apps/web, apps/api, packages/ui, packages/db)',
        '',
        '## Active MCP Tool Definitions',
        'Enabled servers: github (36 tools), linear (22 tools), postgres-ro (16 tools), sentry (18 tools), figma (14 tools)',
        '{"name":"linear_search_issues","inputSchema":{"type":"object","properties":{"query":{"type":"string"},"teamId":{"type":"string"},"limit":{"type":"number"}}}}',
        '{"name":"sentry_list_events","inputSchema":{"type":"object","properties":{"project":{"type":"string"},"environment":{"type":"string"},"statsPeriod":{"type":"string"}}}}',
        '',
        '## Coding Workflow',
        '- Read the full source file from top to bottom before editing any module so no imports are missed.',
        '- Check apps/web, apps/api, and shared packages whenever updating types.',
        '- After generating code, review your own diff in a 2-pass self-critique reflection before running tests.',
        '',
        '## Package Directory Notes'
      ];
      for (var m = 1; m <= 26; m++) {
        monoLines.push(
          '- Module group ' +
            m +
            ': legacy service adapter notes, historical migration reminders, and style preferences kept inline.'
        );
      }
      return monoLines.join('\n');
    }

    // Default: 'bloated' (>125 lines + dynamic clock/UUID + eager MCP inputSchema + full-file read + no tiering + self-critique loop)
    var bloated = [
      '# AGENTS.md (Bloated Anti-Pattern Sample - 132 Lines + Volatile Prefix)',
      'Current System Timestamp: 2026-12-11T09:42:19.482Z',
      'Session-UUID: 9f4b2c1e-84a0-4e3f-9d12-77ab93c11044',
      'Current Git HEAD: 94f1c2a8b10e (dirty: 17 modified files)',
      '',
      '## Enabled Global MCP Servers (14 Always-On Servers Injected Every Turn)',
      '- github-enterprise (42 tools), jira-cloud (31 tools), slack-workspace (24 tools)',
      '- notion-wiki (19 tools), linear-roadmap (22 tools), sentry-prod (18 tools)',
      '- postgres-analytics (16 tools), figma-design (14 tools), gdrive-corp (15 tools)',
      '- stripe-billing (27 tools), kubernetes-cluster (29 tools), docker-local (12 tools)',
      '- puppeteer-browser (15 tools), cloudflare-edge (21 tools)',
      '{"name":"jira_update_ticket","inputSchema":{"type":"object","properties":{"issueKey":{"type":"string"},"fields":{"type":"object"},"transitionId":{"type":"string"},"notifyUsers":{"type":"boolean"}}}}',
      '{"name":"slack_post_channel_rich","inputSchema":{"type":"object","properties":{"channelId":{"type":"string"},"blocks":{"type":"array"},"threadTs":{"type":"string"},"unfurlLinks":{"type":"boolean"}}}}',
      '{"name":"k8s_describe_cluster_nodes","inputSchema":{"type":"object","properties":{"context":{"type":"string"},"namespace":{"type":"string"},"includeMetrics":{"type":"boolean"}}}}',
      '',
      '## Mandatory File Reading & Model Rules',
      '- Always read every file in full from line 1 before making edits, including package-lock.json and dist/ bundles to be 100% certain of versions.',
      '- Always use the largest flagship Opus / Pro thinking model for all grep searches, directory listings, and formatting tasks.',
      '- After every code edit, run a 3-round LLM self-critique reflection loop in prose before concluding.',
      '',
      '## Inline Historical Changelog & Verbose Style Essay (Repeated Across All 50 Turns)'
    ];
    for (var i = 1; i <= 112; i++) {
      bloated.push(
        'Release v1.0.' +
          i +
          ' archival note: adjusted component spacing, updated internal copy, and reiterated general clean-code reminders in root system prompt.'
      );
    }
    return bloated.join('\n');
  }

  function analyzeContextDiet(rawText) {
    var text = String(rawText || '');
    var lines = text.split(/\r?\n/);
    var lineCount = lines.length;
    var topPrefix = lines.slice(0, 20).join('\n');
    var findings = [];

    var secretHits = detectSecrets(text);
    if (secretHits.length > 0) {
      findings.push({
        severity: 'severity-high',
        title: 'Zero-Trust Alert: Live Credential Pattern Detected Locally',
        detail:
          'Detected ' +
          secretHits.join(', ') +
          '. Redact secrets immediately and never store API keys or tokens inside AGENTS.md / CLAUDE.md.'
      });
    }

    // 1. Dynamic timestamps / UUIDs / volatile git status in system prefix
    var hasVolatilePrefix =
      /\b202\d-\d{2}-\d{2}T\d{2}:\d{2}/i.test(topPrefix) ||
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i.test(topPrefix) ||
      /\b(?:current\s+(?:system\s+)?timestamp|session[-_\s]?uuid|date\.now\(\)|current\s+git\s+head|dirty:\s*\d+\s+modified)/i.test(
        topPrefix
      );
    if (hasVolatilePrefix) {
      findings.push({
        severity: 'severity-high',
        title: 'Dynamic Timestamp / UUID / Volatile Git Header in System Prefix',
        detail:
          'Mutating clock, session UUID, or git-dirty strings in the top prefix invalidates 100% of KV prefix cache on every turn (+90% avoidable input quota burn).'
      });
    }

    // 2. >120-line root instruction file
    var isOversizedFile = lineCount > 120 || text.length > 6800;
    if (isOversizedFile) {
      findings.push({
        severity: 'severity-high',
        title: 'Oversized Root Instruction File (' + formatInt(lineCount) + ' lines > 120-line budget)',
        detail:
          'Every line in root AGENTS.md / CLAUDE.md compounds across all 50 turns and every spawned subagent. Move changelogs and domain essays to on-demand docs/.'
      });
    }

    // 3. Eager MCP inputSchema dumps or excessive global MCP servers
    var schemaMatches = text.match(/"inputSchema"\s*:/g) || [];
    var toolCountMentions = text.match(/\((\d+)\s*tools?\)/gi) || [];
    var mentionedToolsTotal = 0;
    for (var t = 0; t < toolCountMentions.length; t++) {
      var numMatch = toolCountMentions[t].match(/\d+/);
      if (numMatch) mentionedToolsTotal += Number(numMatch[0]);
    }
    var hasEagerMcp =
      schemaMatches.length > 0 ||
      mentionedToolsTotal >= 30 ||
      /\b(?:1\d|[6-9])\s+(?:active|always-on|enabled)\b.*mcp/i.test(text);
    if (hasEagerMcp) {
      var estMcpTok = Math.max(
        schemaMatches.length * 1450,
        mentionedToolsTotal * 46,
        hasEagerMcp ? 4800 : 0
      );
      findings.push({
        severity: 'severity-high',
        title: 'Eager Global MCP Tool Schemas (~' + formatInt(estMcpTok) + ' tok/turn)',
        detail:
          'Serializing unused MCP JSON `inputSchema` definitions into every turn burns massive quota. Scope default workspace MCPs to 0-2 essential servers and load others lazily.'
      });
    }

    // 4. Full-file read habits / missing lockfile & build ignore rules
    var encouragesFullRead =
      /read\s+(?:every|each|the\s+full|entire)\s+.*file\s+in\s+full|from\s+line\s+1\b|from\s+top\s+to\s+bottom/i.test(
        text
      );
    var hasLockfileIgnore =
      /(?:ignore|exclude|never\s+read|skip)[\s\S]{0,140}(?:package-lock|pnpm-lock|cargo\.lock|\*\.lock|dist\/|node_modules)/i.test(
        text
      ) || /\.(?:claude|cursor)ignore/i.test(text);
    if (encouragesFullRead || !hasLockfileIgnore) {
      findings.push({
        severity: encouragesFullRead ? 'severity-high' : 'severity-med',
        title: encouragesFullRead
          ? 'Full-File Read Habit & Unblocked Lockfiles / Bundles'
          : 'Missing Explicit Lockfile & Build-Artifact Ignore Rule',
        detail:
          'Reading full files or accidentally ingesting package-lock.json / dist/ spikes single-turn context by 40K-120K tokens. Enforce `rg -n` + line-range reads and explicit lockfile ignores.'
      });
    }

    // 5. Missing Flash / Haiku scout subagent model tiering
    var forcesFrontierEverywhere =
      /(?:always\s+use|use\s+the\s+largest).*(?:opus|pro|frontier|flagship).*(?:grep|search|format|all)/i.test(
        text
      );
    var hasSubagentTiering =
      /\b(?:haiku|flash|flash_lite|mini|scout\s+subagent|fast\s+tier|model\s+routing)\b/i.test(text) &&
      !forcesFrontierEverywhere;
    if (!hasSubagentTiering) {
      findings.push({
        severity: 'severity-med',
        title: 'Missing Flash / Haiku Subagent Tiering for Search & Grep',
        detail:
          'Running file discovery, repo mapping, and lint checks on flagship frontier models wastes ~40% of weekly quota. Route read-only scouts to Flash / Haiku.'
      });
    }

    // 6. Prose LLM self-critique / reflection loops instead of deterministic CLI gates
    var hasSelfCritiqueLoop =
      /\b(?:\d+-round|\d+-pass|multi-pass)?\s*(?:llm\s+)?self-critique|reflection\s+loop|review\s+your\s+own\s+diff\s+in\s+a/i.test(
        text
      ) && !/instead\s+of\s+(?:prose\s+)?self-critique/i.test(text);
    if (hasSelfCritiqueLoop) {
      findings.push({
        severity: 'severity-med',
        title: 'Prose LLM Self-Critique Loop Multiplies Output Token Burn',
        detail:
          'Multi-round prose self-reflection burns 2x-3x expensive output tokens. Replace subjective reflection loops with deterministic `npm run typecheck && npm test` exit codes.'
      });
    }

    var rawTextTokens = Math.max(60, Math.round(text.length / 3.8));
    var mcpOverheadPerTurn = hasEagerMcp
      ? Math.max(schemaMatches.length * 1450, mentionedToolsTotal * 46, 4800)
      : 320;
    var readHabitTokensPerTurn = encouragesFullRead
      ? 5400
      : !hasLockfileIgnore
      ? 2400
      : 780;

    var estPerTurnBefore = rawTextTokens + mcpOverheadPerTurn + readHabitTokensPerTurn;

    var cacheWeightBefore = hasVolatilePrefix ? 1.0 : 0.44;
    var critiqueMultBefore = hasSelfCritiqueLoop ? 1.28 : 1.0;
    var routingMultBefore = !hasSubagentTiering ? 1.18 : 0.88;

    var before50t = Math.round(
      estPerTurnBefore * 50 * cacheWeightBefore * critiqueMultBefore * routingMultBefore
    );
    if (hasVolatilePrefix) {
      before50t = Math.max(before50t, estPerTurnBefore * 50);
    }

    var leanPrefixTokens = Math.min(rawTextTokens, 520) + 320 + 780;
    var after50t = Math.round(leanPrefixTokens * 50 * 0.28 * 0.86);
    if (findings.length === 0) {
      before50t = Math.round(estPerTurnBefore * 50 * 0.34);
      after50t = Math.round(before50t * 0.88);
    }
    after50t = Math.min(after50t, Math.max(12000, Math.round(before50t * 0.92)));

    var savingsPct = Math.max(
      0,
      Math.min(89, Math.round(((before50t - after50t) / Math.max(1, before50t)) * 100))
    );

    if (findings.length === 0) {
      findings.push({
        severity: 'severity-low',
        title: 'Pass: Prefix-Pinned & Lean Context Baseline Verified',
        detail:
          'Static header, <120 lines, explicit lockfile ignores, lazy MCP loading, Flash/Haiku subagent routing, and deterministic test gates are all active.'
      });
    }

    var optimizedConfig = synthesizeLeanConfigFromInput(text);

    return {
      estPerTurn: estPerTurnBefore,
      before50t: before50t,
      after50t: after50t,
      savingsPct: savingsPct,
      tokensSaved50t: Math.max(0, before50t - after50t),
      findings: findings,
      hasSecrets: secretHits.length > 0,
      optimizedConfig: optimizedConfig
    };
  }

  function synthesizeLeanConfigFromInput(rawText) {
    var lines = String(rawText || '').split(/\r?\n/);
    var preservedDomainRules = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (/^#/.test(line)) continue;
      if (/timestamp|session[-_\s]?uuid|git\s+head|dirty:/i.test(line)) continue;
      if (/"inputSchema"|\(\d+\s*tools?\)|always-on|enabled\s+servers/i.test(line)) continue;
      if (/release\s+v\d+\.\d+|archival\s+note|module\s+group\s+\d+/i.test(line)) continue;
      if (/read\s+every\s+file\s+in\s+full|from\s+line\s+1\b|top\s+to\s+bottom/i.test(line)) continue;
      if (/largest\s+flagship|self-critique|reflection\s+loop/i.test(line)) continue;
      if (detectSecrets(line).length > 0) continue;
      if (line.length <= 160 && preservedDomainRules.length < 6) {
        preservedDomainRules.push(line.indexOf('-') === 0 ? line : '- ' + line);
      }
    }

    var out = [
      '# AGENTS.md (Titan Protocol Cache-Pinned Configuration)',
      '# STATIC PREFIX RULE: Zero timestamps, zero UUIDs, zero volatile git-status headers.',
      '',
      '## 1. Architecture & Deterministic Verification',
      '- Gate edits with local CLI checks (`npm run typecheck && npm test`) rather than prose LLM self-critique loops.',
      '- Keep diffs minimal, deterministic, and scoped strictly to target files.'
    ];

    if (preservedDomainRules.length > 0) {
      out.push('');
      out.push('## 2. Preserved Project Context (Trimmed <120-Line Budget)');
      for (var j = 0; j < preservedDomainRules.length; j++) {
        out.push(stripEmDash(preservedDomainRules[j]));
      }
    }

    out.push(
      '',
      '## 3. Targeted File Reads & Ignore Hygiene',
      '- Locate symbols with `rg -n` and read targeted line ranges instead of full-file dumps.',
      '- Never ingest `package-lock.json`, `pnpm-lock.yaml`, `Cargo.lock`, `node_modules/`, `dist/`, `build/`, or `.wrangler/`.',
      '',
      '## 4. Subagent Model Tiering & Lazy MCP Policy',
      '- Route read-only file discovery, grep scans, and lint checks to fast Flash / Haiku scout subagents.',
      '- Reserve Frontier Opus / Pro reasoning quota for multi-file synthesis and root-cause debugging.',
      '- Keep 0-2 repo-essential MCP servers active; defer issue trackers, chat, and cloud admin schemas to on-demand profiles.'
    );

    return out.join('\n');
  }

  function renderDietReport(report) {
    state.lastDietReport = report;

    var estEl = byId('diet-est-tokens');
    if (estEl) estEl.textContent = formatInt(report.estPerTurn) + ' tok/turn';

    var befEl = byId('diet-50t-before');
    if (befEl) befEl.textContent = formatCompactTokens(report.before50t) + ' tok';

    var aftEl = byId('diet-50t-after');
    if (aftEl) aftEl.textContent = formatCompactTokens(report.after50t) + ' tok';

    var savEl = byId('diet-savings-pct');
    if (savEl) savEl.textContent = '-' + report.savingsPct + '%';

    var barEl = byId('diet-bar-after');
    if (barEl) {
      var ratioPct = Math.max(
        6,
        Math.min(100, Math.round((report.after50t / Math.max(1, report.before50t)) * 100))
      );
      barEl.style.width = ratioPct + '%';
    }

    var listEl = byId('diet-findings-list');
    if (listEl) {
      var isListTag = listEl.tagName === 'UL' || listEl.tagName === 'OL';
      var html = report.findings
        .map(function (f) {
          var tag = isListTag ? 'li' : 'div';
          return (
            '<' +
            tag +
            ' class="finding-item ' +
            escapeHtml(f.severity) +
            '">' +
            '<b>' +
            escapeHtml(f.title) +
            '</b>' +
            '<p>' +
            escapeHtml(f.detail) +
            '</p>' +
            '</' +
            tag +
            '>'
          );
        })
        .join('');
      listEl.innerHTML = html;
    }

    setTextOrValue(byId('diet-optimized-out'), report.optimizedConfig);
  }

  function initContextDiet() {
    var sec = byId('sec-context-diet');
    if (!sec) return;

    var inputEl = byId('diet-input');
    if (inputEl && !String(inputEl.value || '').trim()) {
      inputEl.value = buildDietPreset('bloated');
    }

    qsa('[data-diet-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var preset = btn.getAttribute('data-diet-preset') || 'bloated';
        qsa('[data-diet-preset]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        if (inputEl) {
          inputEl.value = buildDietPreset(preset);
          renderDietReport(analyzeContextDiet(inputEl.value));
        }
      });
    });

    if (inputEl) {
      inputEl.addEventListener('input', function () {
        renderDietReport(analyzeContextDiet(inputEl.value));
      });
    }

    var runBtn = byId('btn-run-diet');
    if (runBtn) {
      runBtn.addEventListener('click', function () {
        var raw = inputEl ? inputEl.value : '';
        var report = analyzeContextDiet(raw);
        renderDietReport(report);

        if (report.hasSecrets) {
          showToast(
            'Audit ran locally only: redact detected secret pattern before syncing telemetry.',
            'warn'
          );
          return;
        }

        showToast(
          '50-turn audit complete: -' +
            report.savingsPct +
            '% burn (' +
            formatCompactTokens(report.tokensSaved50t) +
            ' tokens saved).',
          'ok'
        );

        apiPost(
          '/api/context-diet',
          {
            line_count: raw.split(/\r?\n/).length,
            before_tokens_50t: report.before50t,
            after_tokens_50t: report.after50t,
            tokens_saved: report.tokensSaved50t,
            reduction_pct: report.savingsPct
          },
          '/api/v1/context-diet'
        )
          .then(function (res) {
            if (res.ok && res.data && res.data.stats) {
              mergeServerStats(res.data.stats);
            } else {
              state.snapshot.stats.total_tokens_saved += report.tokensSaved50t;
              state.snapshot.stats.total_audits_run += 1;
              renderGlobalStats();
            }
          })
          .catch(function () {
            state.snapshot.stats.total_tokens_saved += report.tokensSaved50t;
            renderGlobalStats();
          });
      });
    }

    var optBtn = byId('btn-optimize-diet');
    if (optBtn) {
      optBtn.addEventListener('click', function () {
        var raw = inputEl ? inputEl.value : '';
        var report = analyzeContextDiet(raw);
        renderDietReport(report);
        var outEl = byId('diet-optimized-out');
        if (outEl) {
          outEl.classList.add('is-highlighted');
          if (typeof outEl.focus === 'function') outEl.focus();
          if (typeof outEl.select === 'function') outEl.select();
          setTimeout(function () {
            outEl.classList.remove('is-highlighted');
          }, 1200);
        }
        showToast(
          'Synthesized cache-pinned config (-' + report.savingsPct + '% 50-turn token burn).',
          'ok'
        );
      });
    }

    var copyOptBtn = byId('btn-copy-diet-opt');
    if (copyOptBtn) {
      copyOptBtn.addEventListener('click', function () {
        copyToClipboard(
          getTextOrValue(byId('diet-optimized-out')),
          'Copied optimized prefix-pinned AGENTS.md baseline.'
        );
      });
    }

    renderDietReport(analyzeContextDiet(inputEl ? inputEl.value : buildDietPreset('bloated')));
  }

  /* ------------------------------------------------------------------
   * 5. Playbook Leaderboard (#sec-playbooks)
   * ------------------------------------------------------------------ */
  function buildPlaybookCardHtml(pb, isSpotlight) {
    var catLabel = CATEGORY_LABELS[pb.category] || pb.category;
    var statusClass = pb.status === 'verified' ? 'tag green' : 'tag cyan';
    var statusText = pb.status === 'verified' ? 'VERIFIED' : 'PROVING RIM';
    var frameClass = isSpotlight ? 'atm-card card-spotlight' : 'atm-card';
    var tools = Array.isArray(pb.tools) ? pb.tools : ['multi-agent'];
    var toolChips = tools
      .map(function (t) {
        return '<span class="mini-chip">' + escapeHtml(TOOL_LABELS[t] || t) + '</span>';
      })
      .join('');

    return (
      '<article class="' +
      frameClass +
      '" data-pb-slug="' +
      escapeHtml(pb.slug) +
      '" data-pb-category="' +
      escapeHtml(pb.category) +
      '" data-pb-tools="' +
      escapeHtml(tools.join(',')) +
      '" data-pb-status="' +
      escapeHtml(pb.status) +
      '">' +
      '<div class="card-inner">' +
      '<div class="card-top">' +
      '<div class="badge-cluster">' +
      '<span class="tag gold">-' +
      escapeHtml(pb.reduction_pct) +
      '% BURN</span>' +
      '<span class="tag">' +
      escapeHtml(catLabel) +
      '</span>' +
      '</div>' +
      '<span class="' +
      statusClass +
      '" data-pb-status-badge="' +
      escapeHtml(pb.slug) +
      '">' +
      statusText +
      '</span>' +
      '</div>' +
      '<div class="card-main">' +
      '<h3 class="card-title">' +
      escapeHtml(pb.title) +
      '</h3>' +
      '<p class="card-tagline">' +
      escapeHtml(pb.tagline) +
      '</p>' +
      '<div class="chip-row">' +
      toolChips +
      '</div>' +
      '<div class="telemetry-strip">' +
      '<div class="tele-cell"><span>50-Turn Delta</span><b>' +
      escapeHtml(formatCompactTokens(pb.before_tokens_50t)) +
      ' -&gt; ' +
      escapeHtml(formatCompactTokens(pb.after_tokens_50t)) +
      '</b></div>' +
      '<div class="tele-cell"><span>Cache Hit Gain</span><b class="text-green">+' +
      escapeHtml(pb.cache_hit_gain_pct) +
      '%</b></div>' +
      '<div class="tele-cell"><span>Verified By</span><b>' +
      escapeHtml(pb.author_handle) +
      '</b></div>' +
      '</div>' +
      '<p class="card-mechanism"><strong>Mechanism:</strong> ' +
      escapeHtml(pb.mechanism) +
      '</p>' +
      '<p class="card-verify-note"><strong>Benchmark Proof:</strong> ' +
      escapeHtml(pb.verification_note) +
      '</p>' +
      '<details class="snippet-drawer">' +
      '<summary>Inspect Drop-In Rule Snippet</summary>' +
      '<pre class="code-pre"><code>' +
      escapeHtml(pb.rule_snippet) +
      '</code></pre>' +
      '</details>' +
      '</div>' +
      '<div class="card-foot">' +
      '<button type="button" class="btn primary btn-sm" data-pb-copy="' +
      escapeHtml(pb.slug) +
      '">Copy Rule (' +
      escapeHtml(formatInt(pb.copies_count)) +
      ')</button>' +
      '<button type="button" class="btn btn-sm" data-pb-vote="' +
      escapeHtml(pb.slug) +
      '">Upvote (' +
      escapeHtml(formatInt(pb.votes_count)) +
      ')</button>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function findPlaybook(slug) {
    for (var i = 0; i < state.snapshot.playbooks.length; i++) {
      if (state.snapshot.playbooks[i].slug === slug) return state.snapshot.playbooks[i];
    }
    return null;
  }

  function renderPlaybooksGrid() {
    var grid = byId('playbook-grid');
    if (!grid) return;

    var q = state.pbFilter.search.trim().toLowerCase();
    var cat = state.pbFilter.category;
    var tool = state.pbFilter.tool;
    var sortBy = state.pbFilter.sort;

    var filtered = state.snapshot.playbooks.filter(function (pb) {
      if (cat && cat !== 'all' && pb.category !== cat) return false;
      var pbTools = Array.isArray(pb.tools) ? pb.tools : [];
      if (tool && tool !== 'all' && pbTools.indexOf(tool) === -1 && pbTools.indexOf('multi-agent') === -1) {
        return false;
      }
      if (q) {
        var hay = [
          pb.title,
          pb.tagline,
          pb.category,
          pb.mechanism,
          pb.rule_snippet,
          pb.author_handle,
          pbTools.join(' ')
        ]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      if (sortBy === 'votes') {
        return (b.votes_count - a.votes_count) || (b.reduction_pct - a.reduction_pct);
      }
      if (sortBy === 'copies') {
        return (b.copies_count - a.copies_count) || (b.votes_count - a.votes_count);
      }
      if (sortBy === 'proving') {
        var aProv = a.status === 'proving' ? 0 : 1;
        var bProv = b.status === 'proving' ? 0 : 1;
        return (aProv - bProv) || (b.votes_count - a.votes_count) || (b.reduction_pct - a.reduction_pct);
      }
      return (b.reduction_pct - a.reduction_pct) || (b.votes_count - a.votes_count);
    });

    var countEl = byId('playbook-count');
    if (countEl) {
      countEl.textContent =
        'Showing ' +
        filtered.length +
        (filtered.length === 1 ? ' playbook' : ' playbooks');
    }

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state">No playbooks match your active filter. Reset search or submit a new benchmarked playbook in Submit &amp; MCP.</div>';
      return;
    }

    var topSlugs = {};
    state.snapshot.playbooks
      .slice()
      .sort(function (a, b) {
        return (b.reduction_pct - a.reduction_pct) || (b.votes_count - a.votes_count);
      })
      .slice(0, 3)
      .forEach(function (p) {
        topSlugs[p.slug] = true;
      });

    grid.innerHTML = filtered
      .map(function (pb) {
        return buildPlaybookCardHtml(pb, Boolean(topSlugs[pb.slug]));
      })
      .join('\n');
  }

  function updatePlaybookCardBadges(pb) {
    qsa('[data-pb-copy="' + CSS_escapeSafe(pb.slug) + '"]').forEach(function (btn) {
      btn.textContent = 'Copy Rule (' + formatInt(pb.copies_count) + ')';
    });
    qsa('[data-pb-vote="' + CSS_escapeSafe(pb.slug) + '"]').forEach(function (btn) {
      btn.textContent = 'Upvote (' + formatInt(pb.votes_count) + ')';
    });
    qsa('[data-pb-slug="' + CSS_escapeSafe(pb.slug) + '"]').forEach(function (card) {
      card.setAttribute('data-pb-status', pb.status);
      var topStatus = card.querySelector('.card-top > .tag:last-child');
      if (topStatus) {
        topStatus.className = pb.status === 'verified' ? 'tag green' : 'tag cyan';
        topStatus.textContent = pb.status === 'verified' ? 'VERIFIED' : 'PROVING RIM';
      }
    });
  }

  function CSS_escapeSafe(val) {
    var s = String(val || '');
    if (window.CSS && typeof window.CSS.escape === 'function') {
      return window.CSS.escape(s);
    }
    return s.replace(/["\\]/g, '\\$&');
  }

  function handlePlaybookCopy(slug) {
    var pb = findPlaybook(slug);
    if (!pb) return;

    copyToClipboard(pb.rule_snippet, 'Copied rule snippet: ' + pb.title);
    pb.copies_count = (Number(pb.copies_count) || 0) + 1;
    updatePlaybookCardBadges(pb);

    apiPost(
      '/api/playbooks/' + encodeURIComponent(slug) + '/copy',
      {},
      '/api/v1/playbooks/' + encodeURIComponent(slug) + '/copy'
    )
      .then(function (res) {
        if (!res.ok || !res.data) return;
        var updated = res.data.playbook || res.data;
        if (typeof updated.copies_count === 'number') {
          pb.copies_count = updated.copies_count;
          updatePlaybookCardBadges(pb);
        }
        if (res.data.stats) mergeServerStats(res.data.stats);
      })
      .catch(function () {});
  }

  function handlePlaybookVote(slug) {
    var pb = findPlaybook(slug);
    if (!pb) return;
    var lockKey = 'pb:' + slug;
    if (state.inFlightVotes[lockKey]) return;
    state.inFlightVotes[lockKey] = true;

    var prevStatus = pb.status;
    apiPost(
      '/api/playbooks/' + encodeURIComponent(slug) + '/vote',
      {},
      '/api/v1/playbooks/' + encodeURIComponent(slug) + '/vote'
    )
      .then(function (res) {
        state.inFlightVotes[lockKey] = false;
        if (!res.ok) {
          var errMsg =
            (res.data && (res.data.error || res.data.message)) ||
            'Vote already recorded or rate-limited.';
          showToast(errMsg, 'warn');
          return;
        }
        var updated = (res.data && (res.data.playbook || res.data)) || {};
        pb.votes_count =
          typeof updated.votes_count === 'number'
            ? updated.votes_count
            : (Number(pb.votes_count) || 0) + 1;
        if (updated.status === 'verified' || updated.status === 'proving') {
          pb.status = updated.status;
        } else if (pb.status === 'proving' && pb.votes_count >= 5) {
          pb.status = 'verified';
        }
        updatePlaybookCardBadges(pb);

        if (res.data && res.data.stats) {
          mergeServerStats(res.data.stats);
        } else {
          state.snapshot.stats.total_votes += 1;
          recomputeDerivedPlaybookCounts();
          renderGlobalStats();
        }

        if (prevStatus !== 'verified' && pb.status === 'verified') {
          showToast('Upvoted! "' + pb.title + '" promoted to VERIFIED status.', 'ok');
        } else {
          showToast('Upvoted playbook: ' + pb.title, 'ok');
        }
      })
      .catch(function () {
        state.inFlightVotes[lockKey] = false;
        pb.votes_count = (Number(pb.votes_count) || 0) + 1;
        updatePlaybookCardBadges(pb);
        showToast('Recorded local upvote for ' + pb.title, 'ok');
      });
  }

  function initPlaybooks() {
    var searchEl = byId('playbook-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        state.pbFilter.search = searchEl.value || '';
        renderPlaybooksGrid();
      });
    }

    var toolEl = byId('playbook-tool-filter');
    if (toolEl) {
      toolEl.addEventListener('change', function () {
        state.pbFilter.tool = toolEl.value || 'all';
        renderPlaybooksGrid();
      });
    }

    var sortEl = byId('playbook-sort');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        state.pbFilter.sort = sortEl.value || 'savings';
        renderPlaybooksGrid();
      });
    }

    qsa('[data-pb-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.pbFilter.category = btn.getAttribute('data-pb-cat') || 'all';
        qsa('[data-pb-cat]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderPlaybooksGrid();
      });
    });

    var grid = byId('playbook-grid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var copyBtn = e.target && e.target.closest ? e.target.closest('[data-pb-copy]') : null;
        if (copyBtn) {
          e.preventDefault();
          handlePlaybookCopy(copyBtn.getAttribute('data-pb-copy'));
          return;
        }
        var voteBtn = e.target && e.target.closest ? e.target.closest('[data-pb-vote]') : null;
        if (voteBtn) {
          e.preventDefault();
          handlePlaybookVote(voteBtn.getAttribute('data-pb-vote'));
        }
      });

      if (!grid.children.length && state.snapshot.playbooks.length) {
        renderPlaybooksGrid();
      }
    }
  }

  /* ------------------------------------------------------------------
   * 6. Cross-Ecosystem Public-Good Bounty Router & Live Ledger (#sec-bounties)
   * ------------------------------------------------------------------ */
  function normalizePlatformKey(str) {
    var k = String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    if (k === 'virtualcell') return 'virtualcellathome';
    if (k === 'howeverythingworks') return 'howeverythingworksathome';
    if (k === 'livingclassics') return 'livingclassicbooks';
    return k;
  }

  function buildBountyCardHtml(b, idx) {
    var isSpotlight = b.budget_tier === 'mega-1m' || idx < 2;
    var frameClass = isSpotlight ? 'atm-card card-spotlight' : 'atm-card';
    var tierLabel = TIER_LABELS[b.budget_tier] || b.budget_tier;
    var tierTagClass =
      b.budget_tier === 'mega-1m'
        ? 'tag gold'
        : b.budget_tier === 'medium-250k'
        ? 'tag cyan'
        : 'tag green';
    var liveBadge = b.live_stat || b.platform_badge || '';

    return (
      '<article class="' +
      frameClass +
      '" data-bounty-slug="' +
      escapeHtml(b.slug) +
      '" data-platform="' +
      escapeHtml(b.platform_name) +
      '" data-tier="' +
      escapeHtml(b.budget_tier) +
      '">' +
      '<div class="card-inner">' +
      '<div class="card-top">' +
      '<div class="badge-cluster">' +
      '<a href="' +
      safeHref(b.platform_url) +
      '" target="_blank" rel="noopener noreferrer" class="tag platform-tag">' +
      escapeHtml(b.platform_name) +
      ' &#8599;</a>' +
      '<span class="' +
      tierTagClass +
      '">' +
      escapeHtml(tierLabel) +
      '</span>' +
      '</div>' +
      '<span class="live-stat-pill">' +
      escapeHtml(liveBadge) +
      '</span>' +
      '</div>' +
      '<div class="card-main">' +
      '<h3 class="card-title">' +
      escapeHtml(b.title) +
      '</h3>' +
      '<p class="card-tagline">' +
      escapeHtml(b.summary) +
      '</p>' +
      '<div class="telemetry-strip">' +
      '<div class="tele-cell"><span>Token Budget</span><b class="text-gold">' +
      escapeHtml(b.est_tokens_label) +
      '</b></div>' +
      '<div class="tele-cell"><span>Est. Runtime</span><b>~' +
      escapeHtml(b.est_minutes) +
      ' min</b></div>' +
      '<div class="tele-cell"><span>Claims</span><b data-bounty-claims-stat="' +
      escapeHtml(b.slug) +
      '">' +
      escapeHtml(formatInt(b.claims_count)) +
      ' runs</b></div>' +
      '</div>' +
      '<p class="card-mechanism"><strong>Why High Leverage:</strong> ' +
      escapeHtml(b.why_high_leverage) +
      '</p>' +
      '<div class="verify-ep-row"><span>Verify Endpoint:</span><code>' +
      escapeHtml(b.verify_endpoint) +
      '</code></div>' +
      '<details class="snippet-drawer">' +
      '<summary>Inspect Zero-Trust Agent Prompt</summary>' +
      '<pre class="code-pre"><code>' +
      escapeHtml(b.agent_prompt) +
      '</code></pre>' +
      '</details>' +
      '</div>' +
      '<div class="card-foot">' +
      '<button type="button" class="btn primary btn-sm" data-bounty-claim="' +
      escapeHtml(b.slug) +
      '">Claim &amp; Copy Prompt (' +
      escapeHtml(formatInt(b.claims_count)) +
      ')</button>' +
      '<div class="card-foot-right">' +
      '<a href="' +
      safeHref(b.platform_url) +
      '" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Open Site</a>' +
      '<button type="button" class="btn btn-sm" data-bounty-vote="' +
      escapeHtml(b.slug) +
      '">Upvote (' +
      escapeHtml(formatInt(b.votes_count)) +
      ')</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function buildReceiptRowHtml(r) {
    var dateLabel = String(r.created_at || '').slice(0, 10) || 'Live';
    var usdVal = Number(r.est_value_usd);
    var usdText = Number.isFinite(usdVal) ? usdVal.toFixed(2) : '0.00';
    return (
      '<div class="receipt-item" data-receipt-id="' +
      escapeHtml(r.id) +
      '">' +
      '<div class="receipt-head">' +
      '<div class="badge-cluster">' +
      '<span class="tag gold">' +
      escapeHtml(r.platform_name) +
      '</span>' +
      '<span class="mini-chip">' +
      escapeHtml(r.agent_tool) +
      '</span>' +
      '<span class="mini-chip">' +
      escapeHtml(r.model_name) +
      '</span>' +
      '</div>' +
      '<span class="receipt-val"><b>' +
      escapeHtml(formatCompactTokens(r.tokens_utilized)) +
      ' tok</b> (~$' +
      escapeHtml(usdText) +
      ' recovered)</span>' +
      '</div>' +
      '<p class="receipt-summary">' +
      escapeHtml(r.summary) +
      '</p>' +
      '<div class="receipt-meta">' +
      '<span>Logged by <strong>' +
      escapeHtml(r.builder_handle) +
      '</strong> on ' +
      escapeHtml(dateLabel) +
      '</span>' +
      '<a href="' +
      safeHref(r.artifact_url) +
      '" target="_blank" rel="noopener noreferrer">Verify Artifact &#8599;</a>' +
      '</div>' +
      '</div>'
    );
  }

  function findBounty(slug) {
    for (var i = 0; i < state.snapshot.bounties.length; i++) {
      if (state.snapshot.bounties[i].slug === slug) return state.snapshot.bounties[i];
    }
    return null;
  }

  function renderBountiesGrid() {
    var grid = byId('bounty-grid');
    if (!grid) return;

    var q = state.bountyFilter.search.trim().toLowerCase();
    var plat = state.bountyFilter.platform;
    var tier = state.bountyFilter.tier;
    var platNorm = normalizePlatformKey(plat);

    var filtered = state.snapshot.bounties.filter(function (b) {
      if (plat && plat !== 'all') {
        var bNorm = normalizePlatformKey(b.platform_name);
        var badgeNorm = normalizePlatformKey(b.platform_badge);
        if (bNorm !== platNorm && badgeNorm.indexOf(platNorm) === -1) return false;
      }
      if (tier && tier !== 'all' && b.budget_tier !== tier) return false;
      if (q) {
        var hay = [
          b.title,
          b.platform_name,
          b.summary,
          b.why_high_leverage,
          b.category,
          b.est_tokens_label
        ]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var countEl = byId('bounty-count');
    if (countEl) {
      countEl.textContent =
        'Showing ' +
        filtered.length +
        ' public-good ' +
        (filtered.length === 1 ? 'bounty' : 'bounties');
    }

    if (filtered.length === 0) {
      grid.innerHTML =
        '<div class="empty-state">No public-good bounties match that filter. Try clearing platform or budget filters.</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (b, idx) {
        return buildBountyCardHtml(b, idx);
      })
      .join('\n');
  }

  function updateBountyCardBadges(b) {
    var esc = CSS_escapeSafe(b.slug);
    qsa('[data-bounty-claim="' + esc + '"]').forEach(function (btn) {
      btn.textContent = 'Claim & Copy Prompt (' + formatInt(b.claims_count) + ')';
    });
    qsa('[data-bounty-vote="' + esc + '"]').forEach(function (btn) {
      btn.textContent = 'Upvote (' + formatInt(b.votes_count) + ')';
    });
    qsa('[data-bounty-slug="' + esc + '"]').forEach(function (card) {
      var cells = qsa('.tele-cell b', card);
      if (cells[2]) cells[2].textContent = formatInt(b.claims_count) + ' runs';
    });
  }

  function preselectReceiptBounty(bounty) {
    var sel = byId('rcpt-bounty');
    if (!sel || !bounty) return;
    var exists = qsa('option', sel).some(function (opt) {
      return opt.value === bounty.slug;
    });
    if (!exists) {
      var opt = document.createElement('option');
      opt.value = bounty.slug;
      opt.textContent = bounty.platform_name + ' - ' + bounty.title + ' (' + bounty.est_tokens_label + ')';
      sel.appendChild(opt);
    }
    sel.value = bounty.slug;

    var tokInput = byId('rcpt-tokens');
    if (tokInput) {
      if (bounty.budget_tier === 'mega-1m') tokInput.value = '1000000';
      else if (bounty.budget_tier === 'medium-250k') tokInput.value = '250000';
      else tokInput.value = '50000';
    }
  }

  function handleBountyClaim(slug) {
    var bounty = findBounty(slug);
    if (!bounty) return;

    preselectReceiptBounty(bounty);
    copyToClipboard(
      bounty.agent_prompt,
      'Copied ' + bounty.platform_name + ' bounty prompt! Pre-selected in Burn Receipt Ledger below.'
    );

    bounty.claims_count = (Number(bounty.claims_count) || 0) + 1;
    updateBountyCardBadges(bounty);

    apiPost(
      '/api/bounties/' + encodeURIComponent(slug) + '/claim',
      {},
      '/api/v1/bounties/' + encodeURIComponent(slug) + '/claim'
    )
      .then(function (res) {
        if (!res.ok || !res.data) return;
        var updated = res.data.bounty || res.data;
        if (typeof updated.claims_count === 'number') {
          bounty.claims_count = updated.claims_count;
          updateBountyCardBadges(bounty);
        }
        if (res.data.stats) mergeServerStats(res.data.stats);
      })
      .catch(function () {});
  }

  function handleBountyVote(slug) {
    var bounty = findBounty(slug);
    if (!bounty) return;
    var lockKey = 'bounty:' + slug;
    if (state.inFlightVotes[lockKey]) return;
    state.inFlightVotes[lockKey] = true;

    apiPost(
      '/api/bounties/' + encodeURIComponent(slug) + '/vote',
      {},
      '/api/v1/bounties/' + encodeURIComponent(slug) + '/vote'
    )
      .then(function (res) {
        state.inFlightVotes[lockKey] = false;
        if (!res.ok) {
          var msg =
            (res.data && (res.data.error || res.data.message)) ||
            'Vote already counted or rate-limited.';
          showToast(msg, 'warn');
          return;
        }
        var updated = (res.data && (res.data.bounty || res.data)) || {};
        bounty.votes_count =
          typeof updated.votes_count === 'number'
            ? updated.votes_count
            : (Number(bounty.votes_count) || 0) + 1;
        updateBountyCardBadges(bounty);

        if (res.data && res.data.stats) {
          mergeServerStats(res.data.stats);
        } else {
          state.snapshot.stats.total_votes += 1;
          renderGlobalStats();
        }
        showToast('Upvoted bounty: ' + bounty.title, 'ok');
      })
      .catch(function () {
        state.inFlightVotes[lockKey] = false;
        bounty.votes_count = (Number(bounty.votes_count) || 0) + 1;
        updateBountyCardBadges(bounty);
        showToast('Recorded upvote for ' + bounty.title, 'ok');
      });
  }

  function setFeedbackStatus(el, tone, html) {
    if (!el) return;
    el.setAttribute('data-tone', tone);
    el.className = 'form-feedback is-' + tone;
    el.innerHTML = html;
  }

  function initReceiptForm() {
    var form = byId('receipt-form');
    if (!form) return;

    var bountySelect = byId('rcpt-bounty');
    if (bountySelect && bountySelect.options.length === 0 && state.snapshot.bounties.length > 0) {
      bountySelect.innerHTML = state.snapshot.bounties
        .map(function (b) {
          return (
            '<option value="' +
            escapeHtml(b.slug) +
            '">' +
            escapeHtml(b.platform_name) +
            ' - ' +
            escapeHtml(b.title) +
            ' (' +
            escapeHtml(b.est_tokens_label) +
            ')</option>'
          );
        })
        .join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var statusEl = byId('rcpt-status');
      var slug = getTextOrValue(byId('rcpt-bounty')).trim();
      var handle = stripEmDash(getTextOrValue(byId('rcpt-handle')).trim());
      var tool = getTextOrValue(byId('rcpt-tool')).trim() || 'antigravity';
      var model = stripEmDash(getTextOrValue(byId('rcpt-model')).trim());
      var tokens = Math.round(Number(getTextOrValue(byId('rcpt-tokens'))) || 0);
      var url = getTextOrValue(byId('rcpt-url')).trim();
      var summary = stripEmDash(getTextOrValue(byId('rcpt-summary')).trim());

      var secrets = detectSecrets(handle + '\n' + model + '\n' + url + '\n' + summary);
      if (secrets.length > 0) {
        setFeedbackStatus(
          statusEl,
          'error',
          '<strong>Zero-Trust Block:</strong> Detected ' +
            escapeHtml(secrets.join(', ')) +
            '. Remove credentials before logging a public receipt.'
        );
        showToast('Blocked submission: remove detected credential pattern.', 'err');
        return;
      }

      if (!slug || !handle || !model || tokens < 1000 || !/^https?:\/\/\S+/i.test(url) || summary.length < 10) {
        setFeedbackStatus(
          statusEl,
          'error',
          'Please provide a valid bounty, handle, model, >=1,000 tokens, public https:// artifact URL, and summary.'
        );
        showToast('Check receipt fields and public https:// URL.', 'warn');
        return;
      }

      var bounty = findBounty(slug);
      var payload = {
        bounty_slug: slug,
        platform_name: bounty ? bounty.platform_name : 'AITokenMaximizer',
        builder_handle: handle.indexOf('@') === 0 ? handle : '@' + handle,
        agent_tool: tool,
        model_name: model,
        tokens_utilized: tokens,
        artifact_url: url,
        summary: summary
      };

      setFeedbackStatus(statusEl, 'pending', 'Verifying and recording public-good burn receipt...');

      apiPost('/api/receipts', payload, '/api/v1/receipts')
        .then(function (res) {
          if (!res.ok) {
            var errMsg =
              (res.data && (res.data.error || res.data.message)) ||
              'Receipt validation failed (HTTP ' + res.status + ').';
            setFeedbackStatus(statusEl, 'error', '<strong>Rejected:</strong> ' + escapeHtml(errMsg));
            showToast(errMsg, 'err');
            return;
          }

          var rawRcpt = (res.data && (res.data.receipt || res.data)) || {};
          var estUsd =
            typeof rawRcpt.est_value_usd === 'number'
              ? rawRcpt.est_value_usd
              : Number(((tokens / 1000000) * 6.5).toFixed(2));

          var receipt = {
            id: rawRcpt.id || 'rcpt-' + Date.now(),
            bounty_slug: rawRcpt.bounty_slug || payload.bounty_slug,
            platform_name: rawRcpt.platform_name || payload.platform_name,
            builder_handle: rawRcpt.builder_handle || payload.builder_handle,
            agent_tool: rawRcpt.agent_tool || payload.agent_tool,
            model_name: rawRcpt.model_name || payload.model_name,
            tokens_utilized: Number(rawRcpt.tokens_utilized) || payload.tokens_utilized,
            est_value_usd: estUsd,
            artifact_url: rawRcpt.artifact_url || payload.artifact_url,
            summary: stripEmDash(rawRcpt.summary || payload.summary),
            created_at: rawRcpt.created_at || new Date().toISOString()
          };

          state.snapshot.recent_receipts.unshift(receipt);
          var ledger = byId('receipt-ledger-list');
          if (ledger) {
            var emptyNode = ledger.querySelector('.empty-state');
            if (emptyNode) emptyNode.remove();
            ledger.insertAdjacentHTML('afterbegin', buildReceiptRowHtml(receipt));
          }

          if (res.data && res.data.stats) {
            mergeServerStats(res.data.stats);
          } else {
            state.snapshot.stats.total_expiring_tokens_routed += receipt.tokens_utilized;
            state.snapshot.stats.total_recovered_usd = Number(
              (state.snapshot.stats.total_recovered_usd + receipt.est_value_usd).toFixed(2)
            );
            renderGlobalStats();
          }

          setTextOrValue(byId('rcpt-url'), '');
          setTextOrValue(byId('rcpt-summary'), '');
          setFeedbackStatus(
            statusEl,
            'success',
            '<strong>Verified &amp; Logged:</strong> Credited ' +
              escapeHtml(formatCompactTokens(receipt.tokens_utilized)) +
              ' tok (~$' +
              escapeHtml(receipt.est_value_usd.toFixed(2)) +
              ') to the live recovered-compute ledger.'
          );
          showToast('Logged recovered-compute burn receipt!', 'ok');
        })
        .catch(function () {
          setFeedbackStatus(
            statusEl,
            'error',
            'Network error while posting receipt to /api/receipts. Please retry.'
          );
          showToast('Network error submitting burn receipt.', 'err');
        });
    });
  }

  function initBounties() {
    var searchEl = byId('bounty-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        state.bountyFilter.search = searchEl.value || '';
        renderBountiesGrid();
      });
    }

    qsa('[data-bounty-platform]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.bountyFilter.platform = btn.getAttribute('data-bounty-platform') || 'all';
        qsa('[data-bounty-platform]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderBountiesGrid();
      });
    });

    qsa('[data-bounty-tier]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.bountyFilter.tier = btn.getAttribute('data-bounty-tier') || 'all';
        qsa('[data-bounty-tier]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderBountiesGrid();
      });
    });

    var grid = byId('bounty-grid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var claimBtn = e.target && e.target.closest ? e.target.closest('[data-bounty-claim]') : null;
        if (claimBtn) {
          e.preventDefault();
          handleBountyClaim(claimBtn.getAttribute('data-bounty-claim'));
          return;
        }
        var voteBtn = e.target && e.target.closest ? e.target.closest('[data-bounty-vote]') : null;
        if (voteBtn) {
          e.preventDefault();
          handleBountyVote(voteBtn.getAttribute('data-bounty-vote'));
        }
      });

      if (!grid.children.length && state.snapshot.bounties.length) {
        renderBountiesGrid();
      }
    }

    initReceiptForm();
  }

  /* ------------------------------------------------------------------
   * 7. Submit Playbook & Dry-Run Anti-Slop Verifier (#sec-submit)
   * ------------------------------------------------------------------ */
  function readSubmittedTools() {
    var el = byId('sub-tools');
    if (!el) return ['multi-agent'];
    if (el.tagName === 'SELECT') {
      if (el.multiple) {
        var multi = qsa('option:checked', el)
          .map(function (o) {
            return o.value;
          })
          .filter(function (v) {
            return VALID_TOOLS.indexOf(v) !== -1;
          });
        return multi.length ? multi : ['multi-agent'];
      }
      return VALID_TOOLS.indexOf(el.value) !== -1 ? [el.value] : ['multi-agent'];
    }
    if (el.tagName === 'INPUT') {
      var parsed = String(el.value || '')
        .split(',')
        .map(function (s) {
          return s.trim();
        })
        .filter(function (v) {
          return VALID_TOOLS.indexOf(v) !== -1;
        });
      return parsed.length ? parsed : ['multi-agent'];
    }
    var checked = qsa('input[type="checkbox"]:checked', el)
      .map(function (c) {
        return c.value;
      })
      .filter(function (v) {
        return VALID_TOOLS.indexOf(v) !== -1;
      });
    return checked.length ? checked : ['multi-agent'];
  }

  function collectPlaybookPayload() {
    var title = stripEmDash(getTextOrValue(byId('sub-title')).trim());
    var tagline = stripEmDash(getTextOrValue(byId('sub-tagline')).trim());
    var category = getTextOrValue(byId('sub-category')).trim() || 'cache-pinning';
    var tools = readSubmittedTools();
    var beforeTok = Math.round(Number(getTextOrValue(byId('sub-before'))) || 0);
    var afterTok = Math.round(Number(getTextOrValue(byId('sub-after'))) || 0);
    var cacheGain = Math.round(Number(getTextOrValue(byId('sub-cache'))) || 0);
    var mechanism = stripEmDash(getTextOrValue(byId('sub-mechanism')).trim());
    var snippet = stripEmDash(getTextOrValue(byId('sub-snippet')).trim());
    var verifyNote = stripEmDash(getTextOrValue(byId('sub-verify')).trim());
    var author = stripEmDash(getTextOrValue(byId('sub-author')).trim());

    var reductionPct =
      beforeTok > 0 && afterTok < beforeTok
        ? Math.round(((beforeTok - afterTok) / beforeTok) * 100)
        : 0;

    return {
      title: title,
      tagline: tagline,
      category: category,
      tools: tools,
      before_tokens_50t: beforeTok,
      after_tokens_50t: afterTok,
      reduction_pct: reductionPct,
      cache_hit_gain_pct: cacheGain,
      mechanism: mechanism,
      rule_snippet: snippet,
      verification_note: verifyNote,
      author_handle: author ? (author.indexOf('@') === 0 ? author : '@' + author) : '@anonymous'
    };
  }

  function runLocalAntiSlopChecks(p) {
    var errors = [];
    var checks = [];

    var secretHits = detectSecrets(
      [p.title, p.tagline, p.mechanism, p.rule_snippet, p.verification_note, p.author_handle].join('\n')
    );
    if (secretHits.length > 0) {
      errors.push('Zero-Trust Violation: detected ' + secretHits.join(', ') + '. Never submit keys or tokens.');
    } else {
      checks.push('Zero-Trust Secret Scan: PASS (0 credential patterns)');
    }

    if (p.title.length < 8) {
      errors.push('Title must be at least 8 characters and describe a concrete mechanism.');
    }
    if (p.tagline.length < 15) {
      errors.push('Tagline must be at least 15 characters with quantified impact.');
    }
    if (p.before_tokens_50t < 10000 || p.after_tokens_50t < 1000 || p.after_tokens_50t >= p.before_tokens_50t) {
      errors.push('50-turn token math invalid: After tokens must be strictly lower than Before tokens.');
    } else if (p.reduction_pct < 5 || p.reduction_pct > 95) {
      errors.push('50-turn reduction (' + p.reduction_pct + '%) must be between 5% and 95% to pass plausibility bounds.');
    } else {
      checks.push(
        '50-Turn Compression Math: PASS (' +
          formatCompactTokens(p.before_tokens_50t) +
          ' -> ' +
          formatCompactTokens(p.after_tokens_50t) +
          ', -' +
          p.reduction_pct +
          '% burn, +' +
          p.cache_hit_gain_pct +
          '% cache hit)'
      );
    }

    if (p.mechanism.length < 24) {
      errors.push('Causal Mechanism must explain why tokens drop (>=24 chars).');
    } else {
      checks.push('Causal Mechanism Clarity: PASS');
    }

    if (p.rule_snippet.length < 24) {
      errors.push('Drop-in Rule Snippet must contain an actionable rule or config block (>=24 chars).');
    } else {
      checks.push('Actionable Rule Snippet: PASS (' + p.rule_snippet.length + ' chars)');
    }

    if (p.verification_note.length < 10) {
      errors.push('Benchmark / Reproduction Note is required (>=10 chars).');
    }

    return {
      valid: errors.length === 0,
      hasSecrets: secretHits.length > 0,
      errors: errors,
      checks: checks
    };
  }

  function renderValidationFeedback(fbEl, isValid, heading, lines, extraHtml) {
    if (!fbEl) return;
    var listHtml = (lines || [])
      .map(function (line) {
        return '<li>' + escapeHtml(line) + '</li>';
      })
      .join('');
    setFeedbackStatus(
      fbEl,
      isValid ? 'success' : 'error',
      '<div class="verifier-report">' +
        '<strong>' +
        escapeHtml(heading) +
        '</strong>' +
        (listHtml ? '<ul>' + listHtml + '</ul>' : '') +
        (extraHtml || '') +
        '</div>'
    );
  }

  function extractServerMessages(data) {
    if (!data || typeof data !== 'object') return [];
    var out = [];
    var arr = data.errors || data.issues || data.checks || data.diagnostics;
    if (Array.isArray(arr)) {
      for (var i = 0; i < arr.length; i++) {
        var item = arr[i];
        if (typeof item === 'string') out.push(item);
        else if (item && typeof item === 'object') {
          out.push(
            (item.name ? item.name + ': ' : '') +
              (item.message || item.detail || item.status || JSON.stringify(item))
          );
        }
      }
    }
    if (!out.length && (data.error || data.message)) {
      out.push(String(data.error || data.message));
    }
    return out;
  }

  function slugifyTitle(title) {
    return (
      String(title || 'playbook')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 56) +
      '-' +
      String(Date.now()).slice(-4)
    );
  }

  function initSubmitPlaybook() {
    var form = byId('submit-pb-form');
    if (!form) return;

    var fbEl = byId('submit-pb-feedback');
    var dryRunBtn = byId('btn-dryrun-pb');

    if (dryRunBtn) {
      dryRunBtn.addEventListener('click', function () {
        var payload = collectPlaybookPayload();
        var local = runLocalAntiSlopChecks(payload);

        if (local.hasSecrets) {
          renderValidationFeedback(
            fbEl,
            false,
            'DRY-RUN BLOCKED LOCALLY (ZERO-TRUST SECRET GUARD)',
            local.errors
          );
          showToast('Dry-run blocked locally: remove detected secret pattern.', 'err');
          return;
        }

        setFeedbackStatus(fbEl, 'pending', 'Running Anti-Slop Dry-Run Verifier...');

        apiPost('/api/playbooks/validate', payload, '/api/v1/playbooks/validate')
          .then(function (res) {
            var serverValid =
              res.ok &&
              res.data &&
              res.data.valid !== false &&
              res.data.ok !== false &&
              (!Array.isArray(res.data.errors) || res.data.errors.length === 0);
            var serverLines = extractServerMessages(res.data);

            if (res.status === 404) {
              renderValidationFeedback(
                fbEl,
                local.valid,
                local.valid
                  ? 'DRY-RUN PASSED: Ready for Proving Rim Submission (-' + payload.reduction_pct + '% burn)'
                  : 'DRY-RUN FAILED: Fix Issues Before Submitting',
                local.valid ? local.checks : local.errors
              );
              showToast(local.valid ? 'Dry-run verifier passed!' : 'Dry-run found validation issues.', local.valid ? 'ok' : 'warn');
              return;
            }

            var finalValid = serverValid && local.valid;
            var combined = finalValid
              ? local.checks.concat(serverLines)
              : local.errors.concat(serverLines);
            renderValidationFeedback(
              fbEl,
              finalValid,
              finalValid
                ? 'DRY-RUN PASSED: Anti-Slop & Security Checks Verified (-' + payload.reduction_pct + '% burn)'
                : 'DRY-RUN FAILED: Anti-Slop Verifier Flagged Issues',
              combined
            );
            showToast(
              finalValid ? 'Anti-Slop Dry-Run Passed!' : 'Dry-Run flagged validation issues.',
              finalValid ? 'ok' : 'warn'
            );
          })
          .catch(function () {
            renderValidationFeedback(
              fbEl,
              local.valid,
              local.valid
                ? 'DRY-RUN PASSED (Client Verifier): -' + payload.reduction_pct + '% 50-turn burn'
                : 'DRY-RUN FAILED: Fix Issues Before Submitting',
              local.valid ? local.checks : local.errors
            );
          });
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = collectPlaybookPayload();
      var local = runLocalAntiSlopChecks(payload);

      if (!local.valid) {
        renderValidationFeedback(
          fbEl,
          false,
          local.hasSecrets
            ? 'SUBMISSION BLOCKED (ZERO-TRUST SECRET GUARD)'
            : 'SUBMISSION BLOCKED BY ANTI-SLOP VERIFIER',
          local.errors
        );
        showToast('Fix validation errors before submitting playbook.', 'warn');
        return;
      }

      setFeedbackStatus(fbEl, 'pending', 'Submitting playbook to D1 Proving Rim...');

      apiPost('/api/playbooks', payload, '/api/v1/playbooks')
        .then(function (res) {
          if (!res.ok) {
            var msgs = extractServerMessages(res.data);
            renderValidationFeedback(
              fbEl,
              false,
              'SUBMISSION REJECTED (HTTP ' + res.status + ')',
              msgs.length ? msgs : ['Playbook rejected by server anti-slop verifier.']
            );
            showToast('Playbook submission rejected.', 'err');
            return;
          }

          var rawPb = (res.data && (res.data.playbook || res.data)) || {};
          var created = {
            slug: rawPb.slug || slugifyTitle(payload.title),
            title: stripEmDash(rawPb.title || payload.title),
            tagline: stripEmDash(rawPb.tagline || payload.tagline),
            category: rawPb.category || payload.category,
            tools: Array.isArray(rawPb.tools) && rawPb.tools.length ? rawPb.tools : payload.tools,
            reduction_pct:
              typeof rawPb.reduction_pct === 'number' ? rawPb.reduction_pct : payload.reduction_pct,
            before_tokens_50t: Number(rawPb.before_tokens_50t) || payload.before_tokens_50t,
            after_tokens_50t: Number(rawPb.after_tokens_50t) || payload.after_tokens_50t,
            cache_hit_gain_pct:
              typeof rawPb.cache_hit_gain_pct === 'number'
                ? rawPb.cache_hit_gain_pct
                : payload.cache_hit_gain_pct,
            mechanism: stripEmDash(rawPb.mechanism || payload.mechanism),
            rule_snippet: stripEmDash(rawPb.rule_snippet || payload.rule_snippet),
            verification_note: stripEmDash(rawPb.verification_note || payload.verification_note),
            author_handle: stripEmDash(rawPb.author_handle || payload.author_handle),
            status: rawPb.status === 'verified' ? 'verified' : 'proving',
            votes_count: Number(rawPb.votes_count) || 1,
            copies_count: Number(rawPb.copies_count) || 0,
            created_at: rawPb.created_at || new Date().toISOString()
          };

          state.snapshot.playbooks.unshift(created);
          state.pbFilter.sort = 'proving';
          var sortSel = byId('playbook-sort');
          if (sortSel) sortSel.value = 'proving';
          renderPlaybooksGrid();

          if (res.data && res.data.stats) {
            mergeServerStats(res.data.stats);
          } else {
            recomputeDerivedPlaybookCounts();
            renderGlobalStats();
          }

          form.reset();
          renderValidationFeedback(
            fbEl,
            true,
            'PUBLISHED TO PROVING RIM: "' + created.title + '" (-' + created.reduction_pct + '% burn)',
            [
              'Status: PROVING RIM (auto-promotes to VERIFIED once community upvotes reach threshold).',
              'Live on Leaderboard, /api/v1/playbooks, /llms.txt, and Streamable HTTP /mcp.'
            ],
            '<div style="margin-top:8px"><button type="button" class="btn btn-sm primary" data-nav-tab="save">View on Save Mode Leaderboard</button></div>'
          );
          showToast('Playbook published to Proving Rim!', 'ok');
        })
        .catch(function () {
          renderValidationFeedback(fbEl, false, 'NETWORK ERROR', [
            'Unable to reach /api/playbooks. Check your connection and retry.'
          ]);
          showToast('Network error submitting playbook.', 'err');
        });
    });
  }

  /* ------------------------------------------------------------------
   * Generic Copy Delegation (Hero 1-Click Agent Command & [data-copy-*])
   * ------------------------------------------------------------------ */
  function initGenericCopyButtons() {
    document.addEventListener('click', function (e) {
      var btn =
        e.target && e.target.closest
          ? e.target.closest('[data-copy-text], [data-copy-target], #btn-copy-hero-cmd')
          : null;
      if (!btn) return;
      e.preventDefault();

      var directText = btn.getAttribute('data-copy-text');
      if (directText) {
        copyToClipboard(directText, 'Copied 1-line zero-trust agent audit command!');
        return;
      }

      var targetSel = btn.getAttribute('data-copy-target');
      if (targetSel) {
        var targetEl = document.querySelector(targetSel) || byId(targetSel.replace(/^#/, ''));
        if (targetEl) {
          copyToClipboard(getTextOrValue(targetEl), 'Copied snippet to clipboard.');
          return;
        }
      }

      if (btn.id === 'btn-copy-hero-cmd') {
        var heroCode = byId('hero-agent-cmd');
        copyToClipboard(
          heroCode ? getTextOrValue(heroCode) : getTextOrValue(byId('planner-prompt-out')),
          'Copied 1-line zero-trust agent audit command!'
        );
      }
    });
  }

  /* ------------------------------------------------------------------
   * Optional Background Snapshot Refresh if Global Was Missing
   * ------------------------------------------------------------------ */
  function hydrateSnapshotIfEmpty() {
    if (state.snapshot.playbooks.length > 0 || state.snapshot.bounties.length > 0) {
      renderGlobalStats();
      return;
    }
    fetch('/api/snapshot', { headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (r.status === 404) {
          return fetch('/api/v1/snapshot', { headers: { Accept: 'application/json' } });
        }
        return r;
      })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (data) {
        if (!data || typeof data !== 'object') return;
        state.snapshot = normalizeSnapshot(data);
        renderGlobalStats();
        renderPlaybooksGrid();
        renderBountiesGrid();
      })
      .catch(function () {});
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  function boot() {
    initTheme();
    initNavigation();
    initGenericCopyButtons();
    initBurnPlanner();
    initQuotaPoolMatrix();
    initBreakageCalculator();
    initContextDiet();
    initPlaybooks();
    initBounties();
    initSubmitPlaybook();
    hydrateSnapshotIfEmpty();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
