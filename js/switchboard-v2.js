// ============================================================================
// MAGB EXECUTIVE PORTAL v2.0.0 — 8-BIT / 16-BIT FIREHOUSE SWITCHBOARD SHELL
// 5 Playable Skins • 71 External HD 128x128 Icons • Inset Footer • FCM Push
// Ask Janine Photo & Receipt Drop • Pending Recruits Queue • Member Tile Toggles
// ============================================================================
(function initMagbSwitchboardV2() {
  'use strict';

  const BANNERS = {
    gb1984:    'https://lh3.googleusercontent.com/d/1gYO_jr0SuPdIWH6V-UdPlxzBfh-m9ijR=w1600',
    synthwave: 'https://lh3.googleusercontent.com/d/1xNWWkczemQ9kTXD_8C8qF5obvtdPtL7e=w1600',
    rgb:       'https://lh3.googleusercontent.com/d/15-VRPnfaGSsgkF2GiL3xEHUdoLr1c-nx=w1600',
    atc:       'https://lh3.googleusercontent.com/d/1NPQRFuCTmkjwwDyLilrB2J-QZ0Pb7fFT=w1600',
    sumerian:  'https://lh3.googleusercontent.com/d/1gYO_jr0SuPdIWH6V-UdPlxzBfh-m9ijR=w1600'
  };

  const ECTO_SPRITES = {
    gb1984:    './icons/ecto_1984_clean.png',
    synthwave: 'https://lh3.googleusercontent.com/d/11O-DU2708l5xjrfOF6-fzeY3hb_Z0g0w',
    rgb:       './icons/ecto_rgb.png?v=2.2.3',
    atc:       './icons/ecto_2016.png',
    sumerian:  './icons/ecto_gozer_clean.png'
  };

  const SKINS = [
    { id: 'gb1984',    name: 'Default (1984)',        badge: 'Ecto-Lime • Midnight Slate' },
    { id: 'synthwave', name: 'Synthwave 80s',         badge: 'Neon Sunset • Pastel Icons' },
    { id: 'rgb',       name: 'The Real Ghostbusters', badge: 'SNES Cobalt • 4 Jumpsuits' },
    { id: 'atc',       name: 'Answer the Call 2016',  badge: 'Blueprint • Safety Orange' },
    { id: 'sumerian',  name: 'Sumerian / Gozer',      badge: 'Obsidian • Monster Icons' }
  ];

  const SKIN_ICONS = {
    gb1984:    { events:'15', rsvp:'2', photos:'20', dispatch:'7', janine:'44', polls:'9', roster:'16', merch:'21', workshop:'5', expenses:'18', docs:'48', settings:'45', treasury:'32', signoff:'1', reports:'reports_gb' },
    synthwave: { events:'synth_ferrari', rsvp:'sw_2', photos:'sw_20', dispatch:'sw_7', janine:'sw_44', polls:'sw_9', roster:'sw_16', merch:'sw_merch', workshop:'sw_5', expenses:'sw_18', docs:'sw_48', settings:'sw_45', treasury:'sw_32', signoff:'sw_1', reports:'reports_sw' },
    rgb:       { events:'rgb_ecto', rsvp:'42', photos:'rgb_egon', dispatch:'rgb_dispatch', janine:'30', polls:'rgb_polls', roster:'27', merch:'rgb_merch', workshop:'23', expenses:'rgb_expenses', docs:'rgb_docs', settings:'46', treasury:'rgb_treasury', signoff:'41', reports:'reports_rgb' },
    atc:       { events:'28', rsvp:'43', photos:'atc_kevin_sax', dispatch:'atc_dispatch', janine:'31', polls:'atc_polls', roster:'24', merch:'atc_merch', workshop:'22', expenses:'atc_expenses', docs:'atc_docs', settings:'47', treasury:'atc_treasury', signoff:'29', reports:'reports_atc' },
    sumerian:  { events:'gozer_ecto', rsvp:'40', photos:'39', dispatch:'33', janine:'25', polls:'37', roster:'8', merch:'35', workshop:'13', expenses:'sumerian_expenses', docs:'53', settings:'36', treasury:'38', signoff:'14', reports:'reports_sumerian' }
  };

  const SUBNAV_ICONS = {
    events:   ['15', '58', '20'],
    dispatch: ['7', '48', '17'],
    roster:   ['16', '58', '27'],
    merch:    ['21', '12', '49'],
    workshop: ['5', '22'],
    treasury: ['32', '18', '1']
  };

  const DEFAULT_TILES = [
    { id:'events',   bank:'field',     title:'Events',    sub:'Calendar & Intake',   subtabs:['Troop Calendar & Details', 'Event Intake & Leads', 'Event Feedback'] },
    { id:'rsvp',     bank:'field',     title:'RSVP',      sub:'In / Maybe / Out',    subtabs:[] },
    { id:'photos',   bank:'field',     title:'Photos',    sub:'Shared Drive',        subtabs:[] },
    { id:'dispatch', bank:'firehouse', title:'Dispatch',  sub:'Action Center & Alerts', subtabs:['Action Center', 'Announcements', 'Work Orders'] },
    { id:'janine',   bank:'firehouse', title:'Ask Janine',sub:'AI Help & Drop',      subtabs:[] },
    { id:'polls',    bank:'firehouse', title:'Polls',     sub:'Crew Voting',         subtabs:[] },
    { id:'roster',   bank:'firehouse', title:'Roster',    sub:'Crew & Recruits',     subtabs:['Active & Rookies', 'Pending Recruits'] },
    { id:'merch',    bank:'firehouse', title:'Merch',     sub:'Stock & Raffles',     subtabs:['Merch Inventory & Sales', 'Raffles & Prize Draws', 'Storage Locations'] },
    { id:'workshop', bank:'firehouse', title:'Workshop',  sub:'Sets & Builds',       subtabs:['Sets & Props', 'Workshop Builds'] },
    { id:'expenses', bank:'firehouse', title:'Expenses',  sub:'Submit Receipt',      subtabs:[] },
    { id:'docs',     bank:'firehouse', title:'Docs',      sub:"Tobin's Guide",       subtabs:[] },
    { id:'settings', bank:'firehouse', title:'Settings',  sub:'Skins & Layout',      subtabs:[] },
    { id:'treasury', bank:'command',   title:'Treasury',  sub:'Deposits & Charity',  subtabs:['Overview & Bank', 'Income', 'Charities & Payouts'], treasurerOnly:true },
    { id:'signoff',  bank:'command',   title:'Sign-Off',  sub:'Chief Approvals',     subtabs:[] },
    { id:'reports',  bank:'command',   title:'Reports',   sub:'Exports & AI Summaries', subtabs:[] }
  ];

  const SUMERIAN_LABELS = {
    events:'Portals', rsvp:'Summons', photos:'Visions', dispatch:'Screams',
    janine:'Oracle', polls:'Omens', roster:'Acolytes', merch:'Relics',
    workshop:'Forge', expenses:'Tithes', docs:'Scrolls', settings:'Rituals',
    treasury:'Vault', signoff:'Decrees', reports:'Chronicles'
  };

  const v2 = {
    skin: (() => {
      try {
        const s = localStorage.getItem('magb_v2_skin') || 'gb1984';
        return SKINS.some(x => x.id === s) ? s : 'gb1984';
      } catch (_e) { return 'gb1984'; }
    })(),
    crtOn: (() => { try { return localStorage.getItem('magb_v2_crt') !== '0'; } catch (_e) { return true; } })(),
    sfxOn: (() => { try { return localStorage.getItem('magb_v2_sfx') === '1'; } catch (_e) { return false; } })(),
    backlitOn: (() => { try { return localStorage.getItem('magb_v2_backlit') !== '0'; } catch (_e) { return true; } })(),
    activeTile: null,
    activeSubTab: 0,
    jiggleMode: false,
    tileOrder: (() => {
      try {
        const saved = JSON.parse(localStorage.getItem('magb_v2_tile_order') || 'null');
        if (Array.isArray(saved) && saved.length) return saved;
      } catch (_e) {}
      return DEFAULT_TILES.map(t => t.id);
    })(),
    hiddenTiles: (() => {
      try {
        const saved = JSON.parse(localStorage.getItem('magb_v2_hidden_tiles') || '[]');
        return Array.isArray(saved) ? saved : [];
      } catch (_e) { return []; }
    })(),
    janineMessages: [
      { role: 'bot', text: "Ghostbusters, whaddaya want? Ask me about upcoming troops, open tasks, crew stats — or tap 📎 to drop an Event Photo or Expense Receipt and I'll route it for you." }
    ],
    pendingDrop: null,
    photoSearch: '',
    photoCounts: (() => { try { return JSON.parse(localStorage.getItem('magb_v2_photo_counts') || '{}') || {}; } catch (_e) { return {}; } })(),
    photoCountsLoading: false,
    photoCountsLoaded: false,
    janineThinking: false, // { file, dataUrl, mode: 'photo'|'receipt', targetEvent, parsedReceipt, busy }
    memberTileToggles: {
      events:true, rsvp:true, photos:true, dispatch:true, janine:true, polls:true,
      roster:true, merch:true, workshop:true, receipts:true, expenses:true, docs:true, settings:true
    }
  };

  window.magbV2 = v2;

  // --- Lightweight Web Audio 8-Bit Chiptune SFX (OFF by default) ---
  let audioCtx = null;
  function syncLegacySfxFlag() {
    try { if (typeof window.magbSetSfxEnabled === 'function') window.magbSetSfxEnabled(!!v2.sfxOn); } catch (_e) {}
  }
  syncLegacySfxFlag();

  function playSfx(type) {
    if (!v2.sfxOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const tone = (freq, startOff, dur, wave, vol) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = wave || 'square';
        osc.frequency.setValueAtTime(freq, now + startOff);
        gain.gain.setValueAtTime(vol || 0.05, now + startOff);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + startOff + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + startOff);
        osc.stop(now + startOff + dur + 0.01);
      };
      if (type === 'open') {
        // PKE dual-chirp
        tone(523.25, 0.00, 0.055, 'square', 0.045);
        tone(783.99, 0.045, 0.065, 'square', 0.05);
        tone(1046.5, 0.095, 0.08, 'triangle', 0.055);
      } else if (type === 'back') {
        // Descending power-down
        tone(493.88, 0.00, 0.05, 'square', 0.045);
        tone(329.63, 0.045, 0.06, 'square', 0.045);
        tone(220.0, 0.095, 0.08, 'triangle', 0.04);
      } else if (type === 'confirm') {
        // 3-note Proton Power-Up arpeggio
        tone(523.25, 0.00, 0.05, 'square', 0.045);
        tone(659.25, 0.045, 0.05, 'square', 0.045);
        tone(783.99, 0.09, 0.055, 'square', 0.05);
        tone(1046.5, 0.135, 0.10, 'triangle', 0.06);
      } else if (type === 'delete') {
        // Low ghost-trap thud
        tone(220.0, 0.00, 0.07, 'sawtooth', 0.05);
        tone(123.47, 0.06, 0.11, 'sawtooth', 0.05);
      } else if (type === 'toggle') {
        // Crisp mechanical switch clack
        tone(740.0, 0.00, 0.035, 'triangle', 0.05);
        tone(587.33, 0.03, 0.045, 'square', 0.035);
      } else if (type === 'tab' || type === 'subtab') {
        // Quick arcade subtab tick
        tone(659.25, 0.00, 0.04, 'square', 0.04);
        tone(880.0, 0.035, 0.05, 'triangle', 0.045);
      } else {
        // Subtle UI button tap
        tone(540.0, 0.00, 0.04, 'triangle', 0.045);
      }
    } catch (_e) {}
  }

  if (!window.__magbV2SfxDelegated) {
    window.__magbV2SfxDelegated = true;
    document.addEventListener('click', (e) => {
      if (!v2.sfxOn) return;
      const btn = e.target && e.target.closest ? e.target.closest('button, [role="button"], a.hq-btn') : null;
      if (!btn || btn.disabled) return;
      const oc = String(btn.getAttribute('onclick') || '');
      if (btn.classList.contains('switch-key') || btn.classList.contains('subtab') || btn.classList.contains('skin-card') ||
          /magbV2(OpenTile|GoHome|SelectSubTab|SetSkin|Toggle)\b/.test(oc)) return;
      const txt = (btn.textContent || btn.getAttribute('aria-label') || '').toLowerCase();
      if (/delete|remove|trash|clear|revoke|sign out/.test(txt)) playSfx('delete');
      else if (/save|approve|submit|send|export|csv|pdf|email|ai|push|confirm|add |create/.test(txt)) playSfx('confirm');
      else if (/cancel|close|back|←|✕|×/.test(txt)) playSfx('back');
      else if (/toggle|on|off|shown|hidden/.test(txt)) playSfx('toggle');
      else playSfx('tap');
    }, true);
  }

  function getLiveState() {
    try {
      if (typeof state !== 'undefined' && state) return state;
    } catch (_e) {}
    return window.state || {};
  }

  function getRoleInfo() {
    let badgeEmail = '';
    try {
      const b = document.getElementById('exec-auth-badge');
      if (b && b.textContent) {
        const m = b.textContent.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
        if (m) badgeEmail = m[0].toLowerCase().trim();
      }
    } catch (_e) {}
    const email = (window.currentUserEmail || badgeEmail || localStorage.getItem('magb_exec_user_email') || '').toLowerCase().trim();
    let liveAdmin = false;
    let liveRole = '';
    try { if (typeof isAppAdmin !== 'undefined') liveAdmin = !!isAppAdmin; } catch (_e) {}
    try { if (typeof serverRole !== 'undefined' && serverRole) liveRole = String(serverRole).toLowerCase(); } catch (_e) {}
    try { if (!liveRole && typeof currentRole !== 'undefined' && currentRole) liveRole = String(currentRole).toLowerCase(); } catch (_e) {}
    const isAdmin = !!(liveAdmin || window.isCurrentUserAdmin || email === 'david@maghostbusters.com');
    const isTreasurer = !!(isAdmin || liveRole === 'treasurer' || window.isCurrentUserTreasurer || ['josh@maghostbusters.com', 'davem@maghostbusters.com'].includes(email));
    return { email, isAdmin, isTreasurer, label: isAdmin ? 'ADMIN' : (isTreasurer ? 'TREASURER' : 'EXEC') };
  }

  function tileLabel(t) {
    if (v2.skin === 'sumerian' && SUMERIAN_LABELS[t.id]) return SUMERIAN_LABELS[t.id];
    if (v2.skin === 'atc' && t.id === 'janine') return 'Ask Kevin';
    return t.title;
  }

  function iconSrc(tileId) {
    const map = SKIN_ICONS[v2.skin] || SKIN_ICONS.gb1984;
    const key = map[tileId] || '15';
    return `./icons/${key}.png`;
  }

  function subnavIconSrc(tileId, idx) {
    if (tileId === 'events' && idx === 0) return iconSrc('events');
    if (v2.skin === 'synthwave' && tileId === 'dispatch' && idx === 0) return './icons/sw_7.png';
    const arr = SUBNAV_ICONS[tileId];
    const key = (arr && arr[idx]) || (SKIN_ICONS[v2.skin] && SKIN_ICONS[v2.skin][tileId]) || '15';
    return `./icons/${key}.png`;
  }

  function getCurrentExecIdentity() {
    let name = '';
    try { if (typeof getSignedInExecName === 'function') name = String(getSignedInExecName() || '').trim(); } catch (_e) {}
    const email = getRoleInfo().email || '';
    return { name: name.toLowerCase(), email: email.toLowerCase() };
  }

  function hasExecVotedPoll(p, idInfo) {
    if (!p) return false;
    const me = idInfo.name;
    const myEmail = idInfo.email;
    const matchesMe = (s) => {
      const v = String(s || '').trim().toLowerCase();
      if (!v) return false;
      if (me && me !== 'executive' && (v === me || v.includes(me) || me.includes(v))) return true;
      if (myEmail && v === myEmail) return true;
      return false;
    };
    const isMc = String(p['Poll Type'] || '').trim() === 'Multiple Choice';
    if (isMc) {
      try {
        const raw = p['Options'];
        const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        const votes = (obj && obj.votes && typeof obj.votes === 'object') ? obj.votes : {};
        if (Object.keys(votes).some(matchesMe)) return true;
      } catch (_e) {}
    } else {
      const yeas = String(p['Yea'] || '').split(',').map(s => s.trim()).filter(Boolean);
      const nays = String(p['Nay'] || '').split(',').map(s => s.trim()).filter(Boolean);
      if ([...yeas, ...nays].some(matchesMe)) return true;
    }
    return false;
  }

  function getExecReadAlertsSet() {
    try { return new Set(JSON.parse(localStorage.getItem('magb_exec_read_alerts_v1') || '[]').map(String)); } catch (_e) { return new Set(); }
  }

  function markExecAlertsRead() {
    const st = getLiveState();
    const alerts = Array.isArray(st.alerts) ? st.alerts : [];
    const readSet = getExecReadAlertsSet();
    let changed = false;
    alerts.forEach(a => {
      const k = String(a && (a['Alert ID'] || a._row) || '');
      if (k && !readSet.has(k)) { readSet.add(k); changed = true; }
    });
    if (changed) {
      try { localStorage.setItem('magb_exec_read_alerts_v1', JSON.stringify(Array.from(readSet).slice(-200))); } catch (_e) {}
    }
  }

  function isTaskForExecUser(t, idInfo) {
    if (!t || /done|complete|closed/i.test(String(t.Status || t.status || ''))) return false;
    const assignee = String(t['Assigned To'] || t.assignedTo || t.Assignee || '').trim().toLowerCase();
    if (!assignee || /^(all|anyone|unassigned|exec|board|team|everyone)$/i.test(assignee)) return true;
    if (idInfo.name && idInfo.name !== 'executive' && (assignee.includes(idInfo.name) || idInfo.name.includes(assignee))) return true;
    if (idInfo.email && assignee.includes(idInfo.email)) return true;
    return false;
  }

  function getLiveCounts() {
    const st = getLiveState();
    const idInfo = getCurrentExecIdentity();
    const readAlerts = getExecReadAlertsSet();
    const intakes = Array.isArray(st.intake) ? st.intake.filter(r => /new|pending|inquiry/i.test(String(r.Stage || r.Status || ''))).length : 0;
    const recruits = Array.isArray(st.members) ? st.members.filter(m => /pending|applicant|recruit/i.test(String(m.Status || '')) && !/^rookie$/i.test(String(m.Status || ''))).length : 0;
    const tasks = Array.isArray(st.tasks) ? st.tasks.filter(t => isTaskForExecUser(t, idInfo)).length : 0;
    const unreadAlerts = Array.isArray(st.alerts)
      ? st.alerts.filter(a => {
          if (!a || a.expired || /archived/i.test(String(a.Status || ''))) return false;
          const k = String(a['Alert ID'] || a._row || '');
          return !k || !readAlerts.has(k);
        }).length
      : 0;
    const polls = Array.isArray(st.polls)
      ? st.polls.filter(p => !/closed|ended/i.test(String(p.Status || '')) && !hasExecVotedPoll(p, idInfo)).length
      : 0;
    const approvals = Array.isArray(st.pendingUpdates) ? st.pendingUpdates.filter(x => String(x.Status || 'Pending').trim().toLowerCase() === 'pending').length : 0;
    const total = intakes + recruits + tasks + unreadAlerts + polls + approvals;
    if (typeof window.magbUpdateAppBadge === 'function') window.magbUpdateAppBadge(total);
    return {
      events: intakes,
      dispatch: tasks + unreadAlerts,
      polls,
      roster: recruits,
      signoff: approvals,
      total
    };
  }

  function applyBodyClasses() {
    const b = document.body;
    b.classList.add('v2-active', 'bg-grid');
    SKINS.forEach(s => b.classList.remove('skin-' + s.id));
    b.classList.add('skin-' + v2.skin);
    // Strip any retired skin classes if lingering
    ['nostromo-mode', 'theme-gb1989', 'theme-light', 'theme-synthwave-hc', 'sumerian-glyphs'].forEach(c => b.classList.remove(c));
    b.classList.toggle('crt-on', !!v2.crtOn);
    b.classList.toggle('alerts-backlit', !!v2.backlitOn);
    b.classList.toggle('v2-backlit-off', !v2.backlitOn);
    const isHome = !v2.activeTile;
    const isCustom = v2.activeTile === 'janine' || v2.activeTile === 'settings' || v2.activeTile === 'photos' || v2.activeTile === 'reports' || (v2.activeTile === 'roster' && v2.activeSubTab === 1) || (v2.activeTile === 'dispatch' && v2.activeSubTab === 0);
    b.classList.toggle('v2-home-open', isHome);
    b.classList.toggle('v2-tool-open', !isHome && !isCustom);
    b.classList.toggle('v2-custom-panel-open', isCustom);
  }

  function renderBannerHtml() {
    const bannerImg = BANNERS[v2.skin] || BANNERS.gb1984;
    const ectoImg = ECTO_SPRITES[v2.skin] || ECTO_SPRITES.gb1984;
    let logoHtml = '';
    if (v2.skin === 'gb1984') {
      logoHtml = `
        <svg viewBox="-15 -10 950 215" role="img" aria-label="Massachusetts Ghostbusters" style="height:82px;width:auto;max-width:94%;overflow:visible;">
          <defs>
            <filter id="v2BlueGlow" x="-25%" y="-35%" width="150%" height="170%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b2" />
              <feColorMatrix in="b1" type="matrix" values="0 0 0 0 0.30 0 0 0 0 0.64 0 0 0 0 1.00 0 0 0 0.95 0" result="g1" />
              <feColorMatrix in="b2" type="matrix" values="0 0 0 0 0.20 0 0 0 0 0.55 0 0 0 0 1.00 0 0 0 0.65 0" result="g2" />
              <feMerge><feMergeNode in="g2"/><feMergeNode in="g1"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <g filter="url(#v2BlueGlow)" font-family="Cinzel, Georgia, serif" font-weight="900">
            <text x="38" y="74" font-size="44" letter-spacing="9" fill="#05070B" stroke="#4DA3FF" stroke-width="2.2" paint-order="stroke fill">MASSACHUSETTS</text>
            <text x="34" y="164" font-size="88" letter-spacing="4" fill="#05070B" stroke="#4DA3FF" stroke-width="3.2" paint-order="stroke fill">GHOSTBUSTERS</text>
          </g>
        </svg>`;
    } else if (v2.skin === 'rgb') {
      logoHtml = `<div class="brand-kicker">THE REAL</div><h1 class="brand-logo">MASSACHUSETTS GHOSTBUSTERS</h1>`;
    } else {
      logoHtml = `<div class="brand-kicker">MASSACHUSETTS</div><h1 class="brand-logo">GHOSTBUSTERS</h1>`;
    }
    return `
      <div class="hero-banner">
        <img class="banner-bg" src="${bannerImg}" alt="" onerror="this.style.display='none'" />
        <div class="banner-vignette"></div>
        <div class="logo-overlay">${logoHtml}</div>
        <img class="ecto-cruiser" src="${ectoImg}" alt="Ecto-1" />
      </div>
      <div class="skin-trim-bar"></div>
    `;
  }

  function orderedTiles() {
    const map = new Map(DEFAULT_TILES.map(t => [t.id, t]));
    const out = [];
    v2.tileOrder.forEach(id => { if (map.has(id)) { out.push(map.get(id)); map.delete(id); } });
    map.forEach(t => out.push(t));
    return out;
  }

  function renderSwitchKey(t, counts) {
    const badge = counts[t.id] || 0;
    const hasBadge = badge > 0;
    return `
      <button type="button" class="switch-key ${hasBadge ? 'has-badge' : ''}" data-v2-tile="${t.id}"
        onclick="window.magbV2TileClick('${t.id}')">
        <span class="key-cursor">▶</span>
        ${v2.jiggleMode ? `<span class="hide-pill" title="Hide tile" onclick="event.stopPropagation();window.magbV2HideTile('${t.id}')">−</span>` : ''}
        ${hasBadge && !v2.jiggleMode ? `<span class="badge key-badge">${badge}</span>` : ''}
        <img src="${iconSrc(t.id)}" alt="${tileLabel(t)}" />
        <span class="switch-title">${tileLabel(t)}</span>
        <span class="switch-sub">${t.sub}</span>
        ${v2.jiggleMode ? `
          <span class="jiggle-arrows" onclick="event.stopPropagation()">
            <span class="jiggle-arrow-btn" role="button" title="Move Left" onclick="event.stopPropagation();window.magbV2MoveTileInBank('${t.id}', -1)">◀</span>
            <span class="jiggle-arrow-btn" role="button" title="Move Right" onclick="event.stopPropagation();window.magbV2MoveTileInBank('${t.id}', 1)">▶</span>
          </span>` : ''}
      </button>
    `;
  }

  function normalizePhotoKey(name, dt) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function lookupPhotoCount(name, dt) {
    const key = normalizePhotoKey(name, dt);
    if (!key) return null;
    if (typeof v2.photoCounts[key] === 'number') return v2.photoCounts[key];
    for (const [k, val] of Object.entries(v2.photoCounts || {})) {
      if (typeof val !== 'number') continue;
      const nk = normalizePhotoKey(k);
      if (nk === key || (key.length >= 4 && nk.includes(key))) return val;
    }
    return v2.photoCountsLoaded ? 0 : null;
  }
  window.magbV2RecordPhotoCount = (name, dt, count) => {
    const key = normalizePhotoKey(name, dt);
    if (!key) return;
    v2.photoCounts[key] = Number(count) || 0;
    try { localStorage.setItem('magb_v2_photo_counts', JSON.stringify(v2.photoCounts)); } catch (_e) {}
    if (v2.activeTile === 'photos') renderV2();
  };
  async function loadExecPhotoCounts() {
    if (v2.photoCountsLoading || v2.photoCountsLoaded) return;
    if (typeof postSheetAction !== 'function') return;
    v2.photoCountsLoading = true;
    if (v2.activeTile === 'photos') renderV2();
    try {
      const res = await postSheetAction({ action: 'listEventPhotoCounts' });
      if (res && res.ok && res.counts && typeof res.counts === 'object') {
        const next = { ...v2.photoCounts };
        for (const [fname, cnt] of Object.entries(res.counts)) {
          next[normalizePhotoKey(fname)] = Number(cnt) || 0;
        }
        v2.photoCounts = next;
        v2.photoCountsLoaded = true;
        try { localStorage.setItem('magb_v2_photo_counts', JSON.stringify(v2.photoCounts)); } catch (_e) {}
      }
    } catch (_e) {}
    v2.photoCountsLoading = false;
    if (v2.activeTile === 'photos') renderV2();
  }

  function renderPhotosPanel() {
    const st = getLiveState();
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const escJs = (x) => String(x == null ? '' : x).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const q = String(v2.photoSearch || '').trim().toLowerCase();
    const toIso = (ev) => {
      const raw = String(ev['Start Date'] || ev['Date'] || ev['Event Date'] || ev.date || '').trim();
      if (typeof normIsoDate === 'function') return normIsoDate(raw) || '9999-12-31';
      return raw || '9999-12-31';
    };
    const allEvents = (Array.isArray(st.events) ? st.events.slice() : []).sort((a, b) => toIso(a).localeCompare(toIso(b)));
    const filtered = allEvents.filter(e => {
      if (!q) return true;
      const hay = `${e['Event Name'] || e.title || ''} ${e['Date'] || e['Event Date'] || ''} ${e['City/Town'] || e['Location'] || ''}`.toLowerCase();
      return hay.includes(q);
    });

    return `
      <div class="v2-custom-panel">
        <div class="v2-card">
          <div class="v2-action-head">
            <h3>📸 Event Photos — Shared Drive</h3>
            <a href="https://drive.google.com/drive/folders/0AHUGJKkScZgBUk9PVA" target="_blank" rel="noopener" class="hq-btn" style="text-decoration:none;background:var(--accent);color:#05060a;border-color:#000;">📁 Open Drive ↗</a>
          </div>
          <p style="font-size:12px;color:#94a3b8;margin:4px 0 10px;">Pick any troop below to browse or upload photos straight into its Shared Drive album.</p>
          <input type="text" value="${esc(v2.photoSearch)}" placeholder="Search events by name, date, or town..."
            oninput="window.magbV2SetPhotoSearch(this.value)"
            style="width:100%;box-sizing:border-box;background:#050811;color:#fff;border:1px solid var(--border-soft);padding:8px 10px;font-size:12.5px;margin-bottom:10px;" />
          ${v2.photoCountsLoading ? `<div style="margin-bottom:10px;padding:7px 10px;border:1px solid var(--border-soft);background:rgba(5,8,18,0.65);font-size:11px;color:#cbd5e1;text-align:center;">📡 Checking album photo counts<span class="v2-thinking-dots"><span></span><span></span><span></span></span><div class="v2-pke-bar"></div></div>` : ''}
          <div id="v2-photos-event-list" style="display:flex;flex-direction:column;gap:8px;">
            ${filtered.length ? filtered.slice(0, 60).map(e => {
              const name = String(e['Event Name'] || e.title || 'Event').trim();
              const dt = String(e['Date'] || e['Event Date'] || e.date || '').trim();
              const loc = String(e['City/Town'] || e['Location'] || '').trim();
              const cnt = lookupPhotoCount(name, dt);
              const badgeHtml = cnt === null
                ? (v2.photoCountsLoading
                    ? `<span class="v2-album-badge">Scanning<span class="v2-thinking-dots"><span></span><span></span><span></span></span></span>`
                    : `<span class="v2-album-badge">Tap to check</span>`)
                : (cnt > 0
                    ? `<span class="v2-album-badge has-photos">📸 ${cnt} ${cnt === 1 ? 'photo' : 'photos'}</span>`
                    : `<span class="v2-album-badge">0 photos • Empty</span>`);
              return `
                <div class="v2-photo-event-card">
                  <div>
                    <div style="font-weight:900;font-size:13px;color:#f8fafc;">${esc(name)}</div>
                    <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${esc([dt, loc].filter(Boolean).join(' • ') || 'Shared Drive Album')}</div>
                  </div>
                  <div class="v2-photo-event-foot">
                    ${badgeHtml}
                    <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;white-space:nowrap;margin-left:auto;"
                      onclick="window.magbV2OpenEventPhotos('${escJs(name)}', '${escJs(dt)}')">📸 Photos</button>
                  </div>
                </div>`;
            }).join('') : '<div style="font-size:12px;color:#94a3b8;padding:12px 0;text-align:center;">No matching events found.</div>'}
          </div>
        </div>
      </div>`;
  }

  function renderActionCenterPanel() {
    const st = getLiveState();
    const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const escJs = (v) => String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

    const recruits = Array.isArray(st.members)
      ? st.members.filter(m => /pending|applicant|recruit/i.test(String(m.Status || '')) && !/^rookie$/i.test(String(m.Status || '')))
      : [];
    const intakes = Array.isArray(st.intake)
      ? st.intake.filter(r => /new|pending|inquiry/i.test(String(r.Stage || r.Status || '')))
      : [];
    const idInfo = getCurrentExecIdentity();
    const readAlerts = getExecReadAlertsSet();
    const tasks = Array.isArray(st.tasks)
      ? st.tasks.filter(t => isTaskForExecUser(t, idInfo))
      : [];
    const polls = Array.isArray(st.polls)
      ? st.polls.filter(p => !/closed|ended/i.test(String(p.Status || '')) && !hasExecVotedPoll(p, idInfo))
      : [];
    const approvals = Array.isArray(st.pendingUpdates) ? st.pendingUpdates.filter(x => String(x.Status || 'Pending').trim().toLowerCase() === 'pending') : [];
    const alerts = Array.isArray(st.alerts)
      ? st.alerts.filter(a => {
          if (!a || a.expired || /archived/i.test(String(a.Status || ''))) return false;
          const k = String(a['Alert ID'] || a._row || '');
          return !k || !readAlerts.has(k);
        })
      : [];

    const totalItems = recruits.length + intakes.length + tasks.length + polls.length + approvals.length + alerts.length;
    if (!totalItems) {
      return `
        <div class="v2-custom-panel">
          <div class="v2-card" style="text-align:center;padding:24px 16px;">
            <div style="font-size:28px;margin-bottom:8px;">✅</div>
            <h3 style="margin-bottom:6px;">All Clear at the Firehouse</h3>
            <p style="font-size:12.5px;color:#94a3b8;margin:0 0 14px;">No pending recruits, event intakes, open work orders, polls, or announcements need attention right now.</p>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(1)">📢 Post Announcement</button>
              <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(2)">📋 New Work Order</button>
            </div>
          </div>
        </div>`;
    }

    const sections = [];

    if (recruits.length) {
      sections.push(`
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>🆕 Pending Recruits <span class="v2-action-count">${recruits.length}</span></h3>
            <button type="button" class="hq-btn" onclick="window.magbV2OpenTile('roster', 1)">Open Roster →</button>
          </div>
          ${recruits.slice(0, 5).map(r => {
            const name = esc(r['Full Name'] || 'Applicant');
            const email = esc(r['Email Address'] || '');
            const city = esc(r['City/Town'] || r.City || '');
            const mid = escJs(r['Member ID'] || '');
            const row = Number(r._row) || 0;
            return `
              <div class="v2-recruit-row">
                <div>
                  <div style="font-weight:900;font-size:13px;color:#f8fafc;">${name}</div>
                  <div style="font-size:11px;color:#94a3b8;">${email}${city ? ' • ' + city : ''}</div>
                </div>
                <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;"
                  onclick="window.magbV2ApproveRecruit(${row}, '${mid}', '${escJs(r['Full Name'] || 'Applicant')}')">
                  ✓ Approve → Rookie
                </button>
              </div>`;
          }).join('')}
        </div>`);
    }

    if (intakes.length) {
      sections.push(`
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>📥 New Event Intakes <span class="v2-action-count">${intakes.length}</span></h3>
            <button type="button" class="hq-btn" onclick="window.magbV2OpenTile('events', 1)">Review Intakes →</button>
          </div>
          ${intakes.slice(0, 5).map(r => {
            const title = esc(r['Event Name'] || r['Organization'] || r['Contact Name'] || 'Event Inquiry');
            const dt = esc(r['Event Date'] || r['Date'] || r['Preferred Date'] || '');
            const city = esc(r['City/Town'] || r['Location'] || r['City'] || '');
            const stage = esc(r['Stage'] || r['Status'] || 'New');
            return `
              <div class="v2-recruit-row">
                <div>
                  <div style="font-weight:900;font-size:13px;color:#f8fafc;">${title}</div>
                  <div style="font-size:11px;color:#94a3b8;">${[dt, city, stage].filter(Boolean).join(' • ')}</div>
                </div>
                <button type="button" class="hq-btn" onclick="window.magbV2OpenTile('events', 1)">Open →</button>
              </div>`;
          }).join('')}
        </div>`);
    }

    if (tasks.length) {
      sections.push(`
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>📋 Open Work Orders <span class="v2-action-count">${tasks.length}</span></h3>
            <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(2)">All Work Orders →</button>
          </div>
          ${tasks.slice(0, 5).map(t => {
            const title = esc(t['Task Title'] || t['Title'] || t.title || 'Work Order');
            const who = esc(t['Assigned To'] || t['Assignee'] || '');
            const due = esc(t['Due Date'] || '');
            return `
              <div class="v2-recruit-row">
                <div>
                  <div style="font-weight:900;font-size:13px;color:#f8fafc;">${title}</div>
                  <div style="font-size:11px;color:#94a3b8;">${[who, due ? 'Due ' + due : ''].filter(Boolean).join(' • ') || 'Open'}</div>
                </div>
                <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(2)">Open →</button>
              </div>`;
          }).join('')}
        </div>`);
    }

    if (approvals.length) {
      sections.push(`
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>🛡️ Chief Sign-Offs Pending <span class="v2-action-count">${approvals.length}</span></h3>
            <button type="button" class="hq-btn" onclick="window.magbV2OpenTile('signoff', 0)">Review Sign-Off →</button>
          </div>
          <p style="font-size:12px;color:#cbd5e1;margin:0;">${approvals.length} crew submission${approvals.length === 1 ? '' : 's'} waiting for officer sign-off.</p>
        </div>`);
    }

    if (polls.length) {
      sections.push(`
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>🗳️ Open Crew Polls <span class="v2-action-count">${polls.length}</span></h3>
            <button type="button" class="hq-btn" onclick="window.magbV2OpenTile('polls', 0)">Vote Now →</button>
          </div>
          ${polls.slice(0, 4).map(p => {
            const q = esc(p['Question'] || p['Title'] || 'Crew Poll');
            const aud = esc(p['Audience'] || 'All Crew');
            return `
              <div class="v2-recruit-row">
                <div>
                  <div style="font-weight:900;font-size:13px;color:#f8fafc;">${q}</div>
                  <div style="font-size:11px;color:#94a3b8;">${aud}</div>
                </div>
                <button type="button" class="hq-btn" onclick="window.magbV2OpenTile('polls', 0)">Vote →</button>
              </div>`;
          }).join('')}
        </div>`);
    }

    if (alerts.length) {
      sections.push(`
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>📢 Active Announcements <span class="v2-action-count">${alerts.length}</span></h3>
            <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(1)">View Board →</button>
          </div>
          ${alerts.slice(0, 4).map(a => {
            const title = esc(a['Title'] || 'Announcement');
            const pri = /urgent|code red/i.test(String(a['Priority'] || '')) ? '🚨 CODE RED' : '📢 Announcement';
            const dt = esc(a['Timestamp'] || a['Date'] || '');
            return `
              <div class="v2-recruit-row">
                <div>
                  <div style="font-weight:900;font-size:13px;color:#f8fafc;">${title}</div>
                  <div style="font-size:11px;color:#94a3b8;">${[pri, dt].filter(Boolean).join(' • ')}</div>
                </div>
                <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(1)">Read →</button>
              </div>`;
          }).join('')}
        </div>`);
    }

    return `<div class="v2-custom-panel">${sections.join('')}</div>`;
  }

  function renderPendingRecruitsPanel() {
    const st = getLiveState();
    const allMembers = Array.isArray(st.members) ? st.members : [];
    const recruits = allMembers
      .map((m, idx) => ({ m, idx }))
      .filter(({ m }) => /pending|applicant|recruit/i.test(String(m.Status || '')) && !/^rookie$/i.test(String(m.Status || '')));
    if (!recruits.length) {
      return `
        <div class="v2-custom-panel">
          <div class="v2-card">
            <h3>Pending Recruits Queue</h3>
            <p style="font-size:13px;color:#cbd5e1;margin:0;">All caught up — no pending membership applications waiting for review.</p>
          </div>
        </div>`;
    }
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `
      <div class="v2-custom-panel">
        <div class="v2-card">
          <h3>Pending Recruits (${recruits.length}) — Review, Approve, or Delete</h3>
          ${recruits.map(({ m: r, idx }) => {
            const rawName = String(r['Full Name'] || 'Applicant');
            const name = esc(rawName);
            const email = esc(r['Email Address'] || '');
            const phone = esc(r['Phone Number'] || r.Phone || '');
            const city = esc(r['City/Town'] || r.City || '');
            const stCode = esc(r['State'] || '');
            const loc = [city, stCode].filter(Boolean).join(', ');
            const discord = esc(r['Discord Handle'] || r.Discord || '');
            const gear = esc(r['Gear / Equipment'] || r['Gear / Props'] || r.Gear || '');
            const notes = esc(r['Notes'] || r['Application Notes'] || '');
            const mid = String(r['Member ID'] || '').replace(/'/g, '');
            const row = Number(r._row) || 0;
            const safeJsName = rawName.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
            const metaLine = [email, phone, loc].filter(Boolean).join(' • ');
            const extraBits = [];
            if (discord) extraBits.push(`Discord: ${discord}`);
            if (gear) extraBits.push(`Gear: ${gear}`);
            if (notes) extraBits.push(notes);
            return `
              <div class="v2-recruit-row" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="min-width:0;">
                  <div style="font-weight:900;font-size:13.5px;color:#f8fafc;">${name}</div>
                  ${metaLine ? `<div style="font-size:11.5px;color:#94a3b8;margin-top:2px;overflow-wrap:anywhere;">${metaLine}</div>` : ''}
                  ${extraBits.length ? `<div style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.35;overflow-wrap:anywhere;">${extraBits.join(' • ')}</div>` : ''}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                  <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;"
                    onclick="window.magbV2ApproveRecruit(${row}, '${mid}', '${safeJsName}')">
                    ✓ Approve → Rookie
                  </button>
                  <button type="button" class="hq-btn"
                    onclick="window.magbV2ViewRecruit(${idx})">
                    👁 View / Edit
                  </button>
                  <button type="button" class="hq-btn" style="color:#fca5a5;border-color:rgba(248,113,113,0.55);"
                    onclick="window.magbV2DeleteRecruit(${idx}, '${safeJsName}')">
                    🗑 Delete
                  </button>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function renderJaninePanel() {
    const isKevin = v2.skin === 'atc';
    const events = Array.isArray(getLiveState().events) ? getLiveState().events : [];
    const drop = v2.pendingDrop;
    let confirmHtml = '';
    if (drop) {
      const evOptions = events.slice(0, 30).map(e => {
        const title = String(e['Event Name'] || e.title || 'Event');
        const dt = String(e['Event Date'] || e.date || '');
        const label = dt ? `${dt} — ${title}` : title;
        const sel = drop.targetEvent === title ? 'selected' : '';
        return `<option value="${title.replace(/"/g, '&quot;')}" ${sel}>${label.replace(/</g, '&lt;')}</option>`;
      }).join('');
      confirmHtml = `
        <div class="v2-confirm-card">
          <div style="display:flex;gap:10px;align-items:center;">
            <img src="${drop.dataUrl}" alt="Preview" style="width:68px;height:68px;object-fit:cover;border:2px solid var(--accent);" />
            <div style="flex:1;min-width:0;">
              <div style="font-weight:900;font-size:12px;color:var(--accent-2);text-transform:uppercase;">1-Tap Confirm Drop</div>
              <div style="font-size:11.5px;color:#cbd5e1;margin-top:3px;">
                Mode:
                <select onchange="window.magbV2SetDropMode(this.value)" style="background:#050811;color:#fff;border:1px solid var(--border-soft);padding:3px 6px;font-size:11.5px;">
                  <option value="photo" ${drop.mode === 'photo' ? 'selected' : ''}>📷 Event Photo → Shared Drive (Zero AI Quota)</option>
                  <option value="receipt" ${drop.mode === 'receipt' ? 'selected' : ''}>🧾 Expense Receipt → Gemini Vision Scan</option>
                </select>
              </div>
              ${drop.mode === 'photo' ? `
                <div style="margin-top:6px;">
                  <select onchange="window.magbV2SetDropEvent(this.value)" style="width:100%;background:#050811;color:#fff;border:1px solid var(--border-soft);padding:4px 6px;font-size:11.5px;">
                    ${evOptions || '<option value="General">General Event Photos</option>'}
                  </select>
                </div>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="hq-btn" onclick="window.magbV2CancelDrop()">Cancel</button>
            <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" ${drop.busy ? 'disabled' : ''}
              onclick="window.magbV2ConfirmDrop()">
              ${drop.busy ? 'Working...' : (drop.mode === 'photo' ? '✓ Upload to Event Photos' : '✓ Scan Receipt with Gemini')}
            </button>
          </div>
        </div>`;
    }
    const repIcon = iconSrc('janine');
    const repName = isKevin ? 'Ask Kevin' : 'Ask Janine';
    return `
      <div class="v2-custom-panel">
        <div class="v2-card v2-janine-card">
          <div class="v2-janine-head">
            <img class="v2-janine-avatar" src="${repIcon}" alt="${repName}" />
            <div class="v2-janine-head-text">
              <h3>${repName}</h3>
              <p>HQ Receptionist • Photo &amp; Receipt Drop</p>
            </div>
          </div>
          <div class="v2-janine-log" id="v2-janine-log">
            ${v2.janineMessages.map(m => m.role === 'bot'
              ? `<div class="v2-msg-row bot"><img class="v2-msg-avatar" src="${repIcon}" alt="" /><div class="v2-msg bot">${String(m.text).replace(/</g, '&lt;').replace(/\n/g, '<br/>')}</div></div>`
              : `<div class="v2-msg user">${String(m.text).replace(/</g, '&lt;').replace(/\n/g, '<br/>')}</div>`
            ).join('')}
            ${v2.janineThinking ? `
              <div class="v2-msg-row bot">
                <img class="v2-msg-avatar" src="${repIcon}" alt="" />
                <div class="v2-msg bot" style="min-width:170px;">
                  <span>${isKevin ? 'Kevin is looking into it' : 'Janine is checking HQ'}</span><span class="v2-thinking-dots"><span></span><span></span><span></span></span>
                  <div class="v2-pke-bar" style="margin:6px 0 0;max-width:160px;"></div>
                </div>
              </div>` : ''}
          </div>
          <div class="v2-janine-composer">
            <label class="hq-btn v2-janine-clip" title="Drop Event Photo or Expense Receipt" style="cursor:pointer;">
              📎
              <input type="file" accept="image/*" style="display:none;" onchange="window.magbV2HandleDropFile(this)" />
            </label>
            <input id="v2-janine-input" type="text" placeholder="${isKevin ? 'Ask Kevin or drop a photo...' : 'Ask Janine or drop a photo...'}"
              onkeydown="if(event.key==='Enter'){window.magbV2SendJanine();}" />
            <button type="button" class="hq-btn v2-janine-send" style="background:var(--accent);color:#05060a;border-color:#000;" ${v2.janineThinking ? 'disabled' : ''} onclick="window.magbV2SendJanine()">${v2.janineThinking ? '...' : 'Send'}</button>
          </div>
          ${confirmHtml}
        </div>
      </div>`;
  }

  function renderReportsPanel() {
    const role = getRoleInfo();
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const curYear = (() => {
      const sel = document.getElementById('finance-year-select');
      return sel && sel.value ? sel.value : String(new Date().getFullYear());
    })();
    const yearOpts = (() => {
      const sel = document.getElementById('finance-year-select');
      if (sel && sel.options && sel.options.length) {
        return Array.from(sel.options).map(o => `<option value="${esc(o.value)}" ${o.value === curYear ? 'selected' : ''}>${esc(o.textContent)}</option>`).join('');
      }
      const y = new Date().getFullYear();
      return [y, y - 1, y - 2, 'ALL'].map(v => `<option value="${v}" ${String(v) === curYear ? 'selected' : ''}>${v === 'ALL' ? 'All Years' : v}</option>`).join('');
    })();

    const card = (title, desc, badge, buttonsHtml) => `
      <div style="background:rgba(2,6,23,0.68);border:2px solid var(--border);padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <strong style="font-size:13px;color:var(--text-main);">${title}</strong>
            ${badge ? `<span style="font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;padding:2px 6px;border:1px solid var(--accent);color:var(--accent);">${badge}</span>` : ''}
          </div>
          <p style="font-size:11.5px;color:#94a3b8;line-height:1.45;margin:0;">${desc}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${buttonsHtml}
        </div>
      </div>`;

    return `
      <div class="v2-custom-panel">
        <div class="v2-card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <h3 style="margin:0 0 2px 0;">${v2.skin === 'sumerian' ? 'Chronicles & Exports' : 'Reports & Exports Hub'}</h3>
            <p style="font-size:11.5px;color:#94a3b8;margin:0;">Every CSV, printable PDF, emailed packet, and AI executive summary in one clean place.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;">
            <span>Report Year:</span>
            <select class="hq-btn" style="padding:6px 10px;" onchange="window.magbV2SetReportYear(this.value)">
              ${yearOpts}
            </select>
          </label>
        </div>

        <div class="v2-card">
          <h3>Operations &amp; Crew Reports</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            ${card(
              'Merchandise & Inventory Valuation',
              'Full catalog stock, SKUs, storage locations, unit cost, retail value totals, and low-stock count.',
              'Live Stock',
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('merch','csv')">⬇ CSV</button>
               <button type="button" class="hq-btn" onclick="window.magbRunReport('merch','pdf')">🖨️ Print / PDF</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('merch','email')">✉️ Email</button>`
            )}
            ${card(
              'Active Roster & Dues Directory',
              `Active crew, rookies, and applicants with contact details, roles, Discord handles, and ${curYear} dues status.`,
              curYear,
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('roster','csv')">⬇ CSV</button>
               <button type="button" class="hq-btn" onclick="window.magbRunReport('roster','pdf')">🖨️ Print / PDF</button>`
            )}
            ${card(
              'Season Events & Attendance',
              `Scheduled and completed ${curYear} troops with venues, event leads, and In / Maybe / Out RSVP headcounts.`,
              curYear,
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('events','csv')">⬇ CSV</button>
               <button type="button" class="hq-btn" onclick="window.magbRunReport('events','pdf')">🖨️ Print / PDF</button>`
            )}
            ${card(
              '✨ AI Event Feedback Summary',
              'Synthesizes post-event crew feedback into top wins, recurring friction points, and next-troop action items.',
              'AI Brief',
              `<button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('ai_feedback')">✨ Generate AI Summary</button>`
            )}
          </div>
        </div>

        ${role.isTreasurer ? `
        <div class="v2-card" style="border-color:var(--accent);">
          <h3>Treasury &amp; 501(c)(3) Financial Reports</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            ${card(
              'Expenses & Receipts Packet',
              `Itemized ${curYear} expenses with vendor, category, payment method, and receipt links. Emailing bundles all receipts into a read-only Drive folder.`,
              'Treasurer',
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('expenses','csv')">⬇ CSV</button>
               <button type="button" class="hq-btn" onclick="window.magbRunReport('expenses','pdf')">🖨️ Print / PDF</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('expenses','email')">✉️ Email + Receipts</button>`
            )}
            ${card(
              'Year-End 501(c)(3) Financial Summary',
              `Consolidated ${curYear} bank deposits, direct donations, membership dues, operating expenses, and charity disbursements.`,
              '501(c)(3)',
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('yearend','csv')">⬇ CSV</button>
               <button type="button" class="hq-btn" onclick="window.magbRunReport('yearend','pdf')">🖨️ Print / PDF</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('yearend','email')">✉️ Email Summary</button>`
            )}
            ${card(
              '✨ AI Board Financial Summary',
              `Board-ready executive narrative of ${curYear} cash position, fundraising channels, operating spend, and charity payouts.`,
              'AI Brief',
              `<button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('ai_finance')">✨ Generate AI Board Brief</button>`
            )}
          </div>
        </div>` : ''}
      </div>
    `;
  }

  window.magbV2SetReportYear = (yr) => {
    const sel = document.getElementById('finance-year-select');
    if (sel) {
      sel.value = yr;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    playSfx('toggle');
    renderV2();
  };

  function renderSettingsPanel() {
    const role = getRoleInfo();
    const pushEnabled = (() => { try { return localStorage.getItem('magb_v2_push') === '1' && Notification.permission === 'granted'; } catch (_e) { return false; } })();
    const tiles = orderedTiles();
    const memberToggleKeys = [
      ['events','Events'], ['rsvp','RSVP'], ['photos','Photos'], ['dispatch','Dispatch'],
      ['janine','Ask Janine'], ['polls','Polls'], ['roster','Roster'],
      ['workshop','Workshop'], ['receipts','Receipts'], ['docs','Docs']
    ];
    return `
      <div class="v2-custom-panel">
        <div class="v2-card">
          <h3>5 Playable Skins</h3>
          <div class="skin-grid">
            ${SKINS.map(s => `
              <button type="button" class="skin-card ${v2.skin === s.id ? 'active' : ''}" onclick="window.magbV2SetSkin('${s.id}')">
                <strong style="font-size:12px;">${s.name}</strong><br/>
                <span style="font-size:10.5px;color:#94a3b8;">${s.badge}</span>
              </button>`).join('')}
          </div>
        </div>

        <div class="v2-card">
          <h3>Display, Alerts &amp; Push Notifications</h3>
          <div class="toggle-row">
            <span><strong>Backlit Alert Tiles</strong> <small style="color:#94a3b8;">(ON by default)</small></span>
            <button type="button" class="hq-btn" onclick="window.magbV2Toggle('backlitOn','magb_v2_backlit')">${v2.backlitOn ? 'ON' : 'OFF'}</button>
          </div>
          <div class="toggle-row">
            <span><strong>CRT Scanlines</strong> <small style="color:#94a3b8;">(ON by default)</small></span>
            <button type="button" class="hq-btn" onclick="window.magbV2Toggle('crtOn','magb_v2_crt')">${v2.crtOn ? 'ON' : 'OFF'}</button>
          </div>
          <div class="toggle-row">
            <span><strong>8-Bit Chiptune SFX</strong> <small style="color:#94a3b8;">(OFF by default)</small></span>
            <button type="button" class="hq-btn" onclick="window.magbV2Toggle('sfxOn','magb_v2_sfx')">${v2.sfxOn ? 'ON' : 'OFF'}</button>
          </div>
          <div class="toggle-row">
            <span><strong>Lock-Screen Push Alerts (FCM)</strong> <small style="color:#94a3b8;">(Tasks, Intakes &amp; Recruits)</small></span>
            <button type="button" class="hq-btn" onclick="window.magbV2TogglePush()">${pushEnabled ? 'ENABLED' : 'ENABLE PUSH'}</button>
          </div>
        </div>

        <div class="v2-card">
          <h3>Switchboard Layout Personalization</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <button type="button" class="hq-btn" onclick="window.magbV2StartJiggle()">✋ Enter Jiggle Mode</button>
            <button type="button" class="hq-btn" onclick="window.magbV2ResetLayout()">↺ Reset Default Layout</button>
          </div>
          ${tiles.map((t, i) => {
            const hidden = v2.hiddenTiles.includes(t.id);
            return `
              <div class="toggle-row">
                <span style="display:inline-flex;align-items:center;gap:8px;">
                  <img src="${iconSrc(t.id)}" alt="" style="width:24px;height:24px;image-rendering:pixelated;" />
                  <strong>${tileLabel(t)}</strong>
                </span>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="hq-btn" onclick="window.magbV2MoveTile('${t.id}', -1)" ${i === 0 ? 'disabled' : ''}>▲</button>
                  <button type="button" class="hq-btn" onclick="window.magbV2MoveTile('${t.id}', 1)" ${i === tiles.length - 1 ? 'disabled' : ''}>▼</button>
                  <button type="button" class="hq-btn" onclick="window.magbV2ToggleTileVisibility('${t.id}')">${hidden ? 'HIDDEN' : 'SHOWN'}</button>
                </div>
              </div>`;
          }).join('')}
        </div>

        ${role.isAdmin ? `
        <div class="v2-card" style="border-color:var(--accent);">
          <h3>Admin Controls (david@maghostbusters.com)</h3>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbOpenBackendSettings && window.magbOpenBackendSettings()">⚙ Backend Admin Settings (API Keys / Sync / Triggers)</button>
            <button type="button" class="hq-btn" onclick="window.magbLoadFromFirestore && window.magbLoadFromFirestore({ silent: false })">🔄 Reload Firestore</button>
            <button type="button" class="hq-btn" onclick="document.getElementById('btn-fb-push')?.click()">☁️ Push Sheet → Firestore</button>
            <button type="button" class="hq-btn" onclick="window.magbV2RunAddToIntake()">📥 Sync Add-to-Intake Gmail Now</button>
          </div>
          <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:8px;"><strong>Global Member Hub Tile Toggles</strong> (Treasury &amp; Admin Settings are permanently hard-locked out):</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-bottom:10px;">
            ${memberToggleKeys.map(([k, lbl]) => `
              <label style="display:flex;align-items:center;gap:6px;padding:6px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border-soft);font-size:11.5px;cursor:pointer;">
                <input type="checkbox" ${v2.memberTileToggles[k] !== false ? 'checked' : ''} onchange="window.magbV2SetMemberToggle('${k}', this.checked)" />
                <span>${lbl}</span>
              </label>`).join('')}
          </div>
          <button type="button" class="hq-btn" onclick="window.magbV2SaveMemberToggles()">💾 Save Member Hub Tile Toggles</button>
        </div>` : ''}
      </div>`;
  }

  function renderV2() {
    const mount = document.getElementById('v2-switchboard-mount');
    if (!mount) return;
    applyBodyClasses();
    const role = getRoleInfo();
    const counts = getLiveCounts();

    if (!v2.activeTile) {
      const tiles = orderedTiles().filter(t => (!t.treasurerOnly || role.isTreasurer) && !v2.hiddenTiles.includes(t.id));
      const field = tiles.filter(t => t.bank === 'field');
      const firehouse = tiles.filter(t => t.bank === 'firehouse');
      const command = tiles.filter(t => t.bank === 'command');

      const bannerParts = [];
      if (counts.roster > 0) bannerParts.push(`${counts.roster} pending recruit${counts.roster > 1 ? 's' : ''}`);
      if (counts.events > 0) bannerParts.push(`${counts.events} event intake${counts.events > 1 ? 's' : ''}`);
      if (counts.dispatch > 0) bannerParts.push(`${counts.dispatch} work order${counts.dispatch > 1 ? 's' : ''} / alert${counts.dispatch > 1 ? 's' : ''}`);
      if (counts.signoff > 0) bannerParts.push(`${counts.signoff} sign-off${counts.signoff > 1 ? 's' : ''}`);
      if (counts.polls > 0) bannerParts.push(`${counts.polls} open poll${counts.polls > 1 ? 's' : ''}`);
      const alertHeadline = bannerParts.length
        ? `${bannerParts.join(' • ')} waiting.`
        : 'All Firehouse systems nominal — magb-suite live.';

      const homeSig = JSON.stringify([v2.skin, !!v2.jiggleMode, !!v2.backlitOn, role.label, role.email, !!role.isTreasurer, v2.tileOrder, v2.hiddenTiles, alertHeadline, counts]);
      if (v2._lastHomeSig === homeSig && mount.querySelector('.bank-grid')) return;
      v2._lastHomeSig = homeSig;

      mount.innerHTML = `
        ${renderBannerHtml()}
        ${v2.jiggleMode ? `
          <div class="tool-topbar" style="justify-content:space-between;">
            <span class="role-badge">EDIT MODE — Tap ◀ ▶ to reorder, − to hide</span>
            <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;" onclick="window.magbV2StopJiggle()">✓ Done</button>
          </div>` : ''}
        <div class="dispatch-banner" onclick="window.magbV2OpenTile('dispatch')">
          <span><span class="alert-led"></span><strong>FIREHOUSE DISPATCH:</strong> ${alertHeadline}</span>
          <span style="font-weight:900;color:#fde047;white-space:nowrap;">OPEN →</span>
        </div>
        <div class="${v2.jiggleMode ? 'jiggle-active' : ''}">
          <div class="bank bank-field">
            <div class="bank-label"><span>${v2.skin === 'sumerian' ? 'Field Rituals' : 'Field Ops'}</span><span>${field.length} tiles</span></div>
            <div class="bank-grid">${field.map(t => renderSwitchKey(t, counts)).join('')}</div>
          </div>
          <div class="bank bank-firehouse">
            <div class="bank-label"><span>${v2.skin === 'sumerian' ? 'Sanctum' : 'Firehouse'}</span><span>${firehouse.length} tiles</span></div>
            <div class="bank-grid">${firehouse.map(t => renderSwitchKey(t, counts)).join('')}</div>
          </div>
          ${command.length ? `
          <div class="bank bank-command">
            <div class="bank-label"><span>${v2.skin === 'sumerian' ? 'High Altar' : 'Command'}</span><span>${command.length} tiles</span></div>
            <div class="bank-grid command">${command.map(t => renderSwitchKey(t, counts)).join('')}</div>
          </div>` : ''}
        </div>
        <div class="home-footer-box">
          <div class="home-footer-controls">
            <span class="role-badge">${role.isAdmin ? '👑 ' : ''}${role.label}${role.email ? ' • ' + role.email : ''}</span>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <button type="button" class="hq-btn" onclick="document.getElementById('guide-modal')?.classList.remove('hidden')">📖 Manual</button>
              <button type="button" class="hq-btn" onclick="if(typeof doExecSignOut==='function')doExecSignOut()">Sign Out</button>
              <span class="chip ok">magb-suite • LIVE</span>
            </div>
          </div>
          <div class="home-footer-meta">
            <span>MAGB Executive Portal v2.2.5 • 5 Skins • Native Pixel Scaling</span>
            <span style="display:inline-flex;align-items:center;gap:8px;"><span>501(c)(3) Nonprofit</span><span style="opacity:0.4;">•</span><button type="button" class="v2-bug-link" onclick="window.magbV2OpenBugModal()" title="Report a bug to the app team"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px;"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.3 3.8 1.9 3.8 4"/></svg>Report a bug</button></span>
          </div>
        </div>
      `;
      return;
    }

    v2._lastHomeSig = '';
    const t = DEFAULT_TILES.find(x => x.id === v2.activeTile) || DEFAULT_TILES[0];
    const subnavHtml = t.subtabs.length ? `
      <div class="subnav" data-count="${t.subtabs.length}">
        ${t.subtabs.map((lbl, i) => `
          <button type="button" class="subtab ${v2.activeSubTab === i ? 'active' : ''}" onclick="window.magbV2SelectSubTab(${i})">
            <img src="${subnavIconSrc(t.id, i)}" alt="" />${lbl}
          </button>`).join('')}
      </div>` : '';

    let customBody = '';
    if (t.id === 'janine') customBody = renderJaninePanel();
    else if (t.id === 'settings') customBody = renderSettingsPanel();
    else if (t.id === 'roster' && v2.activeSubTab === 1) customBody = renderPendingRecruitsPanel();
    else if (t.id === 'dispatch' && v2.activeSubTab === 0) customBody = renderActionCenterPanel();
    else if (t.id === 'photos') customBody = renderPhotosPanel();
    else if (t.id === 'reports') customBody = renderReportsPanel();

    mount.innerHTML = `
      <div class="tool-topbar">
        <button type="button" class="hq-btn" onclick="window.magbV2GoHome()">← HQ</button>
        <div style="font-weight:900;font-size:14px;text-transform:uppercase;letter-spacing:0.08em;">${tileLabel(t)}</div>
        <span class="role-badge">${role.label}</span>
      </div>
      ${subnavHtml}
      ${customBody}
    `;
  }

  function routeUnderlyingLivePanel(tileId, subIdx) {
    if (tileId === 'photos') { loadExecPhotoCounts(); return; }
    if (tileId === 'janine' || tileId === 'settings' || tileId === 'reports') return;
    if (tileId === 'roster' && subIdx === 1) return; // native Pending Recruits panel
    if (tileId === 'dispatch' && subIdx === 0) return; // native Action Center panel
    try {
      if (tileId === 'events' || tileId === 'rsvp') {
        if (typeof switchTab === 'function') switchTab('events');
        if (typeof switchEventSubTab === 'function') {
          const evSub = tileId === 'events' ? (subIdx === 1 ? 'intake' : (subIdx === 2 ? 'feedback' : 'official')) : 'official';
          switchEventSubTab(evSub);
        }
      } else if (tileId === 'dispatch') {
        if (subIdx === 1) markExecAlertsRead();
        if (typeof switchTab === 'function') switchTab(subIdx === 2 ? 'tasks' : 'announcements');
      } else if (tileId === 'polls') {
        if (typeof switchTab === 'function') switchTab('polls');
      } else if (tileId === 'roster') {
        if (typeof switchTab === 'function') switchTab('members');
      } else if (tileId === 'merch') {
        if (subIdx === 2) {
          if (typeof switchTab === 'function') switchTab('setsprojects');
          if (typeof switchSetsProjectsSubTab === 'function') switchSetsProjectsSubTab('storage');
        } else {
          if (typeof switchTab === 'function') switchTab('inventory');
          if (typeof switchInventorySubTab === 'function') {
            switchInventorySubTab(subIdx === 1 ? 'raffles' : 'all');
          }
        }
      } else if (tileId === 'workshop') {
        if (typeof switchTab === 'function') switchTab('setsprojects');
        if (typeof switchSetsProjectsSubTab === 'function') {
          switchSetsProjectsSubTab(subIdx === 1 ? 'projects' : 'props');
        }
      } else if (tileId === 'expenses') {
        if (typeof switchTab === 'function') switchTab('finance');
        if (typeof switchFinanceSubTab === 'function') switchFinanceSubTab('expenses');
      } else if (tileId === 'treasury') {
        if (typeof switchTab === 'function') switchTab('finance');
        if (typeof switchFinanceSubTab === 'function') {
          switchFinanceSubTab(subIdx === 1 ? 'income' : (subIdx === 2 ? 'charities' : 'summary'));
        }
      } else if (tileId === 'docs') {
        if (typeof switchTab === 'function') switchTab('docs');
      } else if (tileId === 'signoff') {
        if (typeof switchTab === 'function') switchTab('approvals');
      }
    } catch (err) {
      console.warn('v2 routeUnderlyingLivePanel:', err);
    }
  }

  // --- Public Window Handlers ---
  let holdTimer = null;
  window.magbV2StartHold = () => {
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      v2.jiggleMode = true;
      if (typeof showToast === 'function') showToast('Edit Mode ON — tap − to hide or Done');
      renderV2();
    }, 550);
  };
  window.magbV2CancelHold = () => clearTimeout(holdTimer);
  window.magbV2StartJiggle = () => { v2.activeTile = null; v2.jiggleMode = true; renderV2(); };
  window.magbV2StopJiggle = () => { v2.jiggleMode = false; renderV2(); };

  window.magbV2TileClick = (id) => {
    if (v2.jiggleMode) return;
    window.magbV2OpenTile(id, 0);
  };

  window.magbV2OpenTile = (id, subIdx) => {
    playSfx('open');
    v2.activeTile = id;
    v2.activeSubTab = Number(subIdx) || 0;
    routeUnderlyingLivePanel(id, v2.activeSubTab);
    renderV2();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.magbV2GoHome = () => {
    playSfx('back');
    v2.activeTile = null;
    v2.activeSubTab = 0;
    renderV2();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.magbV2SelectSubTab = (idx) => {
    playSfx('tab');
    v2.activeSubTab = idx;
    routeUnderlyingLivePanel(v2.activeTile, idx);
    renderV2();
  };

  window.magbV2SetSkin = (skinId) => {
    if (!SKINS.some(s => s.id === skinId)) return;
    v2.skin = skinId;
    try { localStorage.setItem('magb_v2_skin', skinId); } catch (_e) {}
    playSfx('open');
    renderV2();
  };

  window.magbV2Toggle = (prop, storageKey) => {
    v2[prop] = !v2[prop];
    try { localStorage.setItem(storageKey, v2[prop] ? '1' : '0'); } catch (_e) {}
    if (prop === 'sfxOn') syncLegacySfxFlag();
    playSfx(prop === 'sfxOn' && v2.sfxOn ? 'confirm' : 'toggle');
    renderV2();
  };

  window.magbV2TogglePush = async () => {
    const isOn = (() => { try { return localStorage.getItem('magb_v2_push') === '1' && Notification.permission === 'granted'; } catch (_e) { return false; } })();
    if (isOn) {
      await window.magbDisablePushNotifications();
      if (typeof showToast === 'function') showToast('Lock-screen push notifications disabled.');
    } else {
      const res = await window.magbEnablePushNotifications();
      if (typeof showToast === 'function') showToast(res.ok ? 'Lock-screen push alerts enabled!' : (res.error || 'Could not enable push'), !res.ok);
    }
    renderV2();
  };

  window.magbV2HideTile = (id) => {
    if (!v2.hiddenTiles.includes(id)) v2.hiddenTiles.push(id);
    try { localStorage.setItem('magb_v2_hidden_tiles', JSON.stringify(v2.hiddenTiles)); } catch (_e) {}
    renderV2();
  };

  window.magbV2ToggleTileVisibility = (id) => {
    const idx = v2.hiddenTiles.indexOf(id);
    if (idx >= 0) v2.hiddenTiles.splice(idx, 1);
    else v2.hiddenTiles.push(id);
    try { localStorage.setItem('magb_v2_hidden_tiles', JSON.stringify(v2.hiddenTiles)); } catch (_e) {}
    renderV2();
  };

  window.magbV2MoveTile = (id, dir) => {
    const arr = orderedTiles().map(t => t.id);
    const i = arr.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    v2.tileOrder = arr;
    try { localStorage.setItem('magb_v2_tile_order', JSON.stringify(arr)); } catch (_e) {}
    renderV2();
  };

  window.magbV2MoveTileInBank = (id, dir) => {
    const all = orderedTiles();
    const me = all.find(t => t.id === id);
    if (!me) return;
    const role = getRoleInfo();
    const visibleBank = all.filter(t => t.bank === me.bank && (!t.treasurerOnly || role.isTreasurer) && !v2.hiddenTiles.includes(t.id));
    const bi = visibleBank.findIndex(t => t.id === id);
    const bj = bi + dir;
    if (bi < 0 || bj < 0 || bj >= visibleBank.length) return;
    const neighborId = visibleBank[bj].id;
    const arr = all.map(t => t.id);
    const i = arr.indexOf(id);
    const j = arr.indexOf(neighborId);
    if (i < 0 || j < 0) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    v2.tileOrder = arr;
    try { localStorage.setItem('magb_v2_tile_order', JSON.stringify(arr)); } catch (_e) {}
    playSfx('tab');
    renderV2();
  };

  window.magbV2ResetLayout = () => {
    v2.tileOrder = DEFAULT_TILES.map(t => t.id);
    v2.hiddenTiles = [];
    try {
      localStorage.removeItem('magb_v2_tile_order');
      localStorage.removeItem('magb_v2_hidden_tiles');
    } catch (_e) {}
    if (typeof showToast === 'function') showToast('Switchboard layout reset to default.');
    renderV2();
  };

  window.magbV2ApproveRecruit = async (rowIndex, memberId, fullName) => {
    try {
      if (typeof postSheetAction === 'function') {
        const res = await postSheetAction({ action: 'approvePendingRecruit', rowIndex, memberId, fullName });
        if (res && res.ok) {
          const _st = getLiveState();
          if (Array.isArray(_st.members)) {
            const m = _st.members.find(x => (memberId && x['Member ID'] === memberId) || x._row === rowIndex);
            if (m) m.Status = 'Rookie';
          }
          if (typeof showToast === 'function') showToast(`Approved ${fullName} as Rookie!`);
          renderV2();
          return;
        }
      }
      if (typeof showToast === 'function') showToast('Could not approve recruit — check sync connection.', true);
    } catch (e) {
      if (typeof showToast === 'function') showToast('Approve error: ' + e.message, true);
    }
  };

  window.magbV2ViewRecruit = (memberIdx) => {
    if (typeof openRecordModal === 'function') {
      openRecordModal('members', memberIdx);
    } else if (typeof showToast === 'function') {
      showToast('Member editor unavailable — try refreshing.', true);
    }
  };
  window.magbV2DeleteRecruit = (memberIdx, fullName) => {
    if (typeof requestDelete === 'function') {
      requestDelete('members', memberIdx, fullName || 'Applicant');
    } else if (typeof showToast === 'function') {
      showToast('Delete action unavailable — try refreshing.', true);
    }
  };

  window.magbV2SetMemberToggle = (k, val) => { v2.memberTileToggles[k] = !!val; };
  window.magbV2SaveMemberToggles = async () => {
    if (typeof postSheetAction !== 'function') return;
    const res = await postSheetAction({ action: 'saveMemberTileConfig', toggles: v2.memberTileToggles });
    if (typeof showToast === 'function') showToast(res && res.ok ? 'Saved Member Hub tile toggles!' : 'Failed to save toggles', !(res && res.ok));
  };

  window.magbV2RunAddToIntake = async () => {
    if (typeof postSheetAction !== 'function') return;
    if (typeof showToast === 'function') showToast('Checking Gmail Add-to-Intake label...');
    const res = await postSheetAction({ action: 'syncAddToIntake' });
    if (typeof showToast === 'function') showToast(res && res.ok ? `Synced Add-to-Intake (${res.added || 0} new).` : 'Add-to-Intake sync failed.', !(res && res.ok));
  };

  // --- Ask Janine + Quota-Safe Photo & Receipt Drop (with client-side compression) ---
  function compressDropImage(file, maxDim, quality) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => {
        const rawUrl = reader.result;
        if (!file.type || !file.type.startsWith('image/') || file.type === 'image/gif') {
          return resolve({ dataUrl: rawUrl, mimeType: file.type || 'image/jpeg' });
        }
        const img = new Image();
        img.onerror = () => resolve({ dataUrl: rawUrl, mimeType: file.type || 'image/jpeg' });
        img.onload = () => {
          try {
            let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            if (w > maxDim || h > maxDim) {
              if (w >= h) { h = Math.round(h * (maxDim / w)); w = maxDim; }
              else { w = Math.round(w * (maxDim / h)); h = maxDim; }
            }
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            c.getContext('2d').drawImage(img, 0, 0, w, h);
            resolve({ dataUrl: c.toDataURL('image/jpeg', quality), mimeType: 'image/jpeg' });
          } catch (_e) {
            resolve({ dataUrl: rawUrl, mimeType: file.type || 'image/jpeg' });
          }
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  window.magbV2HandleDropFile = async (input) => {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const compressed = await compressDropImage(file, 1600, 0.82);
    if (!compressed || !compressed.dataUrl) return;
    const promptVal = (document.getElementById('v2-janine-input')?.value || '').toLowerCase();
    const looksLikeReceipt = /receipt|expense|cost|\$|bought|paid|reimburs/.test(promptVal) || /receipt|invoice/.test(file.name.toLowerCase());
    const events = Array.isArray(getLiveState().events) ? getLiveState().events : [];
    let matched = events[0] ? String(events[0]['Event Name'] || events[0].title || 'General') : 'General';
    if (promptVal) {
      const hit = events.find(e => {
        const n = String(e['Event Name'] || e.title || '').toLowerCase();
        return n && promptVal.split(/\s+/).some(w => w.length > 3 && n.includes(w));
      });
      if (hit) matched = String(hit['Event Name'] || hit.title);
    }
    v2.pendingDrop = { file, dataUrl: compressed.dataUrl, mimeType: compressed.mimeType, mode: looksLikeReceipt ? 'receipt' : 'photo', targetEvent: matched, busy: false };
    renderV2();
  };
  window.magbV2SetDropMode = (mode) => { if (v2.pendingDrop) { v2.pendingDrop.mode = mode; renderV2(); } };
  window.magbV2SetDropEvent = (ev) => { if (v2.pendingDrop) v2.pendingDrop.targetEvent = ev; };
  window.magbV2CancelDrop = () => { v2.pendingDrop = null; renderV2(); };

  window.magbV2ConfirmDrop = async () => {
    if (!v2.pendingDrop || v2.pendingDrop.busy) return;
    v2.pendingDrop.busy = true;
    renderV2();
    try {
      const drop = v2.pendingDrop;
      if (drop.mode === 'photo') {
        const ev = (getLiveState().events || []).find(e => String(e['Event Name'] || e.title) === drop.targetEvent) || {};
        const res = await postSheetAction({
          action: 'uploadEventPhoto',
          eventName: drop.targetEvent,
          eventDate: String(ev['Start Date'] || ev['Event Date'] || ev.date || new Date().toISOString().slice(0, 10)),
          fileName: drop.file.name || ('photo_' + Date.now() + '.jpg'),
          mimeType: drop.mimeType || 'image/jpeg',
          dataUrl: drop.dataUrl
        });
        v2.janineMessages.push({
          role: 'bot',
          text: res && res.ok ? `Uploaded "${drop.file.name}" straight to Event Photos → ${drop.targetEvent} (zero Gemini quota used!).` : (`Upload failed${res && res.error ? ' (' + res.error + ')' : ''} — check your connection and try again.`)
        });
      } else {
        const res = await postSheetAction({
          action: 'scanReceiptWithGemini',
          mimeType: drop.mimeType || 'image/jpeg',
          dataUrl: drop.dataUrl
        });
        const p = (res && (res.parsed || res.data)) || {};
        v2.janineMessages.push({
          role: 'bot',
          text: res && res.ok
            ? `Receipt scanned! Vendor: ${p.vendor || p.Vendor || 'Unknown'} • Total: $${p.amount || p.Amount || '0.00'} • Date: ${p.date || p.Date || 'Today'}. Open the Expenses tile to finalize or attach.`
            : 'Could not read that receipt — try a clearer photo or open Expenses directly.'
        });
      }
    } catch (err) {
      v2.janineMessages.push({ role: 'bot', text: 'Drop error: ' + err.message });
    }
    v2.pendingDrop = null;
    renderV2();
  };

  window.magbV2SendJanine = async () => {
    if (v2.janineThinking) return;
    const inp = document.getElementById('v2-janine-input');
    const q = (inp && inp.value || '').trim();
    if (!q) return;
    inp.value = '';
    v2.janineMessages.push({ role: 'user', text: q });
    v2.janineThinking = true;
    renderV2();
    const logPre = document.getElementById('v2-janine-log');
    if (logPre) logPre.scrollTop = logPre.scrollHeight;
    try {
      const st = getLiveState();
      const counts = getLiveCounts();
      const ql = q.toLowerCase();
      const wantsInv = /patch|pin|shirt|merch|stock|invent|how many|count|qty|quantity|sticker|hat|coin|slime|raffle|prize|storage|bin|tote/.test(ql);
      const wantsProj = /project|workshop|prop|pack|trap|ecto|build|set|repair/.test(ql);
      const nextEvents = (st.events || []).slice(0, 6).map(e => `${e['Start Date'] || e['Event Date'] || ''} ${e['Event Name'] || ''}`).join('; ');
      const invSummary = wantsInv ? (st.inventory || []).slice(0, 60).map(item => {
        const name = item['Item Name'] || item['Name'] || item['Item'] || '';
        const qty = item['Quantity'] !== undefined ? item['Quantity'] : (item['Qty'] !== undefined ? item['Qty'] : '');
        const loc = item['Storage Location'] || item['Location'] || '';
        return name ? `${name}: qty ${qty}${loc ? ' (' + loc + ')' : ''}` : '';
      }).filter(Boolean).join('; ') : '';
      const raffleSummary = wantsInv ? (st.raffles || []).slice(0, 25).map(r => `${r['Item Name'] || r['Item'] || ''}: qty ${r['Quantity'] ?? r['Qty'] ?? ''}`).filter(Boolean).join('; ') : '';
      const projSummary = wantsProj ? (st.projects || []).slice(0, 15).map(p => `${p['Task'] || p['Project'] || ''} [${p['Status'] || ''}]`).filter(Boolean).join('; ') : '';
      const ctx = [
        `Upcoming events: ${nextEvents || 'None listed'}`,
        `Open tasks: ${counts.dispatch}, Pending intakes: ${counts.events}, Pending recruits: ${counts.roster}`,
        invSummary ? `Merch Inventory: ${invSummary}` : '',
        raffleSummary ? `Raffles: ${raffleSummary}` : '',
        projSummary ? `Workshop Projects: ${projSummary}` : ''
      ].filter(Boolean).join('\n');
      const res = await postSheetAction({
        action: 'askJanine',
        prompt: q,
        persona: v2.skin === 'atc' ? 'kevin' : 'janine',
        contextSummary: ctx
      });
      const rawReply = res && res.reply;
      let replyText = '';
      if (typeof rawReply === 'string' && rawReply.trim()) {
        replyText = rawReply.trim();
      } else if (rawReply && typeof rawReply === 'object') {
        replyText = String(rawReply.text || rawReply.message || rawReply.error || '').trim();
      }
      if (!replyText && res && typeof res === 'object') {
        replyText = String(res.text || res.message || '').trim();
      }
      if (!replyText) {
        if (!res) {
          replyText = 'Session not ready yet — wait a moment or tap Refresh, then ask again.';
        } else if (res.error) {
          replyText = `Janine couldn't reach HQ (${res.error}).`;
        } else if (res.ok && !('reply' in res)) {
          replyText = 'MAGB Exec Sync did not return a reply — redeploy MAGB Exec Sync (Deploy → Manage deployments → New version) so Ask Janine is live.';
        } else {
          replyText = 'Janine is on break — check your Gemini API key in Admin Settings.';
        }
      }
      v2.janineMessages.push({ role: 'bot', text: replyText });
    } catch (err) {
      v2.janineMessages.push({ role: 'bot', text: 'Connection hiccup: ' + err.message });
    }
    v2.janineThinking = false;
    renderV2();
    const log = document.getElementById('v2-janine-log');
    if (log) log.scrollTop = log.scrollHeight;
  };

  // --- Deep-link from FCM push notification click ---
  function handleDeepLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('v2tab');
      if (tab === 'tasks') window.magbV2OpenTile('dispatch', 2);
      else if (tab && DEFAULT_TILES.some(t => t.id === tab)) window.magbV2OpenTile(tab, 0);
    } catch (_e) {}
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'MAGB_OPEN_TAB') {
          if (ev.data.tab === 'tasks') window.magbV2OpenTile('dispatch', 2);
          else window.magbV2OpenTile(ev.data.tab || 'dispatch', 0);
        }
      });
    }
  }

  // --- Boot & Hook Live Refresh ---
  window.renderMagbSwitchboardV2 = renderV2;
  document.addEventListener('DOMContentLoaded', () => {
    renderV2();
    handleDeepLink();
    // Refresh badges & role whenever live data or auth permissions refresh
    if (typeof window.render === 'function' && !window._magbV2RenderWrapped) {
      window._magbV2RenderWrapped = true;
      const origRender = window.render;
      window.render = function wrappedRender() {
        const r = origRender.apply(this, arguments);
        try {
          if (!v2.activeTile || v2.activeTile === 'photos' || (v2.activeTile === 'dispatch' && v2.activeSubTab === 0) || (v2.activeTile === 'roster' && v2.activeSubTab === 1)) renderV2();
          else {
            getLiveCounts();
            const badge = document.querySelector('#v2-switchboard-mount .role-pill');
            if (badge) badge.textContent = getRoleInfo().label;
          }
        } catch (_e) {}
        return r;
      };
    }
    if (typeof window.applyExecRolePermissions === 'function' && !window._magbV2RoleWrapped) {
      window._magbV2RoleWrapped = true;
      const origRoleFn = window.applyExecRolePermissions;
      window.applyExecRolePermissions = function wrappedExecRole() {
        const r = origRoleFn.apply(this, arguments);
        try {
          if (!v2.activeTile) renderV2();
          else {
            const badge = document.querySelector('#v2-switchboard-mount .role-pill');
            if (badge) badge.textContent = getRoleInfo().label;
          }
        } catch (_e) {}
        return r;
      };
    }
  });
  window.magbV2SetPhotoSearch = (val) => {
    v2.photoSearch = String(val || '');
    const list = document.getElementById('v2-photos-event-list');
    if (!list) { renderV2(); return; }
    const tmp = document.createElement('div');
    tmp.innerHTML = renderPhotosPanel();
    const fresh = tmp.querySelector('#v2-photos-event-list');
    if (fresh) list.innerHTML = fresh.innerHTML;
  };
  window.magbV2OpenEventPhotos = (eventName, eventDate) => {
    if (typeof openEventPhotosModal === 'function') {
      openEventPhotosModal(eventName, eventDate);
    } else {
      window.open('https://drive.google.com/drive/folders/0AHUGJKkScZgBUk9PVA', '_blank', 'noopener');
    }
  };

  // --- Discreet Bug Report Modal (v2.2.5) ---
  window.magbV2OpenBugModal = () => {
    const existing = document.getElementById('v2-bug-modal');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v2-bug-modal';
    wrap.className = 'v2-bug-backdrop';
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    wrap.innerHTML = `
      <div class="v2-bug-dialog">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <strong style="font-size:13px;letter-spacing:0.04em;text-transform:uppercase;display:inline-flex;align-items:center;gap:6px;">` + BUG_SVG.replace('width="11" height="11"', 'width="14" height="14"') + ` Report a Bug</strong>
          <button type="button" class="hq-btn" style="padding:3px 8px;font-size:11px;" onclick="document.getElementById('v2-bug-modal')?.remove()">✕</button>
        </div>
        <p style="font-size:11.5px;color:#94a3b8;margin:0 0 10px;">Tell us what happened — your app version, skin, and device info are attached automatically.</p>
        <textarea id="v2-bug-desc" rows="4" placeholder="Describe the issue (what you tapped and what went wrong)..."
          style="width:100%;box-sizing:border-box;background:#050811;color:#fff;border:1px solid var(--border-soft);padding:8px;font-size:12.5px;margin-bottom:10px;resize:vertical;"></textarea>
        <div id="v2-bug-status" style="font-size:11.5px;color:#fca5a5;margin-bottom:8px;display:none;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="hq-btn" onclick="document.getElementById('v2-bug-modal')?.remove()">Cancel</button>
          <button id="v2-bug-send" type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbV2SendBugReport()">Send Report</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    setTimeout(() => document.getElementById('v2-bug-desc')?.focus(), 30);
  };
  window.magbV2SendBugReport = async () => {
    const ta = document.getElementById('v2-bug-desc');
    const st = document.getElementById('v2-bug-status');
    const btn = document.getElementById('v2-bug-send');
    const desc = (ta && ta.value || '').trim();
    if (!desc) {
      if (st) { st.textContent = 'Please enter a short description of the issue.'; st.style.display = 'block'; }
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
    if (st) st.style.display = 'none';
    try {
      const role = getRoleInfo();
      const res = await postSheetAction({
        action: 'reportAppBug',
        description: desc,
        appName: 'MAGB Executive Portal',
        version: 'v2.2.5',
        skin: v2.skin,
        activeTile: v2.activeTile ? `${v2.activeTile} (sub ${v2.activeSubTab})` : 'Home',
        reporterName: (typeof getSignedInExecName === 'function' ? getSignedInExecName() : '') || role.email || 'Exec User',
        reporterEmail: role.email || '',
        screenSize: `${window.innerWidth}x${window.innerHeight}`,
        userAgent: navigator.userAgent || ''
      });
      if (res && res.ok) {
        document.getElementById('v2-bug-modal')?.remove();
        if (typeof showToast === 'function') showToast('Bug report sent to app@maghostbusters.com — thank you!');
      } else {
        if (st) { st.textContent = (res && res.error) || 'Could not send report — please try again.'; st.style.display = 'block'; }
        if (btn) { btn.disabled = false; btn.textContent = 'Send Report'; }
      }
    } catch (err) {
      if (st) { st.textContent = 'Connection error: ' + err.message; st.style.display = 'block'; }
      if (btn) { btn.disabled = false; btn.textContent = 'Send Report'; }
    }
  };

})();
