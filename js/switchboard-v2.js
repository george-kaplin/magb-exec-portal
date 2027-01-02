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
    gb1984:    './icons/ecto_1984_clean.png?v=2.2.167',
    synthwave: './icons/ecto_synth_countach.png?v=2.2.167',
    rgb:       './icons/ecto_rgb.png?v=2.2.167',
    atc:       './icons/ecto_2016.png?v=2.2.167',
    sumerian:  './icons/ecto_gozer_clean.png?v=2.2.167'
  };

  const SKINS = [
    { id: 'gb1984',    name: 'Default (1984)',        badge: 'Ecto-Lime • Midnight Slate' },
    { id: 'synthwave', name: 'Synthwave 80s',         badge: 'Neon Sunset • Pastel Icons' },
    { id: 'rgb',       name: 'The Real Ghostbusters', badge: 'SNES Cobalt • 4 Jumpsuits' },
    { id: 'atc',       name: 'Answer the Call 2016',  badge: 'Blueprint • Safety Orange' },
    { id: 'sumerian',  name: 'Sumerian / Gozer',      badge: 'Obsidian • Monster Icons' }
  ];

  const SKIN_ICONS = {
    gb1984:    { events:'15', rsvp:'2', photos:'20', dispatch:'7', janine:'44', polls:'9', roster:'16', merch:'21', workshop:'5', expenses:'expenses_gb', docs:'48', settings:'45', treasury:'32', signoff:'1', reports:'reports_gb' },
    synthwave: { events:'synth_countach', rsvp:'sw_2', photos:'sw_20', dispatch:'sw_7', janine:'sw_44', polls:'sw_9', roster:'sw_16', merch:'sw_merch', workshop:'sw_5', expenses:'expenses_sw', docs:'sw_48', settings:'sw_45', treasury:'sw_32', signoff:'sw_1', reports:'reports_sw' },
    rgb:       { events:'rgb_ecto', rsvp:'42', photos:'rgb_egon', dispatch:'rgb_dispatch', janine:'30', polls:'rgb_polls', roster:'27', merch:'rgb_merch', workshop:'23', expenses:'expenses_rgb', docs:'rgb_docs', settings:'46', treasury:'rgb_treasury', signoff:'41', reports:'reports_rgb' },
    atc:       { events:'28', rsvp:'43', photos:'atc_kevin_sax', dispatch:'atc_dispatch', janine:'31', polls:'atc_polls', roster:'24', merch:'atc_merch', workshop:'22', expenses:'expenses_atc', docs:'atc_docs', settings:'47', treasury:'atc_treasury', signoff:'29', reports:'reports_atc' },
    sumerian:  { events:'gozer_ecto', rsvp:'40', photos:'39', dispatch:'33', janine:'25', polls:'37', roster:'8', merch:'35', workshop:'13', expenses:'expenses_sumerian', docs:'53', settings:'36', treasury:'38', signoff:'14', reports:'reports_sumerian' }
  };

  const WORKSHOP_BUILD_ICONS = {
    gb1984:    'build_gb',
    synthwave: 'build_sw',
    rgb:       'build_rgb',
    atc:       'build_atc',
    sumerian:  'build_sumerian'
  };

  const VENDOR_ICONS = {
    gb1984:    'vendors_gb',
    synthwave: 'vendors_sw',
    rgb:       'vendors_rgb',
    atc:       'vendors_atc',
    sumerian:  'vendors_sumerian'
  };

  const SLIME_LAB_ICONS = {
    gb1984:    'slime_gb',
    synthwave: 'slime_sw',
    rgb:       'slime_rgb',
    atc:       'slime_atc',
    sumerian:  'slime_sumerian'
  };

  const SUBNAV_ICONS = {
    events:   ['15', '58', '20', 'sw_20'],
    dispatch: ['7', '9', '17', 'sw_20'],
    roster:   ['16', 'recruits_badge', '27'],
    merch:    ['21', '12', 'vendors_gb'],
    workshop: ['5', 'build_gb', '49', 'slime_gb'],
    treasury: ['32', '6', '1', 'expenses_gb']
  };

  const DEFAULT_TILES = [
    { id:'events',   bank:'field',     title:'Events',    sub:'Calendar, Intake & Meetings',   subtabs:['Troop Calendar & Details', 'Event Intake & Leads', 'Event Feedback', 'Meetings'] },
    { id:'rsvp',     bank:'field',     title:'RSVP',      sub:'In / Maybe / Out',    subtabs:[] },
    { id:'photos',   bank:'field',     title:'Photos',    sub:'Shared Drive',        subtabs:[] },
    { id:'dispatch', bank:'firehouse', title:'Dispatch',  sub:'Announcements, Polls, Work Orders & Meetings', subtabs:['Announcements', 'Polls', 'Work Orders', 'Meetings'] },
    { id:'janine',   bank:'firehouse', title:'Ask Janine',sub:'AI Help & Drop',      subtabs:[] },
    { id:'polls',    bank:'firehouse', title:'Polls',     sub:'Crew Voting',         subtabs:[] },
    { id:'roster',   bank:'firehouse', title:'Roster',    sub:'Crew & Recruits',     subtabs:['Active & Rookies', 'Pending Recruits'] },
    { id:'merch',    bank:'firehouse', title:'Merch',     sub:'Stock & Raffles',     subtabs:['Merch Inventory & Sales', 'Raffles & Prize Draws', 'Vendors'] },
    { id:'workshop', bank:'firehouse', title:'Event Setup', sub:'Sets, Builds & Slime Lab', subtabs:['Sets & Props', 'Workshop Builds', 'Storage Locations', 'Slime Lab'] },
    { id:'expenses', bank:'firehouse', title:'Expenses',  sub:'Submit Receipt',      subtabs:[] },
    { id:'docs',     bank:'firehouse', title:'Docs',      sub:"Tobin's Guide",       subtabs:[] },
    { id:'settings', bank:'firehouse', title:'Settings',  sub:'Skins & Layout',      subtabs:[] },
    { id:'treasury', bank:'command',   title:'Treasury',  sub:'Donations, Bank, Charity & Expenses',  subtabs:['Donations', 'Bank', 'Charity', 'Expenses'], treasurerOnly:true },
    { id:'signoff',  bank:'command',   title:'Activity Log', sub:'Who Changed What', subtabs:[] },
    { id:'reports',  bank:'command',   title:'Data & Reports', sub:'Imports, Exports & AI', subtabs:[], treasurerOnly:true }
  ];

  const SUMERIAN_LABELS = {
    events:'Portals', rsvp:'Summons', photos:'Visions', dispatch:'Screams',
    janine:'Oracle', polls:'Omens', roster:'Acolytes', merch:'Relics',
    workshop:'Forge', expenses:'Tithes', docs:'Scrolls', settings:'Rituals',
    treasury:'Vault', signoff:'Ledger', reports:'Chronicles'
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
    activeTile: (() => {
      try {
        const id = localStorage.getItem('magb_v2_active_tile') || '';
        return id && DEFAULT_TILES.some(t => t.id === id) ? id : null;
      } catch (_e) { return null; }
    })(),
    activeSubTab: (() => {
      try { return Math.max(0, parseInt(localStorage.getItem('magb_v2_active_subtab') || '0', 10) || 0); }
      catch (_e) { return 0; }
    })(),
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
    photoSort: (() => { try { return localStorage.getItem('magb_v2_photo_sort') || 'newest'; } catch (_e) { return 'newest'; } })(),
    photoCounts: (() => { try { return JSON.parse(localStorage.getItem('magb_v2_photo_counts') || '{}') || {}; } catch (_e) { return {}; } })(),
    photoCountsLoading: false,
    photoCountsLoaded: false,
    expensesListOpen: false,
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

  const SUBNAV_TILE_MAP = {
    events:   { 0: 'events', 2: 'photos' },
    dispatch: { 0: 'dispatch', 1: 'polls' },
    roster:   { 0: 'roster' },
    merch:    { 0: 'merch' },
    workshop: { 0: 'workshop' },
    treasury: { 0: 'treasury', 1: 'bank_vault', 2: 'signoff', 3: 'expenses' }
  };
  const SYNTHWAVE_SUBNAV_SW = new Set(['1', '2', '5', '7', '9', '16', '18', '20', '32', '44', '45', '48']);

  window.magbSlimeLabIconSrc = () => `./icons/${SLIME_LAB_ICONS[v2.skin] || 'slime_gb'}.png?v=2.2.167`;
  function syncSlimeLabHeaderIcon() { const el = document.getElementById('slimelab-header-icon'); if (el) el.src = window.magbSlimeLabIconSrc(); }
  function subnavIconSrc(tileId, idx) {
    const mappedTile = SUBNAV_TILE_MAP[tileId] && SUBNAV_TILE_MAP[tileId][idx];
    if (mappedTile === 'bank_vault') {
      const bv = { gb1984:'6', synthwave:'bank_sw', rgb:'bank_rgb', atc:'bank_atc', sumerian:'bank_sumerian' };
      return `./icons/${bv[v2.skin] || '6'}.png`;
    }
    if (mappedTile) return iconSrc(mappedTile);
    if (tileId === 'workshop' && idx === 1) {
      return `./icons/${WORKSHOP_BUILD_ICONS[v2.skin] || 'build_gb'}.png`;
    }
    if (tileId === 'merch' && idx === 2) {
      return `./icons/${VENDOR_ICONS[v2.skin] || 'vendors_gb'}.png`;
    }
    if (tileId === 'workshop' && idx === 3) {
      return `./icons/${SLIME_LAB_ICONS[v2.skin] || 'slime_gb'}.png?v=2.2.167`;
    }
    if (idx === 0) return iconSrc(tileId);
    const arr = SUBNAV_ICONS[tileId];
    const key = (arr && arr[idx]) || (SKIN_ICONS[v2.skin] && SKIN_ICONS[v2.skin][tileId]) || '15';
    if (v2.skin === 'synthwave' && SYNTHWAVE_SUBNAV_SW.has(String(key))) return `./icons/sw_${key}.png`;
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
      const abstains = String(p['Abstain'] || '').split(',').map(s => s.trim()).filter(Boolean);
      if ([...yeas, ...nays, ...abstains].some(matchesMe)) return true;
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
    const aName = String(t['Assigned To Name'] || t['Assigned To'] || t.assignedTo || t.Assignee || '').trim().toLowerCase();
    const aEmail = String(t['Assigned To Email'] || t.assignedToEmail || '').trim().toLowerCase();
    const aSec = String(t['Assigned To Secondary Email'] || t.assignedToSecondaryEmail || '').trim().toLowerCase();
    if (!aName && !aEmail) return true;
    if (/^(all|anyone|unassigned|exec|board|team|everyone)$/i.test(aName)) return true;
    if (idInfo.email && (aEmail === idInfo.email || aSec === idInfo.email || aName.includes(idInfo.email))) return true;
    if (idInfo.name && idInfo.name !== 'executive' && aName && (aName.includes(idInfo.name) || idInfo.name.includes(aName))) return true;
    return false;
  }

  function getUserOpenTasks(st, idInfo) {
    if (!Array.isArray(st.tasks)) return [];
    const mine = st.tasks.filter(t => isTaskForExecUser(t, idInfo));
    const seen = new Set();
    return mine.filter(t => {
      const grp = String(t['Group ID'] || '').trim();
      const key = grp ? ('grp:' + grp) : ('t:' + String(t.Title || t.Task || '').trim().toLowerCase() + '|' + String(t['Due Date'] || '').trim());
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function isEventActionableForBadge(ev) {
    if (!ev) return false;
    const status = String(ev['Status'] || ev.status || '').trim().toLowerCase();
    if (!status || status.includes('cancel') || status.includes('complete') || status.includes('archive') || status.includes('postpone')) return false;
    if (status.includes('tentative')) {
      const gi = ev['Gauge Interest'] ?? ev.gaugeInterest ?? '';
      return gi === true || /^(yes|true|1)$/i.test(String(gi).trim());
    }
    return status.includes('confirm');
  }

  function normPersonTokens(raw) {
    return String(raw || '').toLowerCase().replace(/[^a-z0-9\s]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  }
  function personNamesMatch(aRaw, bRaw) {
    const a = normPersonTokens(aRaw);
    const b = normPersonTokens(bRaw);
    if (!a.length || !b.length) return false;
    const as = a.join(' '), bs = b.join(' ');
    if (as === bs) return true;
    // Match first + last name ignoring middle names/initials (e.g. "David A Silva" === "David Silva")
    if (a.length >= 2 && b.length >= 2 && a[0] === b[0] && a[a.length - 1] === b[b.length - 1]) return true;
    return false;
  }
  function rsvpKeyMatchesIdentity(entryKeyOrObj, idInfo) {
    const meName = String((idInfo && idInfo.name) || '').trim();
    const meEmail = String((idInfo && idInfo.email) || '').trim().toLowerCase();
    const meSec = String((idInfo && idInfo.secondaryEmail) || '').trim().toLowerCase();
    const meId = String((idInfo && idInfo.memberId) || '').trim().toLowerCase();
    const isObj = entryKeyOrObj && typeof entryKeyOrObj === 'object';
    const eName = isObj ? String(entryKeyOrObj.name || entryKeyOrObj['Member Name'] || '').trim() : String(entryKeyOrObj || '').trim();
    const eEmail = isObj ? String(entryKeyOrObj.email || entryKeyOrObj['Email Address'] || '').trim().toLowerCase() : '';
    const eId = isObj ? String(entryKeyOrObj.memberId || entryKeyOrObj['Member ID'] || '').trim().toLowerCase() : '';
    const eLow = eName.toLowerCase();
    if (meEmail && (eEmail === meEmail || eLow === meEmail)) return true;
    if (meSec && (eEmail === meSec || eLow === meSec)) return true;
    if (meId && (eId === meId || eLow === meId)) return true;
    if (meName && meName.toLowerCase() !== 'executive' && personNamesMatch(eName, meName)) return true;
    return false;
  }

  function isExecIdentityReady(idInfo) {
    return Boolean(idInfo && ((idInfo.email && idInfo.email.includes('@')) || (idInfo.name && idInfo.name !== 'executive')));
  }

  function getUnrsvpdConfirmedEventsCount(st, idInfo) {
    if (!window.__magbExecLiveHydrated || !window.__magbExecRsvpsLoaded || !isExecIdentityReady(idInfo)) return 0;
    const events = Array.isArray(st.events) ? st.events : [];
    const rsvpsMap = (st.rsvps && typeof st.rsvps === 'object') ? st.rsvps : {};
    const todayIso = new Date().toISOString().slice(0, 10);
    return events.filter(ev => {
      if (!isEventActionableForBadge(ev)) return false;
      const d = String(ev['End Date'] || ev['Start Date'] || ev.date || '').trim().slice(0, 10);
      if (d && d < todayIso) return false;
      const evName = String(ev['Event Name'] || ev.name || '').trim();
      const evEntries = rsvpsMap[evName];
      let hasResp = false;
      if (Array.isArray(evEntries)) {
        hasResp = evEntries.some(r => {
          if (!r || typeof r !== 'object') return false;
          const val = String(r.status || r['Response'] || r['Status'] || '').trim();
          return !!val && rsvpKeyMatchesIdentity(r, idInfo);
        });
      } else if (evEntries && typeof evEntries === 'object') {
        hasResp = Object.keys(evEntries).some(k => {
          const val = String(evEntries[k] || '').trim();
          return !!val && rsvpKeyMatchesIdentity(k, idInfo);
        });
      }
      return !hasResp;
    }).length;
  }

  function isTaskOverdue(t) {
    const due = String((t && (t['Due Date'] || t.dueDate)) || '').trim().slice(0, 10);
    if (!due || !/^\d{4}-\d{2}-\d{2}$/.test(due)) return false;
    return due < new Date().toISOString().slice(0, 10);
  }

  function getLiveCounts() {
    const st = getLiveState();
    const idInfo = getCurrentExecIdentity();
    const hydrated = !!window.__magbExecLiveHydrated;
    const idReady = isExecIdentityReady(idInfo);
    const readAlerts = getExecReadAlertsSet();
    const dismissedSet = getExecDismissedDispatch();
    const intakes = hydrated && Array.isArray(st.intake) ? st.intake.filter(r => /new|pending|inquiry/i.test(String(r.Stage || r.Status || ''))).length : 0;
    const recruits = hydrated && Array.isArray(st.members) ? st.members.filter(m => /pending|applicant|recruit/i.test(String(m.Status || '')) && !/^rookie$/i.test(String(m.Status || ''))).length : 0;
    const openTasksList = (hydrated && idReady) ? getUserOpenTasks(st, idInfo) : [];
    const tasksOpen = openTasksList.length;
    const tasksOverdue = openTasksList.filter(isTaskOverdue).length;
    const todayIso = new Date().toISOString().slice(0, 10);
    const unreadAlerts = hydrated && Array.isArray(st.alerts)
      ? st.alerts.filter(a => {
          if (!a || a.expired || /archived|expired|closed|inactive/i.test(String(a.Status || ''))) return false;
          const exp = String(a['Expires'] || '').trim();
          if (exp && /^\d{4}-\d{2}-\d{2}$/.test(exp) && exp < todayIso) return false;
          const dKey = 'alt:' + String(a['Alert ID'] || a._row || a['Title'] || '') + ':' + String(a['Timestamp'] || '');
          if (dismissedSet.has(dKey)) return false;
          return true;
        }).length
      : 0;
    const polls = (hydrated && idReady && Array.isArray(st.polls))
      ? st.polls.filter(p => !/closed|ended/i.test(String(p.Status || '')) && !hasExecVotedPoll(p, idInfo)).length
      : 0;
    const unrsvpdEvents = getUnrsvpdConfirmedEventsCount(st, idInfo);
    const upcomingMeetingsCount = (hydrated && Array.isArray(st.events))
      ? st.events.filter(e => {
          if (String((e && e['Event Type']) || '').trim().toLowerCase() !== 'meeting') return false;
          if (/cancel/i.test(String((e && e['Status']) || ''))) return false;
          const raw = String((e && e['Start Date']) || '').trim();
          if (!raw) return false;
          const norm = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw) ? raw.replace(' ', 'T') : (/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + 'T23:59:59' : raw);
          const ms = Date.parse(norm);
          return !isNaN(ms) && ms > Date.now();
        }).length
      : 0;
    const approvals = hydrated && Array.isArray(st.pendingUpdates) ? st.pendingUpdates.filter(x => String(x.Status || 'Pending').trim().toLowerCase() === 'pending').length : 0;
    const pendingExpenses = hydrated && Array.isArray(st.expenses)
      ? st.expenses.filter(x => {
          if (!x) return false;
          const nr = x['Needs Reimbursement'];
          const stStr = String(x.Status || '').trim().toLowerCase();
          return nr === true || /^(true|yes|1)$/i.test(String(nr || '').trim()) || stStr === 'needs reimbursement' || stStr === 'pending';
        }).length
      : 0;
    const totalActionable = tasksOpen + polls + unrsvpdEvents;
    const total = totalActionable + intakes + recruits + unreadAlerts + approvals;
    try {
      if (typeof window.magbUpdateAppBadge === 'function') window.magbUpdateAppBadge(totalActionable);
      else if (totalActionable > 0 && typeof navigator.setAppBadge === 'function') navigator.setAppBadge(totalActionable).catch(() => {});
      else if (totalActionable === 0 && typeof navigator.clearAppBadge === 'function') navigator.clearAppBadge().catch(() => {});
    } catch (_badgeErr) {}
    return {
      events: 0,
      rsvp: unrsvpdEvents,
      intakes,
      dispatch: tasksOpen,
      tasksOpen,
      tasksOverdue,
      unreadAlerts,
      unreadAnns: unreadAlerts,
      polls,
      unrsvpdEvents,
      upcomingMeetings: upcomingMeetingsCount,
      pendingExpenses,
      roster: recruits,
      signoff: approvals,
      totalActionable,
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
    const isCustom = v2.activeTile === 'janine' || v2.activeTile === 'settings' || v2.activeTile === 'photos' || v2.activeTile === 'reports' || v2.activeTile === 'expenses' || v2.activeTile === 'rsvp' || (v2.activeTile === 'roster' && v2.activeSubTab === 1) || (v2.activeTile === 'treasury' && v2.activeSubTab === 3);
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
        <img class="banner-bg" src="${bannerImg}" alt="" referrerpolicy="no-referrer" decoding="async" onerror="if(!this.dataset.fb){this.dataset.fb='1';var m=this.src.match(/\/d\/([^=/?]+)/);if(m){this.src='https://drive.google.com/thumbnail?id='+m[1]+'&sz=w1600';return;}}this.style.display='none';" />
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
    const isDispatch = t.id === 'dispatch';
    const isRsvp = t.id === 'rsvp';
    const isPolls = t.id === 'polls';
    const hasSoftNew = isDispatch && (counts.tasksOpen || 0) === 0 && (counts.unreadAnns || 0) > 0;
    const hasTileAction = hasBadge || (isDispatch && (counts.tasksOpen || 0) > 0) || (isRsvp && (counts.rsvp || 0) > 0) || (isPolls && (counts.polls || 0) > 0);
    const isUrgent = isDispatch && (counts.tasksOverdue || 0) > 0;
    let badgeText = badge > 0 ? `${badge} OPEN` : '';
    if (isDispatch && (counts.tasksOpen || 0) > 0) {
      badgeText = (counts.tasksOverdue || 0) > 0 ? `${counts.tasksOverdue} DUE` : `${counts.tasksOpen} OPEN`;
    } else if (hasSoftNew) {
      badgeText = `${counts.unreadAnns} NEW`;
    } else if (isRsvp && (counts.rsvp || 0) > 0) {
      badgeText = `${counts.rsvp} RSVP`;
    } else if (isPolls && (counts.polls || 0) > 0) {
      badgeText = `${counts.polls} ${counts.polls === 1 ? 'POLL' : 'POLLS'}`;
    } else if (t.id === 'roster' && badge > 0) {
      badgeText = `${badge} ${badge === 1 ? 'RECRUIT' : 'RECRUITS'}`;
    } else if (t.id === 'events' && badge > 0) {
      badgeText = `${badge} ${badge === 1 ? 'LEAD' : 'LEADS'}`;
    } else if ((t.id === 'signoff' || t.id === 'expenses') && badge > 0) {
      badgeText = `${badge} PENDING`;
    } else if (t.id === 'janine' && badge > 0) {
      badgeText = `${badge} NEW`;
    }
    const showBadge = hasBadge || hasSoftNew;
    const pulseCls = isUrgent ? 'has-urgent-pulse' : (hasTileAction ? 'has-action-pulse' : (hasSoftNew ? 'has-new-notice' : ''));
    return `
      <button type="button" class="switch-key ${showBadge ? 'has-badge' : ''} ${pulseCls}" data-v2-tile="${t.id}"
        onclick="window.magbV2TileClick('${t.id}')">
        <span class="key-cursor">▶</span>
        
        ${v2.jiggleMode ? `<span class="hide-pill" title="Hide tile" onclick="event.stopPropagation();window.magbV2HideTile('${t.id}')">−</span>` : ''}
        ${showBadge && !v2.jiggleMode ? `<span class="badge key-badge${hasSoftNew ? ' is-soft-new' : ''}">${badgeText}</span>` : ''}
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
      if (!raw) return '';
      if (typeof normIsoDate === 'function') return normIsoDate(raw) || '';
      return raw;
    };
    const sortDir = v2.photoSort === 'oldest' ? 'oldest' : 'newest';
    const allEvents = (Array.isArray(st.events) ? st.events.slice() : []).sort((a, b) => {
      const da = toIso(a);
      const db = toIso(b);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return sortDir === 'oldest' ? da.localeCompare(db) : db.localeCompare(da);
    });
    const filtered = allEvents.filter(e => {
      if (!q) return true;
      const hay = `${e['Event Name'] || e.title || ''} ${e['Start Date'] || e['Date'] || e['Event Date'] || e.date || ''} ${e['City/Town'] || e['Location'] || ''}`.toLowerCase();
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
          <div style="display:flex;gap:8px;align-items:stretch;margin-bottom:10px;flex-wrap:wrap;">
            <input type="text" value="${esc(v2.photoSearch)}" placeholder="Search events by name, date, or town..."
              oninput="window.magbV2SetPhotoSearch(this.value)"
              style="flex:1;min-width:170px;box-sizing:border-box;background:#050811;color:#fff;border:1px solid var(--border-soft);padding:8px 10px;font-size:12.5px;" />
            <select aria-label="Sort event photos by date" onchange="window.magbV2SetPhotoSort(this.value)"
              style="background:#050811;color:#fff;border:1px solid var(--border-soft);padding:8px 10px;font-size:12px;font-weight:700;cursor:pointer;">
              <option value="newest" ${sortDir === 'newest' ? 'selected' : ''}>Newest First</option>
              <option value="oldest" ${sortDir === 'oldest' ? 'selected' : ''}>Oldest First</option>
            </select>
          </div>
          ${v2.photoCountsLoading ? `<div style="margin-bottom:10px;padding:7px 10px;border:1px solid var(--border-soft);background:rgba(5,8,18,0.65);font-size:11px;color:#cbd5e1;text-align:center;">📡 Checking album photo counts<span class="v2-thinking-dots"><span></span><span></span><span></span></span><div class="v2-pke-bar"></div></div>` : ''}
          <div id="v2-photos-event-list" style="display:flex;flex-direction:column;gap:8px;">
            ${filtered.length ? filtered.slice(0, 60).map(e => {
              const name = String(e['Event Name'] || e.title || 'Event').trim();
              const dt = String(e['Start Date'] || e['Date'] || e['Event Date'] || e.date || '').trim();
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

  const EXEC_DISPATCH_DISMISSED_KEY = 'magb_exec_dismissed_dispatch_v1';
  const EXEC_DISPATCH_EXPANDED_KEY = 'magb_exec_dispatch_expanded_v1';
  function getExecDismissedDispatchKey() {
    const idInfo = getCurrentExecIdentity();
    const who = String(idInfo.email || idInfo.name || 'anon').trim().toLowerCase().replace(/[^a-z0-9@._-]+/g, '_');
    return EXEC_DISPATCH_DISMISSED_KEY + '_' + who;
  }
  function getExecDismissedDispatch() {
    try {
      const perUser = JSON.parse(localStorage.getItem(getExecDismissedDispatchKey()) || 'null');
      if (Array.isArray(perUser)) return new Set(perUser.map(String));
      return new Set(JSON.parse(localStorage.getItem(EXEC_DISPATCH_DISMISSED_KEY) || '[]').map(String));
    } catch (_e) { return new Set(); }
  }
  function saveExecDismissedDispatch(s) {
    try { localStorage.setItem(getExecDismissedDispatchKey(), JSON.stringify(Array.from(s).slice(-200))); } catch (_e) {}
  }
  window.magbV2ToggleDispatch = () => {
    const cur = localStorage.getItem(EXEC_DISPATCH_EXPANDED_KEY) === '1';
    try { localStorage.setItem(EXEC_DISPATCH_EXPANDED_KEY, cur ? '0' : '1'); } catch (_e) {}
    v2._lastHomeSig = '';
    playSfx('tab');
    renderV2();
  };
  window.magbV2DismissDispatchItem = (key, ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const keyStr = String(key || '');
    const s = getExecDismissedDispatch();
    s.add(keyStr);
    saveExecDismissedDispatch(s);
    if (keyStr.startsWith('alt:')) {
      try {
        const readKey = 'magb_exec_read_alerts_v1';
        const rs = getExecReadAlertsSet();
        const alertIdPart = keyStr.split(':')[1] || '';
        if (alertIdPart) {
          rs.add(alertIdPart);
          localStorage.setItem(readKey, JSON.stringify(Array.from(rs).slice(-200)));
        }
      } catch (_e) {}
      if (typeof showToast === 'function') showToast('Dismissed — still readable in Dispatch → Announcements.');
    }
    v2._lastHomeSig = '';
    playSfx('delete');
    renderV2();
  };
  window.magbV2ClearAllDispatch = (ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const s = getExecDismissedDispatch();
    buildExecDispatchFeed(true).forEach(it => { if (it.key) s.add(String(it.key)); });
    saveExecDismissedDispatch(s);
    try { localStorage.setItem(EXEC_DISPATCH_EXPANDED_KEY, '0'); } catch (_e) {}
    v2._lastHomeSig = '';
    playSfx('delete');
    if (typeof showToast === 'function') showToast('Firehouse Dispatch cleared.');
    renderV2();
  };

  function buildExecDispatchFeed(includeDismissed) {
    const dismissed = includeDismissed ? new Set() : getExecDismissedDispatch();
    const st = getLiveState();
    const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const parseTs = (...vals) => {
      for (const v of vals) {
        if (!v) continue;
        const s = String(v).trim();
        if (!s) continue;
        const norm = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s) ? s.replace(' ', 'T') : s;
        const t = Date.parse(norm);
        if (!isNaN(t)) return t;
      }
      return 0;
    };
    const recruits = Array.isArray(st.members)
      ? st.members.filter(m => /pending|applicant|recruit/i.test(String(m.Status || '')) && !/^rookie$/i.test(String(m.Status || '')))
      : [];
    const intakes = Array.isArray(st.intake)
      ? st.intake.filter(r => /new|pending|inquiry/i.test(String(r.Stage || r.Status || '')))
      : [];
    const idInfo = getCurrentExecIdentity();
    const tasks = getUserOpenTasks(st, idInfo);
    const polls = Array.isArray(st.polls)
      ? st.polls.filter(p => !/closed|ended/i.test(String(p.Status || '')) && !hasExecVotedPoll(p, idInfo))
      : [];
    const approvals = Array.isArray(st.pendingUpdates)
      ? st.pendingUpdates.filter(x => String(x.Status || 'Pending').trim().toLowerCase() === 'pending')
      : [];
    const today = new Date().toISOString().slice(0, 10);
    const alerts = Array.isArray(st.alerts)
      ? st.alerts.filter(a => {
          if (!a || a.expired || /archived|expired|closed|inactive/i.test(String(a.Status || ''))) return false;
          const exp = String(a['Expires'] || '').trim();
          if (exp && /^\d{4}-\d{2}-\d{2}$/.test(exp) && exp < today) return false;
          return true;
        })
      : [];
    const feed = [];
    alerts.forEach(a => {
      const urgent = /urgent|code red/i.test(String(a['Priority'] || ''));
      const dtRaw = a['Timestamp'] || a['Date'] || a._updatedAt || '';
      feed.push({
        ts: parseTs(a['Timestamp'], a['Date'], a._updatedAt, a._migratedAt),
        key: 'alt:' + String(a['Alert ID'] || a._row || a['Title'] || '') + ':' + String(a['Timestamp'] || ''),
        badge: urgent ? '🚨 CODE RED' : '📢 ANNOUNCEMENT',
        badgeStyle: urgent ? 'background:rgba(239,68,68,.2);color:#fca5a5;border:1px solid rgba(239,68,68,.45);' : 'background:rgba(56,189,248,.18);color:#7dd3fc;border:1px solid rgba(56,189,248,.4);',
        title: esc(a['Title'] || 'Announcement'),
        meta: [esc(/exec|command/i.test(String(a['Audience'] || '')) ? 'Executives' : (/all crew/i.test(String(a['Audience'] || 'All Crew')) ? 'All Members' : String(a['Audience'] || 'All Members'))), esc(String(dtRaw).slice(0, 16).replace('T', ' '))].filter(Boolean).join(' • '),
        onclick: "window.magbV2OpenTile('dispatch', 0)"
      });
    });
    polls.forEach(p => {
      const dtRaw = p['Timestamp'] || p['Created'] || p['Date'] || p._updatedAt || '';
      feed.push({
        ts: parseTs(p['Timestamp'], p['Created'], p['Date'], p._updatedAt, p._migratedAt),
        key: 'poll:' + String(p['Poll ID'] || p._row || p['Question'] || ''),
        badge: '🗳️ POLL',
        badgeStyle: 'background:rgba(45,212,191,.16);color:#5eead4;border:1px solid rgba(45,212,191,.4);',
        title: esc(p['Question'] || p['Title'] || 'Crew Poll'),
        meta: [esc(/exec|command/i.test(String(p['Audience'] || '')) ? 'Executives' : (/all crew/i.test(String(p['Audience'] || 'All Crew')) ? 'All Members' : String(p['Audience'] || 'All Members'))), dtRaw ? esc(String(dtRaw).slice(0, 16).replace('T', ' ')) : ''].filter(Boolean).join(' • '),
        onclick: "window.magbV2OpenTile('dispatch', 1)"
      });
    });
    tasks.forEach(t => {
      const due = t['Due Date'] || '';
      feed.push({
        ts: parseTs(t['Timestamp'], t['Created At'], t['Date Assigned'], t._updatedAt, t['Due Date']),
        key: 'task:' + String(t['Task ID'] || t._row || t['Title'] || ''),
        badge: '📋 WORK ORDER',
        badgeStyle: 'background:rgba(192,132,252,.18);color:#e9d5ff;border:1px solid rgba(192,132,252,.4);',
        title: esc(t['Task Title'] || t['Title'] || t.title || 'Work Order'),
        meta: [esc(t['Assigned To'] || t['Assignee'] || ''), due ? 'Due ' + esc(due) : ''].filter(Boolean).join(' • ') || 'Open',
        onclick: "window.magbV2OpenTile('dispatch', 2)"
      });
    });
    recruits.forEach(r => {
      feed.push({
        ts: parseTs(r['Timestamp'], r['Date Applied'], r._updatedAt, r._migratedAt),
        key: 'rec:' + String(r['Member ID'] || r._row || r['Full Name'] || ''),
        badge: '🆕 RECRUIT',
        badgeStyle: 'background:rgba(163,230,53,.18);color:#bef264;border:1px solid rgba(163,230,53,.4);',
        title: esc(r['Full Name'] || 'Applicant'),
        meta: [esc(r['Email Address'] || ''), esc(r['City/Town'] || r.City || '')].filter(Boolean).join(' • '),
        onclick: "window.magbV2OpenTile('roster', 1)"
      });
    });
    intakes.forEach(r => {
      feed.push({
        ts: parseTs(r['Timestamp'], r['Submitted'], r['Created At'], r['Event Date'], r._updatedAt, r._migratedAt),
        key: 'int:' + String(r['Intake ID'] || r._row || r['Event Name'] || ''),
        badge: '📥 INTAKE',
        badgeStyle: 'background:rgba(251,191,36,.16);color:#fcd34d;border:1px solid rgba(251,191,36,.4);',
        title: esc(r['Event Name'] || r['Organization'] || r['Contact Name'] || 'Event Inquiry'),
        meta: [esc(r['Event Date'] || r['Date'] || ''), esc(r['City/Town'] || r['Location'] || '')].filter(Boolean).join(' • '),
        onclick: "window.magbV2OpenTile('events', 1)"
      });
    });
    approvals.forEach(x => {
      feed.push({
        ts: parseTs(x['Timestamp'], x['Date'], x._updatedAt),
        key: 'sig:' + String(x._row || x['Summary'] || x['Title'] || ''),
        badge: '🛡️ SIGN-OFF',
        badgeStyle: 'background:rgba(244,114,182,.18);color:#f9a8d4;border:1px solid rgba(244,114,182,.4);',
        title: esc(x['Summary'] || x['Title'] || x['Item'] || x['Member Name'] || 'Pending Sign-Off'),
        meta: esc(x['Submitted By'] || x['Member Name'] || 'Pending review'),
        onclick: "window.magbV2OpenTile('signoff', 0)"
      });
    });
    const out = includeDismissed ? feed : feed.filter(it => !dismissed.has(String(it.key || '')));
    out.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return out;
  }

  function renderActionCenterPanel() {
    const st = getLiveState();
    const esc = (v) => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const escJs = (v) => String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    const parseTs = (...vals) => {
      for (const v of vals) {
        if (!v) continue;
        const s = String(v).trim();
        if (!s) continue;
        const norm = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(s) ? s.replace(' ', 'T') : s;
        const t = Date.parse(norm);
        if (!isNaN(t)) return t;
      }
      return 0;
    };

    const recruits = Array.isArray(st.members)
      ? st.members.filter(m => /pending|applicant|recruit/i.test(String(m.Status || '')) && !/^rookie$/i.test(String(m.Status || '')))
      : [];
    const intakes = Array.isArray(st.intake)
      ? st.intake.filter(r => /new|pending|inquiry/i.test(String(r.Stage || r.Status || '')))
      : [];
    const idInfo = getCurrentExecIdentity();
    const tasks = getUserOpenTasks(st, idInfo);
    const polls = Array.isArray(st.polls)
      ? st.polls.filter(p => !/closed|ended/i.test(String(p.Status || '')) && !hasExecVotedPoll(p, idInfo))
      : [];
    const approvals = Array.isArray(st.pendingUpdates)
      ? st.pendingUpdates.filter(x => String(x.Status || 'Pending').trim().toLowerCase() === 'pending')
      : [];
    const today = new Date().toISOString().slice(0, 10);
    const alerts = Array.isArray(st.alerts)
      ? st.alerts.filter(a => {
          if (!a || a.expired || /archived|expired|closed|inactive/i.test(String(a.Status || ''))) return false;
          const exp = String(a['Expires'] || '').trim();
          if (exp && /^\d{4}-\d{2}-\d{2}$/.test(exp) && exp < today) return false;
          return true;
        })
      : [];

    const feed = [];

    alerts.forEach(a => {
      const title = esc(a['Title'] || 'Announcement');
      const urgent = /urgent|code red/i.test(String(a['Priority'] || ''));
      const aud = esc(/exec|command/i.test(String(a['Audience'] || '')) ? 'Executives' : (/all crew/i.test(String(a['Audience'] || 'All Crew')) ? 'All Members' : String(a['Audience'] || 'All Members')));
      const dtRaw = a['Timestamp'] || a['Date'] || a._updatedAt || '';
      const dt = esc(String(dtRaw).slice(0, 16).replace('T', ' '));
      const ts = parseTs(a['Timestamp'], a['Date'], a._updatedAt, a._migratedAt);
      const postedBy = esc(a['Posted By'] || '');
      feed.push({
        ts,
        badge: urgent ? '🚨 CODE RED' : '📢 ANNOUNCEMENT',
        badgeStyle: urgent ? 'background:rgba(239,68,68,.2);color:#fca5a5;border:1px solid rgba(239,68,68,.45);' : 'background:rgba(56,189,248,.18);color:#7dd3fc;border:1px solid rgba(56,189,248,.4);',
        title,
        meta: [aud, postedBy ? 'by ' + postedBy : '', dt].filter(Boolean).join(' • '),
        btnHtml: `<button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(1)">Read →</button>`
      });
    });

    recruits.forEach(r => {
      const name = esc(r['Full Name'] || 'Applicant');
      const email = esc(r['Email Address'] || '');
      const city = esc(r['City/Town'] || r.City || '');
      const mid = escJs(r['Member ID'] || '');
      const row = Number(r._row) || 0;
      const dtRaw = r['Timestamp'] || r['Date Applied'] || r['Year Joined'] || r._updatedAt || '';
      const ts = parseTs(r['Timestamp'], r['Date Applied'], r._updatedAt, r._migratedAt);
      feed.push({
        ts,
        badge: '🆕 RECRUIT',
        badgeStyle: 'background:rgba(163,230,53,.18);color:#bef264;border:1px solid rgba(163,230,53,.4);',
        title: name,
        meta: [email, city, dtRaw ? String(dtRaw).slice(0, 16).replace('T', ' ') : ''].filter(Boolean).join(' • '),
        btnHtml: `<button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbV2ApproveRecruit(${row}, '${mid}', '${escJs(r['Full Name'] || 'Applicant')}')">✓ Approve → Rookie</button>`
      });
    });

    intakes.forEach(r => {
      const title = esc(r['Event Name'] || r['Organization'] || r['Contact Name'] || 'Event Inquiry');
      const dt = esc(r['Event Date'] || r['Date'] || r['Preferred Date'] || '');
      const city = esc(r['City/Town'] || r['Location'] || r['City'] || '');
      const stage = esc(r['Stage'] || r['Status'] || 'New');
      const ts = parseTs(r['Timestamp'], r['Submitted'], r['Created At'], r['Event Date'], r._updatedAt, r._migratedAt);
      feed.push({
        ts,
        badge: '📥 EVENT INTAKE',
        badgeStyle: 'background:rgba(251,191,36,.16);color:#fcd34d;border:1px solid rgba(251,191,36,.4);',
        title,
        meta: [dt, city, stage].filter(Boolean).join(' • '),
        btnHtml: `<button type="button" class="hq-btn" onclick="window.magbV2OpenTile('events', 1)">Open →</button>`
      });
    });

    tasks.forEach(t => {
      const title = esc(t['Task Title'] || t['Title'] || t.title || 'Work Order');
      const who = esc(t['Assigned To'] || t['Assignee'] || '');
      const due = esc(t['Due Date'] || '');
      const ts = parseTs(t['Timestamp'], t['Created At'], t['Date Assigned'], t._updatedAt, t['Due Date']);
      feed.push({
        ts,
        badge: '📋 WORK ORDER',
        badgeStyle: 'background:rgba(192,132,252,.18);color:#e9d5ff;border:1px solid rgba(192,132,252,.4);',
        title,
        meta: [who, due ? 'Due ' + due : ''].filter(Boolean).join(' • ') || 'Open',
        btnHtml: `<button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(2)">Open →</button>`
      });
    });

    approvals.forEach(x => {
      const title = esc(x['Summary'] || x['Title'] || x['Item'] || x['Member Name'] || 'Pending Sign-Off');
      const who = esc(x['Submitted By'] || x['Member Name'] || '');
      const dtRaw = x['Timestamp'] || x['Date'] || x._updatedAt || '';
      const ts = parseTs(x['Timestamp'], x['Date'], x._updatedAt);
      feed.push({
        ts,
        badge: '🛡️ SIGN-OFF',
        badgeStyle: 'background:rgba(244,114,182,.18);color:#f9a8d4;border:1px solid rgba(244,114,182,.4);',
        title,
        meta: [who, dtRaw ? String(dtRaw).slice(0, 16).replace('T', ' ') : 'Pending review'].filter(Boolean).join(' • '),
        btnHtml: `<button type="button" class="hq-btn" onclick="window.magbV2OpenTile('signoff', 0)">Review →</button>`
      });
    });

    polls.forEach(p => {
      const q = esc(p['Question'] || p['Title'] || 'Crew Poll');
      const aud = esc(/exec|command/i.test(String(p['Audience'] || '')) ? 'Executives' : (/all crew/i.test(String(p['Audience'] || 'All Crew')) ? 'All Members' : String(p['Audience'] || 'All Members')));
      const dtRaw = p['Timestamp'] || p['Created'] || p['Date'] || p._updatedAt || '';
      const ts = parseTs(p['Timestamp'], p['Created'], p['Date'], p._updatedAt, p._migratedAt);
      feed.push({
        ts,
        badge: '🗳️ POLL',
        badgeStyle: 'background:rgba(45,212,191,.16);color:#5eead4;border:1px solid rgba(45,212,191,.4);',
        title: q,
        meta: [aud, dtRaw ? String(dtRaw).slice(0, 16).replace('T', ' ') : ''].filter(Boolean).join(' • '),
        btnHtml: `<button type="button" class="hq-btn" onclick="window.magbV2OpenTile('polls', 0)">Vote →</button>`
      });
    });

    feed.sort((a, b) => (b.ts || 0) - (a.ts || 0));

    if (!feed.length) {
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

    const rowsHtml = feed.map(item => `
      <div class="v2-recruit-row" style="gap:10px;align-items:center;">
        <div style="min-width:0;flex:1;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:3px;">
            <span style="display:inline-block;padding:1px 6px;font-size:9.5px;font-weight:800;letter-spacing:.03em;${item.badgeStyle}">${item.badge}</span>
          </div>
          <div style="font-weight:900;font-size:13px;color:#f8fafc;">${item.title}</div>
          <div style="font-size:11px;color:#94a3b8;">${item.meta || 'Active'}</div>
        </div>
        ${item.btnHtml}
      </div>`).join('');

    return `
      <div class="v2-custom-panel">
        <div class="v2-card v2-action-card">
          <div class="v2-action-head">
            <h3>🚨 Action Center <span class="v2-action-count">${feed.length}</span></h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="hq-btn" onclick="window.magbV2SelectSubTab(1)">+ Announcement</button>
            </div>
          </div>
          <p style="font-size:11.5px;color:#94a3b8;margin:-4px 0 10px;">Sorted newest first — includes active announcements, recruits, intakes, work orders, sign-offs, and open polls.</p>
          ${rowsHtml}
        </div>
      </div>`;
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
            const iWho = esc(r['Interviewer'] || '');
            const iDate = esc(r['Interview Date'] || '');
            const iNotes = esc(r['Interview Notes'] || '');
            const iDec = esc(r['Interview Decision'] || '');
            const iDecColor = iDec === 'Approve' ? '#a3e635' : (iDec === 'Decline' ? '#f87171' : (iDec === 'Hold' ? '#fbbf24' : '#94a3b8'));
            return `
              <div class="v2-recruit-row" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="min-width:0;">
                  <div style="font-weight:900;font-size:13.5px;color:#f8fafc;">${name}</div>
                  ${metaLine ? `<div style="font-size:11.5px;color:#94a3b8;margin-top:2px;overflow-wrap:anywhere;">${metaLine}</div>` : ''}
                  ${extraBits.length ? `<div style="font-size:11px;color:#cbd5e1;margin-top:4px;line-height:1.35;overflow-wrap:anywhere;">${extraBits.join(' • ')}</div>` : ''}
                  <details style="margin-top:6px;background:rgba(88,28,135,0.22);border:1px solid rgba(167,139,250,0.35);border-radius:6px;padding:5px 8px;">
                    <summary style="cursor:pointer;font-size:11px;font-weight:800;color:#ddd6fe;display:flex;align-items:center;justify-content:space-between;gap:8px;">
                      <span>Interview Notes <span style="font-size:9px;padding:1px 4px;border-radius:3px;background:rgba(167,139,250,0.22);color:#ede9fe;margin-left:4px;">EXEC ONLY</span> ▾</span>
                      ${iDec ? `<span style="font-size:10px;font-weight:900;color:${iDecColor};">${iDec}</span>` : ''}
                    </summary>
                    <div style="margin-top:5px;padding-top:5px;border-top:1px solid rgba(167,139,250,0.22);font-size:11px;color:#e2e8f0;line-height:1.4;">
                      ${(iWho || iDate) ? `<div style="color:#cbd5e1;margin-bottom:3px;">${iWho ? `<strong>Interviewer:</strong> ${iWho}` : ''}${(iWho && iDate) ? ' • ' : ''}${iDate ? `<strong>Date:</strong> ${iDate}` : ''}</div>` : ''}
                      ${iNotes ? `<div style="white-space:pre-line;">${iNotes}</div>` : `<div style="color:#94a3b8;font-style:italic;">No interview notes logged yet — tap 👁 View / Edit to add.</div>`}
                    </div>
                  </details>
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
              ? `<div class="v2-msg-row bot"><img class="v2-msg-avatar" src="${repIcon}" alt="" /><div class="v2-msg bot">${String(m.text).replace(/</g, '&lt;').replace(/\n/g, '<br/>')}${m.actionLabel && m.actionFn ? `<div style="margin-top:6px;"><button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.${m.actionFn} && window.${m.actionFn}()">${String(m.actionLabel).replace(/</g,'&lt;')}</button></div>` : ''}</div></div>`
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
              <input type="file" accept="image/*,.pdf,.csv" style="display:none;" onchange="window.magbV2HandleDropFile(this)" />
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
    if (!role.isTreasurer) {
      return '<div class="v2-custom-panel"><div class="v2-card"><h3 style="margin:0 0 6px 0;">Data &amp; Reports</h3><p style="font-size:12px;color:#94a3b8;margin:0;">This hub is restricted to Treasurer / Admin access.</p></div></div>';
    }
    const st = getLiveState();
    const finSel = document.getElementById('finance-year-select');
    const dynYrNum = new Date().getFullYear();
    const curYear = (finSel && finSel.value) ? finSel.value : String(dynYrNum);
    const yearOpts = [String(dynYrNum - 1), String(dynYrNum), String(dynYrNum + 1), 'ALL'].map(y =>
      `<option value="${y}" ${curYear === y ? 'selected' : ''}>${y === 'ALL' ? 'All Years' : y}</option>`
    ).join('');
    const syncMeta = (st && st.financeSyncMeta) || {};
    const _num = (v) => parseFloat(String(v || 0).replace(/[^0-9.-]/g, '')) || 0;
    const _yrMatch = (dt, yrField) => {
      if (curYear === 'ALL') return true;
      const y = String(yrField || '').trim() || String(dt || '').trim().slice(0, 4);
      return y === String(curYear);
    };
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const _money = (n) => '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const _chanMap = new Map();
    (st.donations || []).filter((d) => _yrMatch(d['Donation Date'] || d['Date'])).forEach((d) => {
      const k = String(d['Donation Method'] || d['Donation Type'] || 'Other').trim() || 'Other';
      _chanMap.set(k, (_chanMap.get(k) || 0) + _num(d['Amount']));
    });
    const _duesSum = (st.dues || []).filter((d) => _yrMatch(d['Payment Date'], d['Dues Year'])).reduce((s, d) => s + _num(d['Amount']), 0);
    if (_duesSum > 0) _chanMap.set('Membership Dues', (_chanMap.get('Membership Dues') || 0) + _duesSum);
    const _chanRows = Array.from(_chanMap.entries()).sort((a, b) => b[1] - a[1]);
    const _expCatMap = new Map();
    (st.expenses || []).filter((e) => _yrMatch(e['Expense Date'] || e['Date'])).forEach((e) => {
      const k = String(e['Category'] || 'Uncategorized').trim() || 'Uncategorized';
      _expCatMap.set(k, (_expCatMap.get(k) || 0) + _num(e['Amount']));
    });
    const _expCatRows = Array.from(_expCatMap.entries()).sort((a, b) => b[1] - a[1]);

    const zeffyBadge = syncMeta.triggerActive ? '🟢 Hourly Sync ON' : '⚪ Manual Sync';
    const card = (title, desc, badge, btns) => `
      <div style="background:#090d16;border:1px solid var(--border-soft);padding:12px;display:flex;flex-direction:column;gap:8px;justify-content:space-between;">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <strong style="font-size:13px;color:#fff;">${title}</strong>
            <span style="font-size:10px;padding:2px 6px;border:1px solid var(--border-soft);color:var(--accent);text-transform:uppercase;letter-spacing:0.06em;">${badge}</span>
          </div>
          <p style="font-size:11.5px;color:#94a3b8;margin:0;line-height:1.45;">${desc}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">${btns}</div>
      </div>`;

    return `
      <div class="v2-custom-panel">
        <div class="v2-card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <h3 style="margin:0 0 2px 0;">${v2.skin === 'sumerian' ? 'Chronicles & Data Vault' : 'Data & Reports Hub'}</h3>
            <p style="font-size:11.5px;color:#94a3b8;margin:0;">All bulk importers, auto-sync tools, CSV/PDF exports, emailed packets, and AI summaries in one place.</p>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;">
            <span>Report Year:</span>
            <select class="hq-btn" style="padding:6px 10px;" onchange="window.magbV2SetReportYear(this.value)">
              ${yearOpts}
            </select>
          </label>
        </div>

        <details class="v2-card" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>📥 Bulk Importers &amp; Auto-Sync (${role.isTreasurer ? '3' : '1'})</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">Tap to expand ▾</span>
          </summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:12px;">
            ${card(
              'Etsy Orders & Monthly Report Importer',
              'Import Etsy CSVs, PDFs, or order reports (with optional AI parsing) or manually log an Etsy sale and deduct merch stock.',
              'CSV / AI',
              `<button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="document.getElementById('btn-open-etsy-import')?.click()">📥 Import Etsy / ✨ AI</button>
               <button type="button" class="hq-btn" onclick="window.magbOpenManualEtsyModal && window.magbOpenManualEtsyModal()">➕ Manual Log Etsy Sale</button>`
            )}
            ${role.isTreasurer ? card(
              'Bank Statement PDF Reconciler (Rockland Trust)',
              'Upload a Rockland Trust PDF/CSV statement with optional AI parsing. Already-logged entries are auto-unchecked so you only import what is missing.',
              'PDF / AI',
              `<button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbOpenStatementImporter ? window.magbOpenStatementImporter('rockland') : document.getElementById('btn-open-ai-statement')?.click()">📄 Upload &amp; Reconcile PDF / AI</button>`
            ) : ''}
            ${role.isTreasurer ? card(
              'Zeffy Importer & Hourly Auto-Sync',
              'Pull recent Zeffy emails from Gmail, or upload a Zeffy CSV/PDF/report with AI parsing and duplicate reconciliation (Donations vs. Dues vs. Events).',
              zeffyBadge,
              `<button type="button" class="hq-btn" onclick="window.magbTriggerZeffySync(this, false)">🔄 Sync Zeffy Now</button>
               <button type="button" class="hq-btn" onclick="window.magbTriggerZeffySync(this, true)">${syncMeta.triggerActive ? '✓ Hourly Sync Active' : '⚡ Enable Hourly Sync'}</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbOpenStatementImporter ? window.magbOpenStatementImporter('zeffy') : document.getElementById('btn-open-ai-statement')?.click()">📥 Import Zeffy / ✨ AI</button>`
            ) : ''}
          </div>
        </details>

        <details class="v2-card" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>📊 Operations &amp; Crew Reports (4)</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">Tap to expand ▾</span>
          </summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:12px;">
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
               <button type="button" class="hq-btn" onclick="window.magbRunReport('roster','pdf')">🖨️ Print / PDF</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('roster','email')">✉️ Email</button>`
            )}
            ${card(
              'Season Events & Attendance',
              `Scheduled and completed ${curYear} troops with venues, event leads, and In / Maybe / Out RSVP headcounts.`,
              curYear,
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('events','csv')">⬇ CSV</button>
               <button type="button" class="hq-btn" onclick="window.magbRunReport('events','pdf')">🖨️ Print / PDF</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('events','email')">✉️ Email</button>`
            )}
            ${card(
              '✨ AI Event Feedback Summary',
              'Synthesizes post-event crew feedback into top wins, recurring friction points, and next-troop action items.',
              'AI Brief',
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('ai_feedback')">✨ Generate</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('ai_feedback','email')">✉️ Email</button>`
            )}
          </div>
        </details>

        <details class="v2-card" id="v2-usage-analytics-details" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>📱 App Usage &amp; Member Adoption</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">Tap to expand ▾</span>
          </summary>
          <div id="v2-usage-analytics-body" style="margin-top:12px;">
            ${window._magbRenderUsageAnalyticsBody ? window._magbRenderUsageAnalyticsBody() : '<div style="font-size:12px;color:#94a3b8;">Click Load Analytics to fetch app usage data from the Usage Log sheet.</div>'}
          </div>
        </details>

        ${role.isTreasurer ? `
        <details class="v2-card" style="padding:12px;border-color:var(--accent);">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>🏛️ Treasury &amp; 501(c)(3) Financial Reports (3)</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">Tap to expand ▾</span>
          </summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:12px;">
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
              `<button type="button" class="hq-btn" onclick="window.magbRunReport('ai_finance')">✨ Generate</button>
               <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbRunReport('ai_finance','email')">✉️ Email</button>`
            )}
          </div>
        </details>
        <details class="v2-card" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>📈 Income by Channel &amp; Expenses by Category (${curYear})</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">Tap to expand ▾</span>
          </summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px;">
            <div style="background:rgba(2,6,23,0.55);border:1px solid var(--border-soft);border-radius:8px;padding:10px;">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#a3e635;margin-bottom:8px;">Income by Channel</div>
              ${_chanRows.length ? _chanRows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.12);"><span style="color:#e2e8f0;">${esc(k)}</span><strong style="color:#a3e635;">${_money(v)}</strong></div>`).join('') : '<div style="font-size:11.5px;color:#94a3b8;">No income logged for this year.</div>'}
            </div>
            <div style="background:rgba(2,6,23,0.55);border:1px solid var(--border-soft);border-radius:8px;padding:10px;">
              <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#fbbf24;margin-bottom:8px;">Expenses by Category</div>
              ${_expCatRows.length ? _expCatRows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.12);"><span style="color:#e2e8f0;">${esc(k)}</span><strong style="color:#fbbf24;">${_money(v)}</strong></div>`).join('') : '<div style="font-size:11.5px;color:#94a3b8;">No expenses logged for this year.</div>'}
            </div>
          </div>
        </details>` : ''}
      </div>
    `;
  }

  window.magbTriggerZeffySync = async (btn, installTrigger) => {
    if (typeof syncUrl === 'undefined' || !syncUrl) {
      if (typeof showToast === 'function') showToast('Connect Apps Script Sync first.', true);
      return;
    }
    const orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = installTrigger ? '⏳ Enabling...' : '⏳ Syncing...'; }
    if (typeof showToast === 'function') showToast(installTrigger ? 'Enabling hourly Zeffy Gmail sync...' : 'Scanning Zeffy emails in david@maghostbusters.com...');
    try {
      const payload = installTrigger ? { action: 'installFinanceTrigger' } : { action: 'syncFinanceAlerts', daysBack: 30 };
      const res = await postSheetAction(payload);
      if (installTrigger) {
        if (res && res.ok) {
          if (!state.financeSyncMeta) state.financeSyncMeta = {};
          state.financeSyncMeta.triggerActive = true;
          if (typeof saveState === 'function') saveState();
          if (typeof showToast === 'function') showToast(res.message || 'Hourly Zeffy email auto-sync enabled!');
          renderV2();
        } else {
          const msg = (res && (res.message || res.error)) ? String(res.message || res.error) : 'Could not enable trigger — verify you are signed in as Admin/Treasurer.';
          if (typeof showToast === 'function') showToast(msg, true);
          if (btn) { btn.disabled = false; btn.textContent = orig; }
        }
      } else {
        if (res && typeof res.addedDonations === 'number') {
          if (typeof showToast === 'function') showToast(`Zeffy sync complete: +${res.addedDonations} donations, +${res.addedDues || 0} dues (${res.skipped || 0} skipped).`);
          if (typeof syncFromSheet === 'function') syncFromSheet(true);
        } else {
          if (typeof showToast === 'function') showToast((res && res.message) ? res.message : 'Zeffy email sync triggered — refreshing sheet...');
        }
        if (btn) { btn.disabled = false; btn.textContent = orig; }
      }
    } catch (err) {
      if (typeof showToast === 'function') showToast('Zeffy sync error: ' + (err && err.message ? err.message : 'Network error'), true);
      if (btn) { btn.disabled = false; btn.textContent = orig; }
    }
  };


  // === APP USAGE & ADOPTION ANALYTICS (Data & Reports) ===
  function _fmtDur(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60);
    if (m < 60) return m + 'm ' + (s % 60) + 's';
    const h = Math.floor(m / 60);
    return h + 'h ' + (m % 60) + 'm';
  }

  window._magbRenderUsageAnalyticsBody = function() {
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const c = window._magbUsageAnalyticsCache;
    const days = (c && c.days != null) ? Number(c.days) : (window._magbUsageAnalyticsDays != null ? Number(window._magbUsageAnalyticsDays) : 30);
    const controls = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:12px;">
        <select id="v2-usage-days" class="hq-btn" style="padding:6px 10px;" onchange="window._magbUsageAnalyticsDays=Number(this.value)">
          <option value="30" ${days === 30 ? 'selected' : ''}>Last 30 Days</option>
          <option value="90" ${days === 90 ? 'selected' : ''}>Last 90 Days</option>
          <option value="365" ${days === 365 ? 'selected' : ''}>Last 12 Months</option>
          <option value="0" ${days === 0 ? 'selected' : ''}>All Time</option>
        </select>
        <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbLoadUsageAnalytics(this)">🔄 ${c ? 'Refresh' : 'Load Analytics'}</button>
        ${c ? `<button type="button" class="hq-btn" onclick="window.magbExportUsageCsv()">⬇ Export CSV</button>` : ''}
        <span id="v2-usage-status" style="font-size:11px;color:#94a3b8;">${c ? ('Updated ' + new Date(c.generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : ''}</span>
      </div>`;

    if (!c) {
      return controls + `<div style="font-size:12px;color:#94a3b8;padding:8px 0;">Load analytics to see who is using the Executive Portal and Member Hub, who hasn't opened it yet, total sessions, time spent, top visited areas, and app versions.</div>`;
    }

    const activeUsers = c.activeUsers || [];
    const inactiveMembers = c.inactiveMembers || [];
    const topTabs = c.topTabs || [];
    const versions = c.versions || [];
    const recent = c.recentSessions || [];
    const maxTab = topTabs.length ? Math.max(1, topTabs[0].count) : 1;

    const kpi = (label, val, sub) => `
      <div style="background:#090d16;border:1px solid var(--border-soft);padding:10px;display:flex;flex-direction:column;gap:2px;">
        <span style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;">${label}</span>
        <strong style="font-size:18px;color:var(--accent);">${val}</strong>
        <span style="font-size:10.5px;color:#cbd5e1;">${sub}</span>
      </div>`;

    return controls + `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-bottom:12px;">
        ${kpi('Roster Adoption', c.adoptionPct + '%', c.matchedRosterCount + ' of ' + c.totalActiveMembers + ' active')}
        ${kpi('Total Sessions', c.totalSessions, c.memberSessions + ' Member · ' + c.execSessions + ' Exec')}
        ${kpi('Total Time', _fmtDur(c.totalDurationSec), 'Avg ' + _fmtDur(c.avgDurationSec) + ' / session')}
        ${kpi('Top Area', esc(topTabs[0] ? topTabs[0].name : '—'), topTabs[0] ? (topTabs[0].count + ' visits') : 'No data')}
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:12px;">
        <div style="background:#090d16;border:1px solid var(--border-soft);padding:10px;max-height:300px;overflow-y:auto;">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#a3e635;margin-bottom:8px;">✅ Using the App (${activeUsers.length})</div>
          ${activeUsers.length ? activeUsers.map(u => {
            const dt = u.lastSeenIso ? new Date(u.lastSeenIso).toLocaleDateString([], { month: 'short', day: 'numeric' }) : '—';
            const badges = [];
            if (u.memberSessions) badges.push(`M:${u.memberSessions}`);
            if (u.execSessions) badges.push(`E:${u.execSessions}`);
            return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.12);font-size:11.5px;">
              <div>
                <div style="color:#f8fafc;font-weight:700;">${esc(u.name)}</div>
                <div style="font-size:10px;color:#94a3b8;">${badges.join(' · ')} · ${_fmtDur(u.totalDurationSec)}${u.latestVersion ? ' · ' + esc(u.latestVersion) : ''}</div>
              </div>
              <div style="text-align:right;font-size:10.5px;color:#cbd5e1;white-space:nowrap;">${dt}</div>
            </div>`;
          }).join('') : '<div style="font-size:11.5px;color:#94a3b8;">No usage sessions logged in this window.</div>'}
        </div>

        <div style="background:#090d16;border:1px solid var(--border-soft);padding:10px;max-height:300px;overflow-y:auto;">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#fbbf24;margin-bottom:8px;">⏳ Haven't Used Yet (${inactiveMembers.length})</div>
          ${inactiveMembers.length ? inactiveMembers.map(m => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid rgba(148,163,184,0.12);font-size:11.5px;">
              <span style="color:#e2e8f0;">${esc(m.name)}</span>
              <span style="font-size:10px;color:#94a3b8;">${esc(m.role || m.status || 'Member')}</span>
            </div>`).join('') : '<div style="font-size:11.5px;color:#a3e635;">Everyone on the active roster has used the app!</div>'}
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:12px;">
        <div style="background:#090d16;border:1px solid var(--border-soft);padding:10px;">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--accent);margin-bottom:8px;">Most Visited Areas</div>
          ${topTabs.length ? topTabs.map(t => `
            <div style="margin-bottom:6px;font-size:11.5px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:2px;">
                <span style="color:#e2e8f0;">${esc(t.name)}</span>
                <span style="color:#94a3b8;">${t.count}</span>
              </div>
              <div style="height:5px;background:rgba(148,163,184,0.18);overflow:hidden;">
                <div style="height:100%;width:${Math.round((t.count / maxTab) * 100)}%;background:var(--accent);"></div>
              </div>
            </div>`).join('') : '<div style="font-size:11.5px;color:#94a3b8;">No tab visits recorded.</div>'}
        </div>

        <div style="background:#090d16;border:1px solid var(--border-soft);padding:10px;">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--accent);margin-bottom:8px;">App Versions Seen</div>
          ${versions.length ? versions.map(v => `
            <div style="display:flex;justify-content:space-between;font-size:11.5px;padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.12);">
              <span style="color:#e2e8f0;">${esc(v.version)}</span>
              <strong style="color:var(--accent);">${v.count} sessions</strong>
            </div>`).join('') : '<div style="font-size:11.5px;color:#94a3b8;">No version data recorded.</div>'}
        </div>
      </div>

      ${recent.length ? `
      <div style="background:#090d16;border:1px solid var(--border-soft);padding:10px;overflow-x:auto;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:#94a3b8;margin-bottom:6px;">Recent Activity (Latest ${Math.min(15, recent.length)})</div>
        <table style="width:100%;border-collapse:collapse;font-size:11px;color:#e2e8f0;">
          <thead>
            <tr style="text-align:left;border-bottom:1px solid var(--border-soft);color:#94a3b8;">
              <th style="padding:4px 6px;">When</th>
              <th style="padding:4px 6px;">User</th>
              <th style="padding:4px 6px;">App</th>
              <th style="padding:4px 6px;">Time</th>
              <th style="padding:4px 6px;">Version</th>
            </tr>
          </thead>
          <tbody>
            ${recent.slice(0, 15).map(r => {
              const dt = r.lastSeenIso ? new Date(r.lastSeenIso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
              return `<tr style="border-bottom:1px solid rgba(148,163,184,0.1);">
                <td style="padding:4px 6px;white-space:nowrap;">${dt}</td>
                <td style="padding:4px 6px;">${esc(r.user)}</td>
                <td style="padding:4px 6px;white-space:nowrap;">${esc(r.app)}</td>
                <td style="padding:4px 6px;white-space:nowrap;">${_fmtDur(r.durationSec)}</td>
                <td style="padding:4px 6px;white-space:nowrap;">${esc(r.version)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>` : ''}
    `;
  };

  function _magbNormFirstLast_(raw) {
    const parts = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return parts[0] + ' ' + parts[parts.length - 1];
    return parts[0] || '';
  }

  function _magbBuildUsageAnalyticsFromFirestore_(docs, days) {
    const cutoffMs = days > 0 ? (Date.now() - days * 86400 * 1000) : 0;
    const st = (typeof getLiveState === 'function') ? getLiveState() : {};
    const membersRaw = Array.isArray(st.members) ? st.members : [];
    const rosterMembers = [];
    const emailToName = {};
    const nameLowerMap = {};
    const firstLastMap = {};
    membersRaw.forEach((row) => {
      const mName = String(row['Full Name'] || row['Name'] || row.name || '').trim();
      if (!mName) return;
      const status = String(row['Status'] || row.status || 'Active').trim();
      const stLow = status.toLowerCase();
      if (stLow.indexOf('inactive') >= 0 || stLow.indexOf('retired') >= 0 || stLow.indexOf('former') >= 0 || stLow.indexOf('archived') >= 0 || stLow.indexOf('suspended') >= 0 || stLow.indexOf('disgraced') >= 0 || stLow.indexOf('removed') >= 0) return;
      const memshipLow = String(row['Membership'] || row.membership || '').trim().toLowerCase();
      if (memshipLow.indexOf('friend') >= 0 || memshipLow.indexOf('family') >= 0) return;
      const role = String(row['Operational Role'] || row['Role'] || row.role || 'Member').trim();
      const roleLow = role.toLowerCase();
      if (roleLow.indexOf('friend of magb') >= 0 || roleLow.indexOf('family member') >= 0) return;
      const em1 = String(row['Email Address'] || row['Email'] || row.email || '').trim().toLowerCase();
      const em2 = String(row['Secondary Email'] || row.secondaryEmail || '').trim().toLowerCase();
      if (em1) emailToName[em1] = mName;
      if (em2) emailToName[em2] = mName;
      nameLowerMap[mName.toLowerCase()] = mName;
      const fl = _magbNormFirstLast_(mName);
      if (fl) firstLastMap[fl] = mName;
      rosterMembers.push({ name: mName, role: role || 'Member', status: status || 'Active', email: em1 || em2 || '' });
    });

    const userStats = {};
    const tabCounts = {};
    const versionCounts = {};
    const recentSessions = [];
    let execSessions = 0;
    let memberSessions = 0;
    let totalDurationSec = 0;

    docs.forEach((vr) => {
      if (!vr) return;
      const rawMs = Number(vr.lastSeenMs) || Date.parse(vr.lastSeenAt || vr._updatedAt || vr.startedAt || '') || 0;
      if (cutoffMs > 0 && rawMs && rawMs < cutoffMs) return;
      const app = String(vr.app || 'Unknown').trim();
      const isMemberApp = app.toLowerCase().indexOf('member') >= 0;
      const rawUser = String(vr.name || vr.user || vr.email || 'Anonymous Crew').trim() || 'Anonymous Crew';
      const rawLow = rawUser.toLowerCase();
      const emLow = String(vr.email || '').trim().toLowerCase();
      const fl = _magbNormFirstLast_(rawUser);
      const canonical = (emLow && emailToName[emLow]) || emailToName[rawLow] || nameLowerMap[rawLow] || (fl && firstLastMap[fl]) || rawUser;
      const dur = Math.max(0, Math.round(Number(vr.durationSec) || 0));
      const tabsStr = String(vr.tabs || '').trim();
      const ver = String(vr.version || 'Unknown').trim() || 'Unknown';
      const lastIso = rawMs ? new Date(rawMs).toISOString() : '';

      if (isMemberApp) memberSessions++;
      else execSessions++;
      totalDurationSec += dur;
      versionCounts[ver] = (versionCounts[ver] || 0) + 1;

      if (!userStats[canonical]) {
        userStats[canonical] = { name: canonical, execSessions: 0, memberSessions: 0, totalSessions: 0, totalDurationSec: 0, lastSeenMs: 0, lastSeenIso: '', versions: {}, tabs: {} };
      }
      const us = userStats[canonical];
      us.totalSessions++;
      if (isMemberApp) us.memberSessions++;
      else us.execSessions++;
      us.totalDurationSec += dur;
      if (rawMs >= us.lastSeenMs) { us.lastSeenMs = rawMs; us.lastSeenIso = lastIso; }
      us.versions[ver] = (us.versions[ver] || 0) + 1;
      if (tabsStr) {
        tabsStr.split(',').forEach((t) => {
          const k = t.trim();
          if (!k) return;
          tabCounts[k] = (tabCounts[k] || 0) + 1;
          us.tabs[k] = (us.tabs[k] || 0) + 1;
        });
      }
      recentSessions.push({ tsMs: rawMs, lastSeenIso: lastIso, app, user: canonical, durationSec: dur, tabs: tabsStr, version: ver });
    });

    const activeLowerSet = {};
    const activeUsers = Object.keys(userStats).map((k) => {
      activeLowerSet[k.toLowerCase()] = true;
      const u = userStats[k];
      const topVers = Object.keys(u.versions).sort((a, b) => u.versions[b] - u.versions[a]);
      const topTabList = Object.keys(u.tabs).sort((a, b) => u.tabs[b] - u.tabs[a]).slice(0, 3);
      return { name: u.name, execSessions: u.execSessions, memberSessions: u.memberSessions, totalSessions: u.totalSessions, totalDurationSec: u.totalDurationSec, lastSeenMs: u.lastSeenMs, lastSeenIso: u.lastSeenIso, latestVersion: topVers[0] || '', topTabs: topTabList };
    }).sort((a, b) => (b.lastSeenMs - a.lastSeenMs) || (b.totalSessions - a.totalSessions));

    let matchedRosterCount = 0;
    const inactiveMembers = [];
    rosterMembers.forEach((rm) => {
      if (activeLowerSet[rm.name.toLowerCase()]) matchedRosterCount++;
      else inactiveMembers.push(rm);
    });
    inactiveMembers.sort((a, b) => a.name.localeCompare(b.name));

    const totalSessions = execSessions + memberSessions;
    const totalActiveMembers = rosterMembers.length;
    const adoptionPct = totalActiveMembers ? Math.round((matchedRosterCount / totalActiveMembers) * 100) : 0;
    const topTabs = Object.keys(tabCounts).map((k) => ({ name: k, count: tabCounts[k] })).sort((a, b) => b.count - a.count).slice(0, 10);
    const versions = Object.keys(versionCounts).map((k) => ({ version: k, count: versionCounts[k] })).sort((a, b) => b.count - a.count).slice(0, 8);
    recentSessions.sort((a, b) => b.tsMs - a.tsMs);

    return {
      ok: true,
      source: 'Firestore',
      days,
      generatedAt: new Date().toISOString(),
      totalSessions,
      execSessions,
      memberSessions,
      totalDurationSec,
      avgDurationSec: totalSessions ? Math.round(totalDurationSec / totalSessions) : 0,
      totalActiveMembers,
      matchedRosterCount,
      adoptionPct,
      activeUsers,
      inactiveMembers,
      topTabs,
      versions,
      recentSessions: recentSessions.slice(0, 20)
    };
  }

  window.magbLoadUsageAnalytics = async function(btn) {
    const daysEl = document.getElementById('v2-usage-days');
    const days = daysEl ? Number(daysEl.value) : (window._magbUsageAnalyticsDays != null ? Number(window._magbUsageAnalyticsDays) : 30);
    window._magbUsageAnalyticsDays = days;
    const statusEl = document.getElementById('v2-usage-status');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Loading...'; }
    if (statusEl) statusEl.textContent = 'Reading Firestore usageLog...';
    const t0 = performance.now ? performance.now() : Date.now();
    try {
      if (window.magbDb) {
        try {
          const snap = await window.magbDb.collection('usageLog').get();
          const docs = [];
          snap.forEach((d) => docs.push(d.data() || {}));
          if (docs.length > 0) {
            const res = _magbBuildUsageAnalyticsFromFirestore_(docs, days);
            const ms = Math.round((performance.now ? performance.now() : Date.now()) - t0);
            window._magbUsageAnalyticsCache = res;
            const bodyEl = document.getElementById('v2-usage-analytics-body');
            if (bodyEl) bodyEl.innerHTML = window._magbRenderUsageAnalyticsBody();
            const stAfter = document.getElementById('v2-usage-status');
            if (stAfter) stAfter.textContent = `Firestore · ${ms}ms · ${docs.length} sessions`;
            return;
          }
        } catch (fsErr) {
          console.warn('Firestore usageLog read failed, falling back to Sheet:', fsErr);
        }
      }
      if (statusEl) statusEl.textContent = 'Falling back to Sheet Usage Log...';
      if (typeof postSheetAction !== 'function') throw new Error('Backend sync not available.');
      const res = await postSheetAction({ action: 'getUsageAnalytics', days });
      if (!res || res.ok === false) throw new Error((res && res.error) || 'Failed to load analytics.');
      res.source = 'Sheet Fallback';
      window._magbUsageAnalyticsCache = res;
      const bodyEl = document.getElementById('v2-usage-analytics-body');
      if (bodyEl) bodyEl.innerHTML = window._magbRenderUsageAnalyticsBody();
      const stAfter = document.getElementById('v2-usage-status');
      if (stAfter) stAfter.textContent = 'Sheet fallback';
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Error: ' + (err && err.message ? err.message : String(err));
      if (btn) { btn.disabled = false; btn.textContent = '🔄 Retry'; }
    }
  };

  window.magbExportUsageCsv = function() {
    const c = window._magbUsageAnalyticsCache;
    if (!c) return;
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const rows = [['Name', 'Status', 'Exec Sessions', 'Member Sessions', 'Total Sessions', 'Total Sec', 'Last Seen', 'Latest Version'].map(q).join(',')];
    (c.activeUsers || []).forEach(u => {
      rows.push([u.name, 'Active', u.execSessions, u.memberSessions, u.totalSessions, u.totalDurationSec, u.lastSeenIso, u.latestVersion].map(q).join(','));
    });
    (c.inactiveMembers || []).forEach(m => {
      rows.push([m.name, 'Not Yet Used', 0, 0, 0, 0, '', ''].map(q).join(','));
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `magb_usage_analytics_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };

  window.magbV2SetReportYear = (yr) => {
    const sel = document.getElementById('finance-year-select');
    if (sel) {
      sel.value = yr;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    playSfx('toggle');
    window.magbRenderV2 = renderV2;
  renderV2();
  };

  function parseExpenseDateMs(val) {
    const s = String(val == null ? '' : val).trim();
    if (!s) return 0;
    const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) return Date.UTC(+iso[1], +iso[2] - 1, +iso[3]);
    const us = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (us) {
      let y = +us[3];
      if (y < 100) y += 2000;
      return Date.UTC(y, +us[1] - 1, +us[2]);
    }
    const t = Date.parse(s);
    return isNaN(t) ? 0 : t;
  }

  function resolveSignedInExecMemberName() {
    const st = getLiveState();
    const role = getRoleInfo();
    const members = Array.isArray(st.members) ? st.members : [];
    if (role.email) {
      const em = role.email.toLowerCase();
      const match = members.find((m) => String(m['Email Address'] || '').toLowerCase() === em || String(m['Secondary Email'] || '').toLowerCase() === em);
      if (match && match['Full Name']) return String(match['Full Name']).trim();
    }
    try {
      if (typeof getSignedInExecName === 'function') {
        const sn = String(getSignedInExecName() || '').trim();
        if (sn) return sn;
      }
    } catch (_e) {}
    return '';
  }

  function renderRsvpPanel() {
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const escJs = (x) => String(x == null ? '' : x).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r?\n/g, ' ');
    const st = getLiveState();
    const members = Array.isArray(st.members) ? st.members : [];
    const activeNames = members
      .filter((m) => String(m['Status'] || '').toLowerCase() === 'active' || String(m['Status'] || '').toLowerCase() === 'rookie')
      .map((m) => String(m['Full Name'] || '').trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    const myExecName = resolveSignedInExecMemberName();
    let rsvpAs = '';
    try { rsvpAs = localStorage.getItem('magb_exec_rsvp_as') || ''; } catch (e) {}
    if (!rsvpAs) rsvpAs = myExecName || (activeNames[0] || '');
    const isOverride = Boolean(myExecName && rsvpAs && rsvpAs.toLowerCase() !== myExecName.toLowerCase());

    const isRoster = (nm) => {
      if (typeof isRosterMember === 'function') return isRosterMember(nm);
      const low = String(nm || '').trim().toLowerCase();
      return members.some((m) => String(m['Full Name'] || '').trim().toLowerCase() === low);
    };

    const todayIso = new Date().toISOString().slice(0, 10);
    const allEvs = (Array.isArray(st.events) ? st.events : []).filter((e) => String(e['Status'] || '').toLowerCase() !== 'cancelled');
    const parseIso = (s) => {
      const str = String(s || '').trim();
      if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
      const t = Date.parse(str);
      return isNaN(t) ? '9999-12-31' : new Date(t).toISOString().slice(0, 10);
    };
    const sortedEvs = allEvs.slice().sort((a, b) => parseIso(a['Start Date']).localeCompare(parseIso(b['Start Date'])));
    const upcoming = sortedEvs.filter((e) => {
      const endIso = parseIso(e['End Date'] || e['Start Date']);
      return endIso >= todayIso && String(e['Status'] || '').toLowerCase() !== 'completed';
    });
    const past = sortedEvs.filter((e) => !upcoming.includes(e)).reverse();

    const buildCard = (evt, cardIdx) => {
      const title = String(evt['Event Name'] || 'Untitled Event').trim();
      const isInterestCheck = /tentative/i.test(String(evt['Status'] || '').trim()) && (evt['Gauge Interest'] === true || /^(yes|true|1)$/i.test(String(evt['Gauge Interest'] || '').trim()));
      const dt = typeof formatDate === 'function' ? formatDate(evt['Start Date']) : String(evt['Start Date'] || 'Date TBD');
      const _evVenue = String(evt['Venue'] || '').trim();
      const _evCS = [String(evt['City'] || '').trim(), String(evt['State'] || '').trim()].filter(Boolean).join(', ');
      const _evRawLoc = String(evt['Location'] || '').trim();
      const _locSec = _evCS || _evRawLoc;
      const loc = [_evVenue, (_locSec && _locSec.toLowerCase() !== _evVenue.toLowerCase()) ? _locSec : ''].filter(Boolean).join(' • ') || 'Location TBD';
      const needed = parseInt(String(evt['Crew Needed'] || '').trim(), 10) || 0;
      const rawEntries = (st.rsvps && st.rsvps[title]) ? st.rsvps[title] : [];
      const entries = Array.isArray(rawEntries) ? rawEntries : (rawEntries && typeof rawEntries === 'object' ? Object.keys(rawEntries).map((nm) => ({ name: nm, status: String(rawEntries[nm] || '') })) : []);
      const yesList = entries.filter((r) => r.status === 'Yes');
      const maybeList = entries.filter((r) => r.status === 'Tentative');
      const noList = entries.filter((r) => r.status === 'No');
      const myEntry = rsvpAs ? entries.find((r) => personNamesMatch(r.name, rsvpAs)) : null;
      const myStatus = myEntry ? myEntry.status : '';
      const guestYes = yesList.filter((r) => !isRoster(r.name));

      // Bold Red / Green card styling ONLY when Crew Needed is set (> 0); Guests count toward totals
      let cardStyle = 'border:1px solid var(--border-soft);background:rgba(10,16,32,0.92);';
      let staffBadge = '';
      if (needed > 0) {
        const isFull = yesList.length >= needed;
        if (isFull) {
          cardStyle = 'border:2px solid #22c55e;background:linear-gradient(180deg, rgba(20,83,45,0.48), rgba(7,24,16,0.94));box-shadow:0 0 14px rgba(34,197,94,0.22);';
          staffBadge = `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:900;background:rgba(34,197,94,0.22);color:#86efac;border:1px solid #4ade80;">✓ FULLY STAFFED (${yesList.length} / ${needed})</span>`;
        } else {
          const shortBy = needed - yesList.length;
          cardStyle = 'border:2px solid #ef4444;background:linear-gradient(180deg, rgba(127,29,29,0.52), rgba(28,10,16,0.94));box-shadow:0 0 14px rgba(239,68,68,0.25);';
          staffBadge = `<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:900;background:rgba(239,68,68,0.25);color:#fca5a5;border:1px solid #f87171;">⚠ NEEDS ${shortBy} MORE (${yesList.length} / ${needed})</span>`;
        }
      }

      const btnStyle = (active, bg, fg, bd) => active
        ? `background:${bg};color:${fg};border:1px solid ${bd};font-weight:900;`
        : `background:rgba(15,23,42,0.85);color:#cbd5e1;border:1px solid rgba(148,163,184,0.28);font-weight:700;`;

      const rosterSummary = needed > 0
        ? `👥 Who's Going (${yesList.length} / ${needed}${maybeList.length ? ' • ' + maybeList.length + ' Maybe' : ''})`
        : `👥 Who's Going (${yesList.length}${maybeList.length ? ' • ' + maybeList.length + ' Maybe' : ''})`;

      const fmtPerson = (r) => {
        const g = !isRoster(r.name);
        if (!g) return esc(r.name);
        return `${esc(r.name)} <span style="font-size:10px;padding:1px 4px;border-radius:4px;background:rgba(251,191,36,0.18);color:#fde68a;border:1px solid rgba(251,191,36,0.4);">GUEST</span>`;
      };

      const guestChipsHtml = guestYes.length ? `
        <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
          <span style="font-size:10.5px;font-weight:800;color:#fcd34d;">Guests:</span>
          ${guestYes.map((g) => `
            <span style="display:inline-flex;align-items:center;gap:5px;padding:2px 7px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(251,191,36,0.15);color:#fde68a;border:1px solid rgba(251,191,36,0.45);">
              ${esc(g.name)}
              <button type="button" title="Remove guest RSVP" onclick="window.magbV2RemoveGuestRsvp('${escJs(title)}','${escJs(g.name)}')" style="background:none;border:none;color:#fca5a5;font-weight:900;cursor:pointer;padding:0 2px;line-height:1;">✕</button>
            </span>`).join('')}
        </div>` : '';

      const guestInputId = `v2-exec-guest-${cardIdx}`;

      return `
        <div style="${cardStyle}border-radius:12px;padding:13px;display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${(isInterestCheck || staffBadge) ? `<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">
              ${isInterestCheck ? `<span style="display:inline-flex;align-items:center;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:900;background:rgba(245,158,11,0.2);color:#fde68a;border:1px solid rgba(251,191,36,0.55);letter-spacing:.03em;">INTEREST CHECK</span>` : ''}
              ${staffBadge}
            </div>` : ''}
            <div style="width:100%;">
              <div style="font-size:15px;font-weight:900;color:#fff;line-height:1.25;">${esc(title)}</div>
              <div style="font-size:11.5px;color:#cbd5e1;margin-top:3px;">${esc(dt)} • ${esc(loc)}</div>
            </div>
          </div>

          ${isInterestCheck ? `
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
            <button type="button" onclick="window.magbV2QuickRsvp('${escJs(title)}','Yes')" style="padding:9px 6px;border-radius:8px;font-size:11.5px;cursor:pointer;${btnStyle(myStatus === 'Yes', '#22c55e', '#052e16', '#4ade80')}">✓ Interested / Yes</button>
            <button type="button" onclick="window.magbV2QuickRsvp('${escJs(title)}','No')" style="padding:9px 6px;border-radius:8px;font-size:11.5px;cursor:pointer;${btnStyle(myStatus === 'No', '#ef4444', '#fff', '#f87171')}">✕ Can't Make It / No</button>
          </div>` : `
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            <button type="button" onclick="window.magbV2QuickRsvp('${escJs(title)}','Yes')" style="padding:8px 6px;border-radius:8px;font-size:12px;cursor:pointer;${btnStyle(myStatus === 'Yes', '#22c55e', '#052e16', '#4ade80')}">✓ Going</button>
            <button type="button" onclick="window.magbV2QuickRsvp('${escJs(title)}','Tentative')" style="padding:8px 6px;border-radius:8px;font-size:12px;cursor:pointer;${btnStyle(myStatus === 'Tentative', '#f59e0b', '#451a03', '#fbbf24')}">? Maybe</button>
            <button type="button" onclick="window.magbV2QuickRsvp('${escJs(title)}','No')" style="padding:8px 6px;border-radius:8px;font-size:12px;cursor:pointer;${btnStyle(myStatus === 'No', '#ef4444', '#fff', '#f87171')}">✕ Out</button>
          </div>`}

          <div style="display:flex;gap:6px;align-items:center;">
            <input id="${guestInputId}" type="text" placeholder="Add family / guest name..." style="flex:1;min-width:0;padding:6px 9px;border-radius:7px;font-size:11.5px;background:rgba(2,6,23,0.72);color:#fff;border:1px solid rgba(148,163,184,0.3);" onkeydown="if(event.key==='Enter'){event.preventDefault();window.magbV2AddGuestRsvp('${escJs(title)}','${guestInputId}');}" />
            <button type="button" onclick="window.magbV2AddGuestRsvp('${escJs(title)}','${guestInputId}')" style="padding:6px 10px;border-radius:7px;font-size:11px;font-weight:800;cursor:pointer;background:rgba(251,191,36,0.18);color:#fde68a;border:1px solid rgba(251,191,36,0.45);white-space:nowrap;">+ Guest</button>
          </div>
          ${guestChipsHtml}

          <details style="background:rgba(2,6,23,0.45);border:1px solid rgba(148,163,184,0.2);border-radius:8px;padding:7px 10px;">
            <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:800;color:#e2e8f0;">
              <span>${rosterSummary}</span>
              <span style="font-size:10.5px;color:#94a3b8;">Tap ▾</span>
            </summary>
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.15);display:flex;flex-direction:column;gap:6px;font-size:11.5px;">
              <div><strong style="color:#86efac;">Going (${yesList.length}):</strong> <span style="color:#e2e8f0;">${yesList.length ? yesList.map(fmtPerson).join(', ') : '<em style="color:#64748b;">None yet</em>'}</span></div>
              ${maybeList.length ? `<div><strong style="color:#fcd34d;">Maybe (${maybeList.length}):</strong> <span style="color:#e2e8f0;">${maybeList.map(fmtPerson).join(', ')}</span></div>` : ''}
              ${noList.length ? `<div><strong style="color:#fca5a5;">Out (${noList.length}):</strong> <span style="color:#94a3b8;">${noList.map(fmtPerson).join(', ')}</span></div>` : ''}
            </div>
          </details>
        </div>`;
    };

    const nameOpts = activeNames.map((n) => `<option value="${esc(n)}" ${n.toLowerCase() === rsvpAs.toLowerCase() ? 'selected' : ''}>${esc(n)}</option>`).join('');
    return `
      <div class="v2-custom-panel" style="display:flex;flex-direction:column;gap:10px;">
        <div class="v2-card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;">
          <div>
            <div style="font-size:13px;font-weight:900;color:#fff;">Quick Event RSVP</div>
            <div style="font-size:11px;color:#94a3b8;">Red = needs crew • Green = fully staffed (guests count)</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;color:${isOverride ? '#fde68a' : '#cbd5e1'};">
              <span>🛡 ${isOverride ? 'Exec Override:' : 'RSVP as:'}</span>
              <select id="v2-rsvp-as-select" class="hq-btn" style="padding:5px 8px;${isOverride ? 'border-color:#f59e0b;color:#fde68a;' : ''}" onchange="window.magbV2SetRsvpAs(this.value)">
                ${nameOpts || `<option value="${esc(rsvpAs)}">${esc(rsvpAs || 'Select Name')}</option>`}
              </select>
            </label>
            ${isOverride ? `<button type="button" class="hq-btn" style="padding:4px 8px;font-size:10.5px;" onclick="window.magbV2SetRsvpAs('${escJs(myExecName)}')">Reset to Me</button>` : ''}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px;">
          ${upcoming.length ? upcoming.map((e, i) => buildCard(e, i)).join('') : '<div class="v2-card" style="font-size:12px;color:#94a3b8;">No upcoming events scheduled.</div>'}
        </div>

        ${past.length ? `
        <details class="v2-card" style="padding:10px 12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:800;color:#94a3b8;">
            <span>📁 Past / Completed Events (${past.length})</span>
            <span style="font-size:11px;">Tap to expand ▾</span>
          </summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:10px;margin-top:10px;">
            ${past.map((e, i) => buildCard(e, upcoming.length + i)).join('')}
          </div>
        </details>` : ''}
      </div>`;
  }

  window.magbV2SetRsvpAs = (val) => {
    try { localStorage.setItem('magb_exec_rsvp_as', String(val || '').trim()); } catch (e) {}
    renderV2();
  };

  window.magbV2QuickRsvp = (eventTitle, status) => {
    const sel = document.getElementById('v2-rsvp-as-select');
    let who = sel ? String(sel.value || '').trim() : '';
    if (!who) {
      try { who = localStorage.getItem('magb_exec_rsvp_as') || resolveSignedInExecMemberName() || ''; } catch (e) {}
    }
    if (!who) {
      if (typeof showToast === 'function') showToast('Pick your name in "RSVP as" first.', true);
      return;
    }
    if (typeof upsertRsvp === 'function') {
      upsertRsvp(eventTitle, who, status);
    }
    playSfx('toggle');
    renderV2();
  };

  window.magbV2AddGuestRsvp = (eventTitle, inputId) => {
    const inp = document.getElementById(inputId);
    const guestName = inp ? String(inp.value || '').trim() : '';
    if (!guestName) {
      if (typeof showToast === 'function') showToast('Enter a family or guest name first.', true);
      return;
    }
    if (typeof isRosterMember === 'function' && isRosterMember(guestName)) {
      if (typeof showToast === 'function') showToast(`${guestName} is on the roster — use Exec Override above to update their RSVP.`, true);
      return;
    }
    const host = resolveSignedInExecMemberName() || 'Exec';
    if (typeof upsertRsvp === 'function') {
      upsertRsvp(eventTitle, guestName, 'Yes', `Guest of ${host}`);
    }
    if (inp) inp.value = '';
    playSfx('toggle');
    renderV2();
  };

  window.magbV2RemoveGuestRsvp = (eventTitle, guestName) => {
    if (typeof upsertRsvp === 'function') {
      upsertRsvp(eventTitle, guestName, 'No', 'Guest Removed');
    }
    playSfx('toggle');
    renderV2();
  };

  function renderStatusBadgeHtml(statusRaw) {
    const s = String(statusRaw || 'Pending').trim();
    const low = s.toLowerCase();
    let cls = 'background:rgba(132,204,22,0.12);color:#a3e635;border:1px solid rgba(132,204,22,0.28);';
    if (low.includes('needs reimb') || (low.includes('pending') && low.includes('reimb'))) {
      cls = 'background:rgba(244,63,94,0.24);color:#fecdd3;border:1px solid rgba(251,113,133,0.75);box-shadow:0 0 8px rgba(244,63,94,0.25);';
    } else if (low.includes('reimb') || low.includes('process') || low.includes('paid')) {
      cls = 'background:rgba(56,189,248,0.18);color:#7dd3fc;border:1px solid rgba(56,189,248,0.4);';
    } else if (low.includes('approv') || low.includes('accept')) {
      cls = 'background:rgba(132,204,22,0.12);color:#a3e635;border:1px solid rgba(132,204,22,0.28);';
    } else if (low.includes('reject') || low.includes('deni')) {
      cls = 'background:rgba(239,68,68,0.18);color:#fca5a5;border:1px solid rgba(239,68,68,0.4);';
    } else if (low.includes('pending')) {
      cls = 'background:rgba(245,158,11,0.18);color:#fde047;border:1px solid rgba(245,158,11,0.4);';
    }
    return `<span style="font-size:10px;font-weight:800;padding:2px 7px;border-radius:4px;text-transform:uppercase;${cls}">${String(s).replace(/</g, '&lt;')}</span>`;
  }

  function filterMySubmissionsList(rows, email, displayName) {
    const em = String(email || '').trim().toLowerCase();
    const nm = String(displayName || '').trim().toLowerCase();
    if (!em && !nm) return [];
    return (Array.isArray(rows) ? rows : []).filter((e) => {
      const subEmail = String(e['Submitter Email'] || e['Email'] || '').trim().toLowerCase();
      const subBy = String(e['Submitted By'] || '').trim().toLowerCase();
      const descLow = String(e['Purpose / Event Description'] || '').toLowerCase();
      if (em && (subEmail === em || subBy === em || descLow.includes('(' + em + ')'))) return true;
      if (!subEmail && nm && (subBy === nm || descLow.includes('submitted by ' + nm))) return true;
      return false;
    });
  }

  function renderMySubmissionsCard(role) {
    const st = getLiveState();
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const sourceRows = Array.isArray(v2.myExpenses) ? v2.myExpenses
      : (Array.isArray(st.myExpenses) ? st.myExpenses : (role.isTreasurer && Array.isArray(st.expenses) ? st.expenses : []));
    const mine = filterMySubmissionsList(sourceRows, role.email, role.name || '');
    const fmtAmt = (val) => '$' + (parseFloat(String(val == null ? '0' : val).replace(/[^0-9.-]/g, '')) || 0).toFixed(2);
    const rowsHtml = mine.length
      ? `<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
          ${mine.map((e) => `
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:10px 12px;background:#090d16;border:1px solid var(--border-soft);flex-wrap:wrap;">
              <div style="min-width:0;flex:1;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:13px;color:#fff;">${esc(e['Vendor / Payee'] || 'Expense')}</strong>
                  <span style="font-size:12px;font-weight:800;color:var(--accent);">${esc(fmtAmt(e['Amount']))}</span>
                  ${renderStatusBadgeHtml((e['Needs Reimbursement'] === true && !/reimbursed/i.test(String(e['Status'] || ''))) ? 'Needs Reimbursement' : (e['Status'] || 'Approved'))}
                </div>
                <div style="font-size:11.5px;color:#94a3b8;margin-top:2px;">
                  ${esc(String(e['Expense Date'] || '').split('T')[0] || 'No date')}${e['Purpose / Event Description'] ? ' — ' + esc(e['Purpose / Event Description']) : ''}
                </div>
              </div>
            </div>`).join('')}
        </div>`
      : `<p style="font-size:12px;color:#94a3b8;margin:10px 0 0;">No receipts submitted by your account yet.</p>`;
    return `
      <div class="v2-card" id="my-submissions-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <h3 style="margin:0;color:var(--accent);">📄 My Submissions (${mine.length})</h3>
          <span style="font-size:10.5px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.05em;">Read-only</span>
        </div>
        ${rowsHtml}
      </div>`;
  }

  function renderExpensesPanel(treasurerMode) {
    const role = getRoleInfo();
    const isTreasuryExpensesTab = Boolean(treasurerMode && role.isTreasurer);
    if (!isTreasuryExpensesTab) {
      return `
        <div class="v2-custom-panel">
          <div class="v2-card">
            <h3 style="margin-bottom:6px;">🧾 Submit a Receipt</h3>
            <p style="font-size:12px;color:#94a3b8;margin:0 0 14px;">Log a MAGB expense manually or scan a receipt photo/PDF with AI. All Execs can submit receipts here — full expense management is inside Treasury.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
              <button type="button" class="hq-btn" style="padding:12px 14px;font-size:12.5px;font-weight:800;background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbV2AiScanReceipt()">✨ AI Scan Receipt</button>
              <button type="button" class="hq-btn" style="padding:12px 14px;font-size:12.5px;font-weight:800;" onclick="window.magbV2AddManualReceipt()">+ Manual Add Receipt</button>
            </div>
          </div>
          ${renderMySubmissionsCard(role)}
        </div>`;
    }
    const st = getLiveState();
    const esc = (x) => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const raw = Array.isArray(st.expenses) ? st.expenses : [];
    const parseAmt = (val) => {
      const n = parseFloat(String(val == null ? '0' : val).replace(/[^0-9.-]/g, ''));
      return isNaN(n) ? 0 : n;
    };
    const getYear = (e) => {
      const ms = parseExpenseDateMs(e['Expense Date']);
      if (!ms) return '';
      return String(new Date(ms).getUTCFullYear());
    };
    const yearsSet = new Set();
    raw.forEach((e) => {
      const y = getYear(e);
      if (y) yearsSet.add(y);
    });
    const availableYears = Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
    const sortMode = v2.expensesSort || 'date_desc';
    const yearFilter = v2.expensesYear && (v2.expensesYear === 'all' || yearsSet.has(v2.expensesYear)) ? v2.expensesYear : 'all';
    const catSet = new Set();
    raw.forEach((e) => {
      const c = String(e['Category'] || '').trim();
      if (c) catSet.add(c);
    });
    const availableCats = Array.from(catSet).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    const catFilterRaw = v2.expensesCategory || 'all';
    const catFilter = (catFilterRaw === 'all' || catFilterRaw === '__NEEDS_REIMB__' || catSet.has(catFilterRaw)) ? catFilterRaw : 'all';
    const isExpNeedsReimb = (e) => {
      const stLow = String(e['Status'] || '').trim().toLowerCase();
      const flag = e['Needs Reimbursement'] === true || /^(true|yes|1)$/i.test(String(e['Needs Reimbursement'] || '').trim());
      return stLow === 'needs reimbursement' || (flag && stLow !== 'reimbursed' && stLow !== 'rejected');
    };
    const filtered = raw
      .map((e, origIdx) => ({ e, origIdx, dateMs: parseExpenseDateMs(e['Expense Date']), amt: parseAmt(e['Amount']), yr: getYear(e), cat: String(e['Category'] || '').trim(), needsReimb: isExpNeedsReimb(e) }))
      .filter((item) => yearFilter === 'all' || item.yr === yearFilter)
      .filter((item) => {
        if (catFilter === 'all') return true;
        if (catFilter === '__NEEDS_REIMB__') return item.needsReimb;
        return item.cat === catFilter;
      });
    const sorted = filtered.sort((a, b) => {
      if (sortMode === 'date_asc') {
        if (a.dateMs !== b.dateMs) return (a.dateMs || Infinity) - (b.dateMs || Infinity);
      } else if (sortMode === 'amount_desc') {
        if (b.amt !== a.amt) return b.amt - a.amt;
      } else if (sortMode === 'amount_asc') {
        if (a.amt !== b.amt) return a.amt - b.amt;
      } else if (sortMode === 'category_asc') {
        const cmp = a.cat.localeCompare(b.cat, undefined, { sensitivity: 'base' });
        if (cmp !== 0) return cmp;
      } else {
        if (b.dateMs !== a.dateMs) return b.dateMs - a.dateMs;
      }
      const ra = Number(a.e._row) || a.origIdx;
      const rb = Number(b.e._row) || b.origIdx;
      return rb - ra;
    });
    const fmtAmt = (val) => '$' + parseAmt(val).toFixed(2);
    const isOpen = v2.expensesListOpen !== false;
    const pgSizeRaw = v2.expensesPageSize || 25;
    const pgSize = pgSizeRaw === 'ALL' ? Math.max(1, sorted.length) : Number(pgSizeRaw);
    const totalPages = Math.max(1, Math.ceil(sorted.length / pgSize));
    const curPage = Math.min(Math.max(1, v2.expensesPage || 1), totalPages);
    const pgStart = (curPage - 1) * pgSize;
    const pgEnd = Math.min(sorted.length, pgStart + pgSize);
    const pagedRows = pgSizeRaw === 'ALL' ? sorted : sorted.slice(pgStart, pgEnd);
    const controlsHtml = isOpen
      ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#94a3b8;flex:1;min-width:170px;">
            <span>Sort:</span>
            <select aria-label="Sort expenses" onchange="window.magbV2SetExpensesSort(this.value)" style="flex:1;background:#090d16;color:#e2e8f0;border:1px solid var(--border-soft);padding:6px 8px;font-size:12px;font-weight:600;border-radius:3px;">
              <option value="date_desc"${sortMode === 'date_desc' ? ' selected' : ''}>Newest</option>
              <option value="date_asc"${sortMode === 'date_asc' ? ' selected' : ''}>Oldest</option>
              <option value="amount_desc"${sortMode === 'amount_desc' ? ' selected' : ''}>Amount: High → Low</option>
              <option value="amount_asc"${sortMode === 'amount_asc' ? ' selected' : ''}>Amount: Low → High</option>
              <option value="category_asc"${sortMode === 'category_asc' ? ' selected' : ''}>Category (A → Z)</option>
            </select>
          </label>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#94a3b8;flex:1;min-width:170px;">
            <span>Category:</span>
            <select aria-label="Filter expenses by category" onchange="window.magbV2SetExpensesCategory(this.value)" style="flex:1;background:#090d16;color:#e2e8f0;border:1px solid var(--border-soft);padding:6px 8px;font-size:12px;font-weight:600;border-radius:3px;">
              <option value="all"${catFilter === 'all' ? ' selected' : ''}>All Categories</option>
              <option value="__NEEDS_REIMB__"${catFilter === '__NEEDS_REIMB__' ? ' selected' : ''}>Needs Reimbursement</option>
              ${availableCats.map((c) => `<option value="${esc(c)}"${catFilter === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </label>
          <select aria-label="Filter expenses by year" onchange="window.magbV2SetExpensesYear(this.value)" style="min-width:105px;background:#090d16;color:#e2e8f0;border:1px solid var(--border-soft);padding:6px 8px;font-size:12px;font-weight:600;border-radius:3px;">
            <option value="all"${yearFilter === 'all' ? ' selected' : ''}>All Years</option>
            ${availableYears.map((y) => `<option value="${esc(y)}"${yearFilter === y ? ' selected' : ''}>${esc(y)}</option>`).join('')}
          </select>
        </div>` + (sorted.length ? `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;padding:6px 10px;background:rgba(15,23,42,0.75);border:1px solid var(--border-soft);font-size:11px;color:#94a3b8;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
            <span>Showing <strong style="color:#fff;">${pgStart + 1}–${pgEnd}</strong> of <strong style="color:#fff;">${sorted.length}</strong> • Show:</span>
            ${[10, 25, 50, 'ALL'].map((sz) => `<button type="button" data-exp-pg-size="${sz}" onclick="window.magbV2SetExpensesPageSize('${sz}')" style="padding:2px 7px;border:1px solid ${String(pgSizeRaw) === String(sz) ? 'var(--accent)' : 'var(--border-soft)'};background:${String(pgSizeRaw) === String(sz) ? 'var(--accent)' : '#090d16'};color:${String(pgSizeRaw) === String(sz) ? '#05060a' : '#cbd5e1'};font-weight:${String(pgSizeRaw) === String(sz) ? '800' : '600'};cursor:pointer;">${sz === 'ALL' ? 'All' : sz}</button>`).join('')}
          </div>
          ${pgSizeRaw !== 'ALL' && totalPages > 1 ? `
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" onclick="window.magbV2SetExpensesPage(${curPage - 1})" ${curPage <= 1 ? 'disabled' : ''} style="padding:2px 7px;border:1px solid var(--border-soft);background:#090d16;color:#e2e8f0;opacity:${curPage <= 1 ? '0.4' : '1'};cursor:pointer;">← Prev</button>
            <span style="color:#e2e8f0;font-weight:700;">Page ${curPage} / ${totalPages}</span>
            <button type="button" onclick="window.magbV2SetExpensesPage(${curPage + 1})" ${curPage >= totalPages ? 'disabled' : ''} style="padding:2px 7px;border:1px solid var(--border-soft);background:#090d16;color:#e2e8f0;opacity:${curPage >= totalPages ? '0.4' : '1'};cursor:pointer;">Next →</button>
          </div>` : ''}
        </div>` : '')
      : '';
    const countLabel = (yearFilter === 'all' && catFilter === 'all') ? `${raw.length}` : `${sorted.length} of ${raw.length}`;
    const listHtml = isOpen
      ? `${controlsHtml}` + (pagedRows.length
          ? `<div class="tr-card-grid" style="margin-top:10px;">
              ${pagedRows.map(({ e, origIdx, needsReimb }) => {
                const vendor = e['Vendor / Payee'] || 'Expense';
                const cat = e['Category'] || '';
                const dt = String(e['Expense Date'] || '').split('T')[0];
                const desc = e['Purpose / Event Description'] || '';
                const photoUrl = String(e['Photo'] || '').trim();
                const hasReceiptLink = /^https?:\/\//i.test(photoUrl);
                const hasDataReceipt = /^data:/i.test(photoUrl);
                const effStatus = needsReimb ? 'Needs Reimbursement' : (e['Status'] || 'Approved');
                return `
                  <div style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:11px 12px;background:#090d16;border:1px solid ${needsReimb ? 'rgba(251,113,133,0.55)' : 'var(--border-soft)'};height:100%;">
                    <div style="min-width:0;">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                        <strong style="font-size:13px;color:#fff;">${esc(vendor)}</strong>
                        ${renderStatusBadgeHtml(effStatus)}
                      </div>
                      <div style="display:flex;align-items:center;gap:8px;margin-top:3px;flex-wrap:wrap;">
                        <span style="font-size:13px;font-weight:800;color:var(--accent);">${esc(fmtAmt(e['Amount']))}</span>
                        <span style="font-size:11px;color:#94a3b8;">${esc(dt || 'No date')}${cat ? ' • ' + esc(cat) : ''}</span>
                      </div>
                      ${desc ? `<div style="font-size:11.5px;color:#94a3b8;margin-top:4px;line-height:1.35;">${esc(desc)}</div>` : ''}
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid rgba(255,255,255,0.06);">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        ${hasReceiptLink
                          ? `<a href="${esc(photoUrl)}" target="_blank" rel="noopener noreferrer" class="hq-btn" style="font-size:11px;padding:4px 8px;text-decoration:none;">🧾 Receipt</a>`
                          : (hasDataReceipt ? `<span style="font-size:10.5px;color:#86efac;padding:3px 7px;border:1px solid rgba(134,239,172,0.35);">🧾 Attached</span>` : '')}
                        ${needsReimb ? `<button type="button" class="hq-btn" style="font-size:11px;padding:4px 9px;background:rgba(56,189,248,0.2);color:#bae6fd;border-color:rgba(56,189,248,0.6);font-weight:800;" onclick="window.magbV2SetExpenseStatus(${origIdx}, 'Reimbursed')">Mark Reimbursed</button>` : ''}
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;">
                        <button type="button" class="hq-btn" style="font-size:11px;padding:4px 8px;" onclick="if(typeof openRecordModal==='function')openRecordModal('expenses',${origIdx})">Edit</button>
                        <button type="button" class="hq-btn" style="font-size:11px;padding:4px 8px;color:#fca5a5;" onclick="if(typeof requestDelete==='function')requestDelete('expenses',${origIdx},${esc(JSON.stringify(String(vendor)))})">Delete</button>
                      </div>
                    </div>
                  </div>`;
              }).join('')}
            </div>`
          : `<p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">No matching expenses for this filter.</p>`)
      : '';

    return `
      <div class="v2-custom-panel">
        <div class="v2-card">
          <h3 style="margin-bottom:6px;">🧾 Submit a Receipt</h3>
          <p style="font-size:12px;color:#94a3b8;margin:0 0 14px;">Log a MAGB expense manually or scan a receipt photo/PDF with AI. All Execs can submit receipts here.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
            <button type="button" class="hq-btn" style="padding:12px 14px;font-size:12.5px;font-weight:800;background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbV2AiScanReceipt()">✨ AI Scan Receipt</button>
            <button type="button" class="hq-btn" style="padding:12px 14px;font-size:12.5px;font-weight:800;" onclick="window.magbV2AddManualReceipt()">+ Manual Add Receipt</button>
          </div>
        </div>
        <div class="v2-card">
          <button type="button" onclick="window.magbV2ToggleExpensesList()" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;background:transparent;border:0;padding:0;color:inherit;cursor:pointer;text-align:left;">
            <span style="font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">📋 Recent Expenses (${countLabel})</span>
            <span class="hq-btn" style="font-size:11px;padding:4px 10px;pointer-events:none;">${isOpen ? 'Hide ▴' : 'Show ▾'}</span>
          </button>
          ${listHtml}
        </div>
      </div>`;
  }

  window.magbV2AddManualReceipt = () => {
    playSfx('nav');
    if (typeof openRecordModal === 'function') openRecordModal('expenses', -1);
  };
  window.magbV2AiScanReceipt = () => {
    playSfx('nav');
    if (typeof openRecordModal === 'function') {
      openRecordModal('expenses', -1);
      const fileInp = document.querySelector('#record-fields [data-photo-file]');
      if (fileInp) fileInp.click();
    }
  };
  window.magbV2ToggleExpensesList = () => {
    v2.expensesListOpen = !v2.expensesListOpen;
    playSfx('toggle');
    renderV2();
  };
  window.magbV2SetExpensesSort = (val) => {
    v2.expensesSort = val || 'date_desc';
    v2.expensesPage = 1;
    playSfx('toggle');
    renderV2();
  };
  window.magbV2SetExpensesCategory = (val) => {
    v2.expensesCategory = val || 'all';
    v2.expensesPage = 1;
    playSfx('toggle');
    renderV2();
  };
  window.magbV2SetExpensesPageSize = (val) => {
    v2.expensesPageSize = val === 'ALL' ? 'ALL' : (Number(val) || 25);
    v2.expensesPage = 1;
    playSfx('toggle');
    renderV2();
  };
  window.magbV2SetExpensesPage = (pg) => {
    v2.expensesPage = Math.max(1, Number(pg) || 1);
    playSfx('toggle');
    renderV2();
  };
  window.magbV2SetExpenseStatus = (origIdx, nextStatus) => {
    const st = getLiveState();
    const rec = st.expenses && st.expenses[origIdx];
    if (!rec) return;
    rec['Status'] = nextStatus;
    if (nextStatus === 'Reimbursed' || nextStatus === 'Approved') rec['Needs Reimbursement'] = false;
    if (typeof saveState === 'function') saveState();
    if (typeof postSheetAction === 'function') {
      postSheetAction({ action: 'upsertRow', sheetName: 'Expenses', rowIndex: rec._row || null, rowObj: rec });
    }
    if (typeof showToast === 'function') showToast(`Marked as ${nextStatus}!`);
    renderV2();
  };
  window.magbAddMySubmissionLocal = (rec) => {
    if (!rec) return;
    if (!Array.isArray(v2.myExpenses)) v2.myExpenses = [];
    v2.myExpenses.unshift(Object.assign({}, rec));
    renderV2();
  };
  window.magbV2LoadMyExpenses = async () => {
    if (typeof postSheetAction !== 'function') return;
    try {
      const res = await postSheetAction({ action: 'getMyExpenses' });
      if (res && res.ok && Array.isArray(res.myExpenses)) {
        v2.myExpenses = res.myExpenses;
        if (v2.activeTile === 'expenses') renderV2();
      }
    } catch (_e) {}
  };
  window.magbV2SetExpensesYear = (val) => {
    v2.expensesYear = val || 'all';
    playSfx('toggle');
    renderV2();
  };

  function renderSettingsPanel() {
    const role = getRoleInfo();
    const pushEnabled = (() => { try { return typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('magb_v2_push') !== '0'; } catch (_e) { return false; } })();
    const curSkinObj = SKINS.find(s => s.id === v2.skin) || SKINS[0];
    const tiles = orderedTiles();
    const memberToggleKeys = [
      ['events','Events'], ['rsvp','RSVP'], ['photos','Photos'], ['dispatch','Dispatch'],
      ['janine','Ask Janine'], ['polls','Polls'], ['roster','Roster'],
      ['workshop','Event Setup'], ['receipts','Receipts'], ['docs','Docs']
    ];
    return `
      <div class="v2-custom-panel">
        <details class="v2-card" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>🎨 5 Playable Skins</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">${curSkinObj.name} ▾</span>
          </summary>
          <div class="skin-grid" style="margin-top:12px;">
            ${SKINS.map(s => `
              <button type="button" class="skin-card ${v2.skin === s.id ? 'active' : ''}" onclick="window.magbV2SetSkin('${s.id}')">
                <strong style="font-size:12px;">${s.name}</strong><br/>
                <span style="font-size:10.5px;color:#94a3b8;">${s.badge}</span>
              </button>`).join('')}
          </div>
        </details>

        <details class="v2-card" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>🔔 Display, Alerts &amp; Push Notifications</span>
            <span style="font-size:11px;color:${pushEnabled ? '#4ade80' : '#94a3b8'};font-weight:700;text-transform:none;">Push: ${pushEnabled ? 'ON' : 'OFF'} ▾</span>
          </summary>
          <div style="margin-top:10px;">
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
              <span><strong>Lock-Screen Push Alerts (FCM)</strong> <span style="font-size:10px;font-weight:800;padding:1px 6px;border:1px solid ${pushEnabled ? '#22c55e' : '#475569'};color:${pushEnabled ? '#4ade80' : '#94a3b8'};margin-left:4px;">${pushEnabled ? 'ON' : 'OFF'}</span> <small style="color:#94a3b8;">(Tasks, Intakes &amp; Recruits)</small></span>
              <button type="button" class="hq-btn" ${v2.pushBusy ? 'disabled' : ''} style="${pushEnabled ? 'border-color:#ef4444;color:#fca5a5;' : ''}" onclick="window.magbV2TogglePush()">${v2.pushBusy ? 'WORKING...' : (pushEnabled ? 'DISABLE PUSH' : 'ENABLE PUSH')}</button>
            </div>
          </div>
        </details>

        <details class="v2-card" style="padding:12px;">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>🧩 Switchboard Layout Personalization</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">${tiles.length} tiles ▾</span>
          </summary>
          <div style="margin-top:10px;">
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
        </details>

        ${role.isAdmin ? `
        <details class="v2-card" style="padding:12px;border-color:var(--accent);">
          <summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">
            <span>🛡️ Admin Controls (david@maghostbusters.com)</span>
            <span style="font-size:11px;color:#94a3b8;font-weight:600;text-transform:none;">Tap to expand ▾</span>
          </summary>
          <div style="margin-top:12px;">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbOpenBackendSettings && window.magbOpenBackendSettings()">⚙ Backend Admin Settings (API Keys / Sync / Triggers)</button>
              <button id="v2-btn-fb-signin" type="button" class="hq-btn" style="display:${(typeof window.magbV2IsFbSignedIn === 'function' && window.magbV2IsFbSignedIn()) ? 'none' : 'inline-flex'};background:#38bdf8;color:#05060a;border-color:#000;" onclick="window.magbV2SignInFirestore && window.magbV2SignInFirestore(this)">🔐 Sign In to Firestore</button>
              <button id="v2-btn-fb-reload" type="button" class="hq-btn" onclick="window.magbV2ReloadFirestore && window.magbV2ReloadFirestore(this)">🔄 Reload Firestore</button>
              <button id="v2-btn-fb-backup" type="button" class="hq-btn" onclick="window.magbV2RunFirestoreBackup && window.magbV2RunFirestoreBackup(this)">☁️ Backup Firestore → Sheet Now</button>
              <button id="v2-btn-fb-import" type="button" class="hq-btn" style="background:rgba(245,158,11,0.16);border-color:rgba(245,158,11,0.55);color:#fcd34d;" onclick="window.magbV2OpenSheetImportModal && window.magbV2OpenSheetImportModal()">⬆ Import Sheet → Firestore</button>
              <button type="button" class="hq-btn" onclick="window.magbV2RunAddToIntake(this)">📥 Sync Add-to-Intake Gmail Now</button>
            </div>
            <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">Use <strong>⬆ Import Sheet → Firestore</strong> after editing rows directly in <em>MAGB Dashboard - 2026</em> (safe for single-tab updates like just <em>Inventory</em> without touching other tabs).</div>
            <div id="v2-fb-sync-status" style="display:block;font-size:11.5px;margin-bottom:10px;padding:6px 10px;background:rgba(0,0,0,0.35);border:1px solid var(--border-soft);color:${window.__magbLastFbStatusColor || '#94a3b8'};">${typeof window.magbV2FbStatusText === 'function' ? window.magbV2FbStatusText() : 'Firestore: Checking status...'}</div>
            <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:8px;"><strong>Global Member Hub Tile Toggles</strong> (Treasury &amp; Admin Settings are permanently hard-locked out):</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-bottom:10px;">
              ${memberToggleKeys.map(([k, lbl]) => `
                <label style="display:flex;align-items:center;gap:6px;padding:6px 8px;background:rgba(0,0,0,0.3);border:1px solid var(--border-soft);font-size:11.5px;cursor:pointer;">
                  <input type="checkbox" ${v2.memberTileToggles[k] !== false ? 'checked' : ''} onchange="window.magbV2SetMemberToggle('${k}', this.checked)" />
                  <span>${lbl}</span>
                </label>`).join('')}
            </div>
            <button type="button" class="hq-btn" onclick="window.magbV2SaveMemberToggles(this)">💾 Save Member Hub Tile Toggles</button>
          </div>
        </details>` : ''}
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

      let dispatchFeed = [];
      try { dispatchFeed = buildExecDispatchFeed(); } catch (e) { console.warn('Exec dispatch feed err:', e); }
      const dispatchExpanded = localStorage.getItem(EXEC_DISPATCH_EXPANDED_KEY) === '1';
      const homeSig = JSON.stringify([v2.skin, !!v2.jiggleMode, !!v2.backlitOn, role.label, role.email, !!role.isTreasurer, v2.tileOrder, v2.hiddenTiles, alertHeadline, counts, dispatchExpanded, dispatchFeed.map(x => [x.key, x.badge, x.title, x.ts])]);
      if (v2._lastHomeSig === homeSig && mount.querySelector('.bank-grid')) return;
      v2._lastHomeSig = homeSig;

      const upcomingMeetingsPinned = (() => {
        const st = getLiveState();
        const evs = Array.isArray(st.events) ? st.events : [];
        const nowMs = Date.now();
        const sorted = evs.filter((e) => {
          if (String((e && e['Event Type']) || '').trim().toLowerCase() !== 'meeting') return false;
          if (/cancel/i.test(String((e && e['Status']) || ''))) return false;
          const raw = String((e && e['Start Date']) || '').trim();
          if (!raw) return false;
          const norm = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw) ? raw.replace(' ', 'T') : (/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + 'T23:59:59' : raw);
          const ms = Date.parse(norm);
          return !isNaN(ms) && ms > nowMs;
        }).sort((a, b) => {
          const sa = String(a['Start Date'] || '').replace(' ', 'T');
          const sb = String(b['Start Date'] || '').replace(' ', 'T');
          return Date.parse(sa) - Date.parse(sb);
        });
        const seenKeys = new Set();
        return sorted.filter((m) => {
          const aud = String(m['Meeting Audience'] || 'Exec Only').trim().toLowerCase() === 'all members' ? 'all' : 'exec';
          const sid = String(m['Series ID'] || '').trim();
          const k = sid ? ('ser:' + sid) : ('aud:' + aud + ':' + String(m['Event ID'] || m['Event Name'] || ''));
          if (seenKeys.has(k)) return false;
          seenKeys.add(k);
          return true;
        });
      })();
      const pinnedMeetingsHtml = upcomingMeetingsPinned.map((m) => {
        const mTitle = String(m['Event Name'] || 'Meeting').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const mDate = String(m['Start Date'] || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const mAud = String(m['Meeting Audience'] || 'Exec Only').trim() || 'Exec Only';
        const isSpecM = /^specific\s+people$/i.test(mAud);
        const isExecM = !isSpecM && mAud.toLowerCase() !== 'all members';
        const mLink = String(m['Meet Link'] || '').trim();
        const borderCol = isSpecM ? 'rgba(232,121,249,0.65)' : (isExecM ? 'rgba(167,139,250,0.65)' : 'rgba(56,189,248,0.65)');
        const bgCol = isSpecM ? 'rgba(112,26,117,0.32)' : (isExecM ? 'rgba(88,28,135,0.32)' : 'rgba(12,74,110,0.32)');
        const badgeStyle = isSpecM ? 'background:rgba(232,121,249,0.28);color:#fae8ff;' : (isExecM ? 'background:rgba(167,139,250,0.28);color:#ede9fe;' : 'background:rgba(56,189,248,0.28);color:#e0f2fe;');
        const badgeTxt = isSpecM ? 'INVITE ONLY' : (isExecM ? 'EXEC ONLY' : 'ALL MEMBERS');
        return `<div class="dispatch-pinned-meeting" style="display:flex;align-items:center;gap:6px;border-top:1px solid rgba(255,255,255,.12);padding-top:6px;">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;flex:1;min-width:0;padding:6px 8px;background:rgba(2,6,23,.55);border:1px solid ${borderCol};border-radius:6px;">
            <span style="min-width:0;flex:1;display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
              <span style="display:inline-block;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:.03em;border-radius:4px;${badgeStyle}">MEETING • ${badgeTxt}</span>
              ${/^(true|yes|1)$/i.test(String(m['Rescheduled'] || '').trim()) ? `<span style="display:inline-block;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:.03em;border-radius:4px;background:rgba(245,158,11,0.28);color:#fde68a;">RESCHEDULED</span>` : ''}
              <strong style="font-size:12px;color:#f8fafc;">📅 ${mTitle}</strong>
              <span style="font-size:10.5px;color:#94a3b8;">${mDate}</span>
            </span>
            <span style="display:flex;gap:5px;align-items:center;flex-shrink:0;">
              ${mLink ? `<a href="${mLink.replace(/"/g,'&quot;')}" target="_blank" rel="noopener noreferrer" style="padding:3px 8px;font-size:10.5px;font-weight:900;background:#a3e635;color:#05060a;border-radius:5px;text-decoration:none;">Join Meet</a>` : ''}
              <button type="button" onclick="window.magbV2OpenTile('events', 3);" style="padding:3px 8px;font-size:10.5px;font-weight:800;background:rgba(15,23,42,.85);color:#e2e8f0;border:1px solid rgba(148,163,184,.45);border-radius:5px;cursor:pointer;">RSVP</button>
              <span title="Pinned until meeting starts" style="font-size:12px;padding:0 2px;opacity:.85;">🔒</span>
            </span>
          </div>
        </div>`;
      }).join('');

      mount.innerHTML = `
        ${renderBannerHtml()}
        ${v2.jiggleMode ? `
          <div class="tool-topbar" style="justify-content:space-between;">
            <span class="role-badge">EDIT MODE — Tap ◀ ▶ to reorder, − to hide</span>
            <button type="button" class="hq-btn" style="background:var(--accent);color:#05060a;" onclick="window.magbV2StopJiggle()">✓ Done</button>
          </div>` : ''}
<div class="dispatch-banner" style="flex-direction:column;align-items:stretch;gap:8px;cursor:default;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <button type="button" onclick="window.magbV2ToggleDispatch()" style="flex:1;min-width:0;display:flex;align-items:center;gap:6px;text-align:left;background:none;border:0;color:inherit;cursor:pointer;padding:0;font-size:12.5px;">
              <span><span class="alert-led"></span><strong>FIREHOUSE DISPATCH:</strong> ${(() => {
                const mtgCnt = upcomingMeetingsPinned.length;
                const actCnt = (counts.rsvp || 0) + (counts.tasksOpen || 0) + (counts.polls || 0);
                const noticeCnt = Math.max(0, dispatchFeed.length - ((counts.tasksOpen || 0) + (counts.polls || 0)));
                const parts = [];
                if (mtgCnt > 0) parts.push(`${mtgCnt} meeting${mtgCnt === 1 ? '' : 's'}`);
                if (actCnt > 0) parts.push(`${actCnt} action item${actCnt === 1 ? '' : 's'}`);
                if (noticeCnt > 0) parts.push(`${noticeCnt} notice${noticeCnt === 1 ? '' : 's'}`);
                return parts.length ? parts.join(' • ') : 'All clear';
              })()}</span>
              <span style="font-size:11px;color:#fde047;font-weight:900;margin-left:4px;">${dispatchFeed.length ? (dispatchExpanded ? '▲ Hide' : '▼ Show') : ''}</span>
            </button>
            ${dispatchFeed.length ? `<button type="button" onclick="window.magbV2ClearAllDispatch(event)" style="padding:3px 7px;font-size:10px;font-weight:800;background:rgba(15,23,42,.7);color:#cbd5e1;border:1px solid rgba(148,163,184,.35);border-radius:4px;cursor:pointer;white-space:nowrap;">Clear All</button>` : ''}
          </div>
          ${pinnedMeetingsHtml}
          ${dispatchFeed.length && !dispatchExpanded && dispatchFeed.some(it => String(it.key || '').startsWith('alt:')) ? (() => {
            const topAnn = dispatchFeed.find(it => String(it.key || '').startsWith('alt:'));
            return `<div style="display:flex;align-items:center;gap:6px;border-top:1px solid rgba(255,255,255,.12);padding-top:6px;">
              <button type="button" onclick="${topAnn.onclick}" style="flex:1;min-width:0;display:flex;align-items:center;gap:6px;text-align:left;background:none;border:0;color:inherit;cursor:pointer;padding:0;">
                <span style="display:inline-block;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:.03em;flex-shrink:0;${topAnn.badgeStyle}">${topAnn.badge}</span>
                <span style="font-size:12px;font-weight:700;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${topAnn.title}</span>
              </button>
              <button type="button" class="hq-dismiss-btn" onclick="window.magbV2DismissDispatchItem(decodeURIComponent('${encodeURIComponent(String(topAnn.key || ''))}'), event)" style="padding:4px 9px;font-size:10.5px;font-weight:800;background:rgba(132,204,22,.16);color:#bef264;border:1px solid rgba(132,204,22,.45);border-radius:6px;cursor:pointer;white-space:nowrap;">Got it</button>
            </div>`;
          })() : ''}
          ${dispatchFeed.length && dispatchExpanded ? `
            <div style="display:flex;flex-direction:column;gap:5px;border-top:1px solid rgba(255,255,255,.12);padding-top:7px;">
              ${dispatchFeed.slice(0, 6).map(item => {
                const isAnn = String(item.key || '').startsWith('alt:');
                return `<div style="display:flex;align-items:center;gap:5px;">
                  <button type="button" onclick="${item.onclick}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex:1;min-width:0;text-align:left;padding:6px 8px;background:rgba(2,6,23,.55);border:1px solid rgba(148,163,184,.22);border-radius:6px;cursor:pointer;color:#f8fafc;">
                    <span style="min-width:0;flex:1;display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
                      <span style="display:inline-block;padding:1px 5px;font-size:9px;font-weight:800;letter-spacing:.03em;${item.badgeStyle}">${item.badge}</span>
                      <span style="font-size:12px;font-weight:800;color:#f8fafc;">${item.title}</span>
                      ${item.meta ? `<span style="font-size:10.5px;color:#94a3b8;">${item.meta}</span>` : ''}
                    </span>
                    <span style="font-size:11px;font-weight:900;color:#fde047;white-space:nowrap;">→</span>
                  </button>
                  <button type="button" title="${isAnn ? 'Dismiss announcement (still readable in Dispatch → Announcements)' : 'Clear from Dispatch'}" onclick="window.magbV2DismissDispatchItem(decodeURIComponent('${encodeURIComponent(String(item.key || ''))}'), event)" style="padding:5px ${isAnn ? '9px' : '7px'};font-size:${isAnn ? '10.5px' : '11px'};font-weight:${isAnn ? '800' : '900'};background:${isAnn ? 'rgba(132,204,22,.16)' : 'rgba(15,23,42,.7)'};color:${isAnn ? '#bef264' : '#94a3b8'};border:1px solid ${isAnn ? 'rgba(132,204,22,.45)' : 'rgba(148,163,184,.28)'};border-radius:6px;cursor:pointer;white-space:nowrap;">${isAnn ? 'Got it' : '✕'}</button>
                </div>`;
              }).join('')}
            </div>` : ''}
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
            <button type="button" onclick="window.magbV2OpenWhatsNew()" style="background:rgba(132,204,22,0.12);border:1px solid rgba(132,204,22,0.38);color:#bef264;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:800;cursor:pointer;" title="See what's new">MAGB Executive Portal ${(typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'v2.2.167')} • What's New</button>
            <span style="display:inline-flex;align-items:center;gap:8px;"><span>501(c)(3) Nonprofit</span><span style="opacity:0.4;">•</span><button type="button" class="v2-bug-link" onclick="window.magbV2OpenBugModal()" title="Report a bug to the app team"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px;"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.3 3.8 1.9 3.8 4"/></svg>Report a bug</button></span>
          </div>
        </div>
      `;
      return;
    }

    v2._lastHomeSig = '';
    const t = DEFAULT_TILES.find(x => x.id === v2.activeTile) || DEFAULT_TILES[0];
    const activeSubIdx = Math.min(Math.max(0, v2.activeSubTab || 0), Math.max(0, t.subtabs.length - 1));
    const activeSubLabel = t.subtabs.length ? t.subtabs[activeSubIdx] : '';
    const subnavHtml = t.subtabs.length ? `
      <div class="subnav" data-count="${t.subtabs.length}">
        ${t.subtabs.map((lbl, i) => {
          let subPulse = '';
          let subBadge = '';
          if (t.id === 'events' && i === 1 && (counts.intakes || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.intakes} ${counts.intakes === 1 ? 'LEAD' : 'LEADS'}</span>`;
          } else if (t.id === 'events' && i === 3 && (counts.upcomingMeetings || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.upcomingMeetings} ${counts.upcomingMeetings === 1 ? 'MTG' : 'MTGS'}</span>`;
          } else if (t.id === 'dispatch' && i === 0 && (counts.unreadAnns || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.unreadAnns} NEW</span>`;
          } else if (t.id === 'dispatch' && i === 1 && (counts.polls || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.polls} ${counts.polls === 1 ? 'POLL' : 'POLLS'}</span>`;
          } else if (t.id === 'dispatch' && i === 2 && (counts.tasksOpen || 0) > 0) {
            const urg = (counts.tasksOverdue || 0) > 0;
            subPulse = urg ? 'has-urgent-pulse' : 'has-action-pulse';
            subBadge = `<span class="subtab-badge ${urg ? 'urgent' : ''}">${urg ? counts.tasksOverdue + ' DUE' : counts.tasksOpen + ' OPEN'}</span>`;
          } else if (t.id === 'dispatch' && i === 3 && (counts.upcomingMeetings || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.upcomingMeetings} ${counts.upcomingMeetings === 1 ? 'MTG' : 'MTGS'}</span>`;
          } else if (t.id === 'roster' && i === 1 && (counts.roster || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.roster} ${counts.roster === 1 ? 'RECRUIT' : 'RECRUITS'}</span>`;
          } else if (t.id === 'treasury' && i === 3 && (counts.pendingExpenses || 0) > 0) {
            subPulse = 'has-action-pulse';
            subBadge = `<span class="subtab-badge">${counts.pendingExpenses} PENDING</span>`;
          }
          return `
          <button type="button" class="subtab ${v2.activeSubTab === i ? 'active' : ''} ${subPulse}" data-subtab-tint="${String(lbl || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}" onclick="window.magbV2SelectSubTab(${i})">
            <img src="${subnavIconSrc(t.id, i)}" alt="" />${lbl}${subBadge}
          </button>`;
        }).join('')}
      </div>
      <div class="subnav-hero-bar">
        <div class="subnav-hero-frame">
          <img src="${subnavIconSrc(t.id, activeSubIdx)}" alt="${String(activeSubLabel).replace(/"/g, '&quot;')}" />
        </div>
        <div class="subnav-hero-text">
          <span class="subnav-hero-kicker">${tileLabel(t)} • Active Section</span>
          <span class="subnav-hero-title">${activeSubLabel}</span>
        </div>
      </div>` : '';

  function renderDispatchMeetingsPanel() {
    const st = getLiveState();
    const evs = Array.isArray(st.events) ? st.events : [];
    const nowMs = Date.now();
    const upcoming = evs.filter((e) => {
      if (String((e && e['Event Type']) || '').trim().toLowerCase() !== 'meeting') return false;
      if (/cancel/i.test(String((e && e['Status']) || ''))) return false;
      const raw = String((e && e['Start Date']) || '').trim();
      if (!raw) return false;
      const norm = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw) ? raw.replace(' ', 'T') : (/^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw + 'T23:59:59' : raw);
      const ms = Date.parse(norm);
      return !isNaN(ms) && ms > nowMs;
    }).sort((a, b) => Date.parse(String(a['Start Date'] || '').replace(' ', 'T')) - Date.parse(String(b['Start Date'] || '').replace(' ', 'T')));
    const esc = (s) => String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    const rowsHtml = upcoming.length ? upcoming.map((m) => {
      const mTitle = esc(m['Event Name'] || 'Meeting');
      const mDate = esc(m['Start Date'] || '');
      const mAud = String(m['Meeting Audience'] || 'Exec Only').trim() || 'Exec Only';
      const isSpec = /^specific\s+people$/i.test(mAud);
      const isExec = !isSpec && mAud.toLowerCase() !== 'all members';
      const badgeStyle = isSpec
        ? 'background:rgba(232,121,249,0.22);color:#fae8ff;border:1px solid rgba(232,121,249,0.45);'
        : (isExec
          ? 'background:rgba(167,139,250,0.22);color:#ede9fe;border:1px solid rgba(167,139,250,0.45);'
          : 'background:rgba(56,189,248,0.22);color:#e0f2fe;border:1px solid rgba(56,189,248,0.45);');
      const badgeTxt = isSpec ? 'INVITE ONLY' : (isExec ? 'EXEC ONLY' : 'ALL MEMBERS');
      const invitedSummary = isSpec
        ? esc(m['Invited Names'] || m['Invited Emails'] || 'No invitees listed')
        : (isExec ? 'All Executives' : 'All Members');
      const mLink = String(m['Meet Link'] || '').trim();
      const safeMeet = /^https?:\/\//i.test(mLink) ? mLink.replace(/"/g,'&quot;') : '';
      return `
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:rgba(2,6,23,.62);border:1px solid rgba(148,163,184,.25);border-radius:10px;">
          <div style="min-width:0;flex:1 1 220px;">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px;">
              <span style="display:inline-block;padding:2px 6px;font-size:9.5px;font-weight:800;letter-spacing:.04em;border-radius:4px;${badgeStyle}">${badgeTxt}</span>
              ${/^(true|yes|1)$/i.test(String(m['Rescheduled'] || '').trim()) ? `<span style="display:inline-block;padding:2px 6px;font-size:9.5px;font-weight:800;border-radius:4px;background:rgba(245,158,11,0.25);color:#fde68a;border:1px solid rgba(245,158,11,0.45);">RESCHEDULED</span>` : ''}
              <strong style="font-size:13.5px;color:#f8fafc;">📅 ${mTitle}</strong>
            </div>
            <div style="font-size:12px;color:#94a3b8;">${mDate}</div>
            <div style="font-size:11.5px;color:#c4b5fd;margin-top:3px;"><strong>Invited:</strong> ${invitedSummary}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
            ${safeMeet ? `<a href="${safeMeet}" target="_blank" rel="noopener noreferrer" style="padding:6px 11px;font-size:11.5px;font-weight:900;background:#a3e635;color:#05060a;border-radius:6px;text-decoration:none;">Join Meet</a>` : ''}
            <button type="button" onclick="window.magbV2OpenTile('events', 3);" style="padding:6px 11px;font-size:11.5px;font-weight:800;background:rgba(30,41,59,.9);color:#e2e8f0;border:1px solid rgba(148,163,184,.4);border-radius:6px;cursor:pointer;">RSVP</button>
          </div>
        </div>`;
    }).join('') : `<div style="padding:18px;text-align:center;color:#94a3b8;font-size:13px;background:rgba(2,6,23,.45);border:1px dashed rgba(148,163,184,.3);border-radius:10px;">No upcoming meetings scheduled right now.</div>`;
    return `
      <div class="v2-custom-panel" style="display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <div style="font-size:14px;font-weight:800;color:#f8fafc;">Upcoming Meetings (${upcoming.length})</div>
            <div style="font-size:11.5px;color:#94a3b8;">Quick view from Dispatch — manage edits, invites, reschedules, and recurring series in Events.</div>
          </div>
          <button type="button" onclick="window.magbV2OpenTile('events', 3);" style="padding:7px 13px;font-size:12px;font-weight:900;background:#a3e635;color:#05060a;border:0;border-radius:7px;cursor:pointer;white-space:nowrap;">Manage in Events →</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">${rowsHtml}</div>
      </div>`;
  }

    let customBody = '';
    if (t.id === 'janine') customBody = renderJaninePanel();
    else if (t.id === 'settings') customBody = renderSettingsPanel();
    else if (t.id === 'roster' && v2.activeSubTab === 1) customBody = renderPendingRecruitsPanel();
    else if (t.id === 'photos') customBody = renderPhotosPanel();
    else if (t.id === 'reports') customBody = renderReportsPanel();
    else if (t.id === 'expenses') customBody = renderExpensesPanel(false);
    else if (t.id === 'treasury' && v2.activeSubTab === 3) customBody = renderExpensesPanel(true);
    else if (t.id === 'rsvp') customBody = renderRsvpPanel();
    else if (t.id === 'dispatch' && v2.activeSubTab === 3) customBody = renderDispatchMeetingsPanel();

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
    if (tileId === 'janine' || tileId === 'settings' || tileId === 'reports' || tileId === 'expenses' || tileId === 'rsvp') return;
    if (tileId === 'roster' && subIdx === 1) return; // native Pending Recruits panel
    if (tileId === 'dispatch' && subIdx === 3) { document.getElementById('panel-announcements')?.classList.add('hidden'); document.getElementById('panel-polls')?.classList.add('hidden'); document.getElementById('panel-approvals')?.classList.add('hidden'); document.getElementById('panel-tasks')?.classList.add('hidden'); return; } // native Dispatch Meetings panel
    try {
      if (tileId === 'events' || tileId === 'rsvp') {
        const evSub = tileId === 'events' ? (subIdx === 1 ? 'intake' : (subIdx === 2 ? 'feedback' : (subIdx === 3 ? 'meetings' : 'official'))) : 'official';
        if (typeof evtSubTab !== 'undefined') evtSubTab = evSub;
        if (typeof switchTab === 'function') { try { switchTab('events'); } catch (e) { console.warn('switchTab(events):', e); } }
        if (typeof switchEventSubTab === 'function') { try { switchEventSubTab(evSub); } catch (e) { console.warn('switchEventSubTab:', e); } }
        if (evSub === 'intake') { if (typeof renderIntake === 'function') renderIntake(); }
        else { if (typeof renderEvents === 'function') renderEvents(); }
      } else if (tileId === 'dispatch') {
        if (subIdx === 0) {
          markExecAlertsRead();
          if (typeof commsSubTab !== 'undefined') commsSubTab = 'announcements';
          if (typeof switchTab === 'function') switchTab('announcements');
          if (typeof renderExecAnnouncements === 'function') renderExecAnnouncements();
        } else if (subIdx === 1) {
          if (typeof commsSubTab !== 'undefined') commsSubTab = 'polls';
          if (typeof switchTab === 'function') switchTab('polls');
          if (typeof renderPolls === 'function') renderPolls();
        } else {
          if (typeof commsSubTab !== 'undefined') commsSubTab = 'tasks';
          document.getElementById('panel-announcements')?.classList.add('hidden');
          document.getElementById('panel-polls')?.classList.add('hidden');
          document.getElementById('panel-approvals')?.classList.add('hidden');
          document.getElementById('panel-tasks')?.classList.remove('hidden');
          if (typeof execTaskFilter !== 'undefined' && !['open', 'mine', 'overdue'].includes(execTaskFilter)) execTaskFilter = 'open';
          if (typeof switchTab === 'function') switchTab('tasks');
          if (typeof renderExecTasks === 'function') renderExecTasks();
        }
      } else if (tileId === 'polls') {
        if (typeof commsSubTab !== 'undefined') commsSubTab = 'polls';
        if (typeof switchTab === 'function') switchTab('polls');
        if (typeof renderPolls === 'function') renderPolls();
      } else if (tileId === 'roster') {
        if (typeof memSubTab !== 'undefined' && !['all', 'executives', 'crew', 'family', 'friends', 'onboarding'].includes(memSubTab)) {
          memSubTab = 'all';
        }
        const tierSel = document.getElementById('v2-member-tier-filter');
        if (tierSel && typeof memSubTab !== 'undefined') tierSel.value = memSubTab;
        if (typeof switchTab === 'function') switchTab('members');
        if (typeof renderMembers === 'function') renderMembers();
      } else if (tileId === 'merch') {
        const targetInv = subIdx === 2 ? 'vendors' : (subIdx === 1 ? 'raffles' : 'all');
        if (typeof invSubTab !== 'undefined') invSubTab = targetInv;
        if (typeof switchTab === 'function') { try { switchTab('inventory'); } catch (e) { console.warn('switchTab(inventory):', e); } }
        if (typeof switchInventorySubTab === 'function') { try { switchInventorySubTab(targetInv); } catch (e) { console.warn('switchInventorySubTab:', e); } }
        if (targetInv === 'vendors') { if (typeof renderVendors === 'function') renderVendors(); }
        else if (targetInv === 'raffles') {
          if (typeof raffleSubTab !== 'undefined' && raffleSubTab === 'baskets' && typeof renderBaskets === 'function') renderBaskets();
          else if (typeof raffleSubTab !== 'undefined' && raffleSubTab === 'auctions' && typeof renderAuctions === 'function') renderAuctions();
          else if (typeof renderRaffles === 'function') renderRaffles();
        } else {
          if (typeof renderMerch === 'function') renderMerch();
          if (typeof renderVendors === 'function') renderVendors();
        }
      } else if (tileId === 'workshop') {
        const targetSp = subIdx === 3 ? 'slimelab' : (subIdx === 2 ? 'storage' : (subIdx === 1 ? 'projects' : 'props'));
        if (typeof spSubTab !== 'undefined') spSubTab = targetSp;
        try { localStorage.setItem('magb_exec_sp_sub', targetSp); } catch (_e) {}
        document.getElementById('panel-props')?.classList.toggle('hidden', targetSp !== 'props');
        document.getElementById('panel-projects')?.classList.toggle('hidden', targetSp !== 'projects');
        document.getElementById('panel-storage')?.classList.toggle('hidden', targetSp !== 'storage');
        document.getElementById('panel-slimelab')?.classList.toggle('hidden', targetSp !== 'slimelab');
        if (typeof switchTab === 'function') { try { switchTab('setsprojects'); } catch (e) { console.warn('switchTab(setsprojects):', e); } }
        if (typeof switchSetsProjectsSubTab === 'function') { try { switchSetsProjectsSubTab(targetSp); } catch (e) { console.warn('switchSetsProjectsSubTab:', e); } }
        if (targetSp === 'props') { if (typeof renderProps === 'function') renderProps(); }
        else if (targetSp === 'storage') { if (typeof renderStorageLocations === 'function') renderStorageLocations(); }
        else if (targetSp === 'slimelab') { if (typeof renderSlimeLab === 'function') renderSlimeLab(); }
        else { if (typeof renderProjects === 'function') renderProjects(); }
        // Guarantee final panel visibility matches active Event Setup sub-tab even if a renderer warns
        document.getElementById('panel-props')?.classList.toggle('hidden', targetSp !== 'props');
        document.getElementById('panel-projects')?.classList.toggle('hidden', targetSp !== 'projects');
        document.getElementById('panel-storage')?.classList.toggle('hidden', targetSp !== 'storage');
        document.getElementById('panel-slimelab')?.classList.toggle('hidden', targetSp !== 'slimelab');
      } else if (tileId === 'expenses') {
        if (typeof finSubTab !== 'undefined') finSubTab = 'expenses';
        if (typeof switchTab === 'function') switchTab('finance');
        if (typeof switchFinanceSubTab === 'function') switchFinanceSubTab('expenses');
        if (typeof renderExpenses === 'function') renderExpenses();
      } else if (tileId === 'treasury') {
        const targetSub = subIdx === 1 ? 'bank' : (subIdx === 2 ? 'charities' : 'donations');
        if (typeof finSubTab !== 'undefined') finSubTab = targetSub;
        if (typeof switchTab === 'function') switchTab('finance');
        if (typeof switchFinanceSubTab === 'function') switchFinanceSubTab(targetSub);
        if (typeof renderTreasury === 'function') renderTreasury();
      } else if (tileId === 'docs') {
        if (typeof switchTab === 'function') switchTab('docs');
        if (typeof renderDocs === 'function') renderDocs();
      } else if (tileId === 'signoff') {
        if (typeof commsSubTab !== 'undefined') commsSubTab = 'approvals';
        if (typeof switchTab === 'function') switchTab('approvals');
        if (typeof renderActivityLog === 'function') renderActivityLog();
        else if (typeof renderApprovals === 'function') renderApprovals();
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
    try { localStorage.setItem('magb_v2_active_tile', id || ''); localStorage.setItem('magb_v2_active_subtab', String(v2.activeSubTab)); } catch (_e) {}
    routeUnderlyingLivePanel(id, v2.activeSubTab);
    renderV2();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.magbV2GoHome = () => {
    playSfx('back');
    v2.activeTile = null;
    v2.activeSubTab = 0;
    try { localStorage.removeItem('magb_v2_active_tile'); localStorage.removeItem('magb_v2_active_subtab'); } catch (_e) {}
    renderV2();
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.magbV2SelectSubTab = (idx) => {
    playSfx('tab');
    v2.activeSubTab = idx;
    try { localStorage.setItem('magb_v2_active_subtab', String(idx)); } catch (_e) {}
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
    if (v2.pushBusy) return;
    const isOn = (() => { try { return typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('magb_v2_push') !== '0'; } catch (_e) { return false; } })();
    v2.pushBusy = true;
    renderV2();
    try {
      if (isOn) {
        await window.magbDisablePushNotifications();
        playSfx('back');
        if (typeof showToast === 'function') showToast('Lock-screen push notifications disabled.');
      } else {
        const res = await window.magbEnablePushNotifications();
        playSfx(res.ok ? 'confirm' : 'error');
        if (typeof showToast === 'function') showToast(res.ok ? 'Lock-screen push alerts enabled!' : (res.error || 'Could not enable push'), !res.ok);
      }
    } finally {
      v2.pushBusy = false;
      renderV2();
    }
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
    const _st = getLiveState();
    const m = Array.isArray(_st.members)
      ? _st.members.find(x => (memberId && x['Member ID'] === memberId) || x._row === rowIndex)
      : null;
    const prevStatus = m ? m.Status : '';
    if (m) {
      m.Status = 'Rookie';
      if (typeof saveState === 'function') try { saveState(); } catch (_e) {}
    }
    if (typeof renderMembers === 'function') try { renderMembers(); } catch (_e) {}
    if (typeof updatePipelineBadges === 'function') try { updatePipelineBadges(); } catch (_e) {}
    if (typeof renderV2 === 'function') try { renderV2(); } catch (_e) {}
    if (typeof showToast === 'function') showToast(`Approved ${fullName} as Rookie!`);
    try {
      if (typeof postSheetAction === 'function') {
        const res = await postSheetAction({ action: 'approvePendingRecruit', rowIndex, memberId, fullName });
        if (res && res.ok === false) {
          if (m) m.Status = prevStatus;
          if (typeof saveState === 'function') try { saveState(); } catch (_e) {}
          if (typeof renderMembers === 'function') try { renderMembers(); } catch (_e) {}
          if (typeof updatePipelineBadges === 'function') try { updatePipelineBadges(); } catch (_e) {}
          if (typeof renderV2 === 'function') try { renderV2(); } catch (_e) {}
          if (typeof showToast === 'function') showToast(res.error || 'Could not approve recruit — reverted.', true);
        }
      }
    } catch (e) {
      console.warn('approvePendingRecruit bg sync warn:', e);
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
  window.magbV2SaveMemberToggles = async (btn) => {
    if (typeof postSheetAction !== 'function') return;
    const prev = btn ? btn.textContent : '💾 Save Member Hub Tile Toggles';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Saving...'; }
    try {
      const res = await postSheetAction({ action: 'saveMemberTileConfig', toggles: v2.memberTileToggles });
      if (typeof showToast === 'function') showToast(res && res.ok ? 'Saved Member Hub tile toggles!' : 'Failed to save toggles', !(res && res.ok));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prev; }
    }
  };


  window.magbV2OpenSheetImportModal = function() {
    const existing = document.getElementById('v2-sheet-import-modal');
    if (existing) existing.remove();
    const priorityTabs = ['Inventory', 'Set Inventory', 'Expenses'];
    const otherTabs = [
      'Alerts', 'Auctions', 'Bank Deposits', 'Charities', 'Charity Disbursements',
      'Docs', 'Donations', 'Event Feedback', 'Event Intake', 'Events',
      'Invoices', 'Members', 'Membership Dues', 'PROJECTS', 'Polls',
      'Raffle Items', 'Raffle Packages', 'Storage Locations', 'Tasks', 'Vendors'
    ];
    const overlay = document.createElement('div');
    overlay.id = 'v2-sheet-import-modal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,0.82);display:flex;align-items:center;justify-content:center;padding:16px;';
    const optsHtml =
      priorityTabs.map(t => `<option value="${t}">${t}</option>`).join('') +
      '<option disabled>──────────</option>' +
      otherTabs.map(t => `<option value="${t}">${t}</option>`).join('') +
      '<option disabled>──────────</option>' +
      '<option value="ALL">All Mapped Tabs (Full Restore)</option>';
    overlay.innerHTML = `
      <div style="width:100%;max-width:440px;background:#0f172a;border:2px solid #f59e0b;border-radius:12px;padding:18px;color:#e2e8f0;box-shadow:0 20px 50px rgba(0,0,0,0.65);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:15px;font-weight:900;color:#fcd34d;">⬆ Import Sheet → Firestore</h3>
          <button type="button" id="v2-si-close" style="background:transparent;border:1px solid #334155;color:#cbd5e1;padding:3px 8px;border-radius:6px;font-size:11px;cursor:pointer;">Close</button>
        </div>
        <div style="background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.5);border-radius:8px;padding:9px 11px;font-size:11.5px;color:#fde68a;margin-bottom:12px;line-height:1.45;">
          <strong>Warning:</strong> This overwrites matching Firestore records for the selected tab(s) with the current Google Sheet rows. Empty tabs are safely skipped.
        </div>
        <label style="display:block;font-size:11.5px;font-weight:700;color:#cbd5e1;margin-bottom:5px;">Select Sheet Tab to Import</label>
        <select id="v2-si-tab" style="width:100%;background:#020617;border:1px solid #475569;border-radius:8px;padding:8px 10px;color:#f8fafc;font-size:12.5px;margin-bottom:8px;">
          ${optsHtml}
        </select>
        <p style="margin:0 0 12px;font-size:11px;color:#94a3b8;">Tip: Pick a single tab (like <em>Inventory</em>) to pull edits without touching <em>Events</em> or other sections.</p>
        <div id="v2-si-result" style="display:none;font-size:11.5px;padding:8px 10px;border-radius:8px;margin-bottom:12px;background:#020617;border:1px solid #334155;max-height:160px;overflow:auto;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="v2-si-cancel" style="background:#1e293b;border:1px solid #475569;color:#e2e8f0;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Cancel</button>
          <button type="button" id="v2-si-confirm" style="background:#f59e0b;border:1px solid #000;color:#05060a;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:900;cursor:pointer;">Confirm Import</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector('#v2-si-close').addEventListener('click', close);
    overlay.querySelector('#v2-si-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    const confirmBtn = overlay.querySelector('#v2-si-confirm');
    const resBox = overlay.querySelector('#v2-si-result');
    confirmBtn.addEventListener('click', async () => {
      const tabName = overlay.querySelector('#v2-si-tab').value;
      const st = document.getElementById('v2-fb-sync-status');
      confirmBtn.disabled = true;
      confirmBtn.textContent = '⏳ Importing...';
      resBox.style.display = 'block';
      resBox.style.color = '#38bdf8';
      resBox.textContent = `⏳ Reading "${tabName}" from Google Sheet and writing to Firestore...`;
      if (st) { st.style.display = 'block'; st.style.color = '#38bdf8'; st.textContent = `⏳ Importing ${tabName} (Sheet → Firestore)...`; }
      try {
        if (typeof postSheetAction !== 'function') throw new Error('Backend sync not available.');
        const res = await postSheetAction({ action: 'syncSheetToFirestore', tabName, confirm: 'CONFIRM_OVERWRITE_FIRESTORE' });
        if (!res || res.ok === false) throw new Error((res && (res.message || res.error)) || 'Import failed.');
        const entries = Object.entries(res.synced || {});
        const lines = entries.map(([tab, info]) => {
          if (info.skipped) return `• ${tab}: skipped (${info.reason || 'empty'})`;
          const delNote = info.deleted ? ` (removed ${info.deleted} duplicate${info.deleted === 1 ? '' : 's'})` : '';
          return `• ${tab}: wrote ${info.written}/${info.read} rows${delNote}${info.failed ? ` (${info.failed} failed)` : ''}`;
        });
        const warnLines = Array.isArray(res.warnings) && res.warnings.length ? ['Warnings:', ...res.warnings.map(w => '⚠ ' + w)] : [];
        resBox.style.color = '#a3e635';
        resBox.innerHTML = [...lines, ...warnLines].map(l => String(l).replace(/</g, '&lt;')).join('<br/>');
        const totDelNote = res.totalDeleted ? `, ${res.totalDeleted} duplicate${res.totalDeleted === 1 ? '' : 's'} removed` : '';
        if (st) { st.style.color = '#a3e635'; st.textContent = `✓ Sheet → Firestore import complete (${res.totalWritten || 0} rows written${totDelNote}).`; }
        if (typeof showToast === 'function') showToast(`Imported ${res.totalWritten || 0} row(s) from Sheet → Firestore${totDelNote}!`);
        // Refresh local state immediately from Firestore (or Sheet fallback)
        if (typeof window.magbV2ReloadFirestore === 'function') {
          try { await window.magbV2ReloadFirestore(null); } catch (_rErr) {}
        } else if (typeof syncFromSheet === 'function') {
          try { await syncFromSheet(false); } catch (_sErr) {}
        }
        confirmBtn.textContent = '✓ Done';
      } catch (err) {
        const msg = '✕ Import failed: ' + (err && err.message ? err.message : String(err));
        resBox.style.color = '#f87171';
        resBox.textContent = msg;
        if (st) { st.style.color = '#f87171'; st.textContent = msg; }
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm Import';
      }
    });
  };

  window.magbV2RunFirestoreBackup = async function(btn) {
    const st = document.getElementById('v2-fb-sync-status');
    if (st) { st.style.display = 'block'; st.style.color = '#38bdf8'; st.textContent = '⏳ Backing up all Firestore collections to Google Sheet...'; }
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Backing up...'; }
    try {
      if (typeof postSheetAction !== 'function') throw new Error('Backend sync not available.');
      const res = await postSheetAction({ action: 'backupFirestoreToSheet' });
      if (!res || res.ok === false) throw new Error((res && res.error) || 'Backup failed.');
      const list = Array.isArray(res.results) ? res.results : [];
      const okCount = list.filter(x => x && !x.skipped && !x.error).length;
      const skipCount = list.filter(x => x && x.skipped).length;
      const msg = `✓ Backup complete in ${res.elapsedSec || 0}s — ${okCount} tabs updated${skipCount ? ` (${skipCount} skipped empty)` : ''}.`;
      if (st) { st.style.display = 'block'; st.style.color = '#a3e635'; st.textContent = msg; }
      if (typeof showToast === 'function') showToast('Firestore → Sheet backup complete!');
    } catch (err) {
      const msg = '✕ Backup failed: ' + (err && err.message ? err.message : String(err));
      if (st) { st.style.display = 'block'; st.style.color = '#f87171'; st.textContent = msg; }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '☁️ Backup Firestore → Sheet Now'; }
    }
  };
  window.magbV2RunAddToIntake = async (btn) => {
    if (typeof postSheetAction !== 'function') return;
    const prev = btn ? btn.textContent : '📥 Sync Add-to-Intake Gmail Now';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Checking Gmail...'; }
    try {
      if (typeof showToast === 'function') showToast('Checking Gmail Add-to-Intake label...');
      const res = await postSheetAction({ action: 'syncAddToIntake' });
      if (typeof showToast === 'function') showToast(res && res.ok ? `Synced Add-to-Intake (${res.added || 0} new).` : 'Add-to-Intake sync failed.', !(res && res.ok));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prev; }
    }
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
    let file = input && input.files && input.files[0];
    if (!file) return;
    const _dropCheck = (String(file.name || '') + ' ' + String(document.getElementById('v2-janine-input')?.value || '')).trim();
    const _dropRole = (typeof getRoleInfo === 'function') ? getRoleInfo() : { isTreasurer: true };
    const _dropRedir = (typeof window.magbGetJanineImportRedirect === 'function')
      ? window.magbGetJanineImportRedirect(_dropCheck, !!_dropRole.isTreasurer, v2.skin === 'atc')
      : null;
    if (_dropRedir) {
      v2.janineMessages.push({ role: 'user', text: `📎 ${file.name}` });
      v2.janineMessages.push({ role: 'bot', text: _dropRedir });
      if (input) input.value = '';
      renderV2();
      const _logD = document.getElementById('v2-janine-log');
      if (_logD) _logD.scrollTop = _logD.scrollHeight;
      return;
    }
    let dropFile = file;
    try {
      if (typeof window.magbConvertHeicIfNeeded === 'function') dropFile = await window.magbConvertHeicIfNeeded(file);
    } catch (heicErr) {
      v2.janineMessages.push({ role: 'bot', text: (heicErr && heicErr.message) ? heicErr.message : String(heicErr) });
      renderV2();
      return;
    }
    const compressed = await compressDropImage(dropFile, 1600, 0.82);
    if (!compressed || !compressed.dataUrl) return;
    file = dropFile;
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
          text: (res && res.ok && res.photo) ? `Uploaded "${drop.file.name}" straight to Event Photos → ${drop.targetEvent} (zero Gemini quota used!).` : (`Upload failed: ${(res && (res.error || res.message)) ? (res.error || res.message) : 'Server did not confirm photo save.'}`)
        });
      } else {
        const res = await postSheetAction({
          action: 'scanReceiptWithGemini',
          mimeType: drop.mimeType || 'image/jpeg',
          dataUrl: drop.dataUrl
        });
        const p = (res && (res.parsed || res.data)) || {};
        if (res && res.ok) {
          window._magbLastScannedReceipt = {
            vendor: p.vendor || p.Vendor || '',
            amount: String(p.amount || p.Amount || '').replace(/[^0-9.]/g, ''),
            date: p.date || p.Date || new Date().toISOString().slice(0, 10),
            category: p.category || p.Category || '',
            dataUrl: drop.dataUrl || ''
          };
          v2.janineMessages.push({
            role: 'bot',
            text: `Receipt scanned! Vendor: ${window._magbLastScannedReceipt.vendor || 'Unknown'} • Total: $${window._magbLastScannedReceipt.amount || '0.00'} • Date: ${window._magbLastScannedReceipt.date}. Open Expenses via the button below to save it pre-filled.`,
            actionLabel: '+ Use for Expense',
            actionFn: 'magbUseScannedReceipt'
          });
        } else {
          v2.janineMessages.push({ role: 'bot', text: 'Could not read that receipt — try a clearer photo or open Expenses directly.' });
        }
      }
    } catch (err) {
      v2.janineMessages.push({ role: 'bot', text: 'Drop error: ' + err.message });
    }
    v2.pendingDrop = null;
    renderV2();
  };

  function buildExecJanineContext(q, st, counts) {
    const MAX_LEN = 3400;
    const ql = String(q || '').toLowerCase();
    const stripMoney = (s) => String(s || '').replace(/\$\s?[\d,]+(?:\.\d{1,2})?/g, '[redacted]').trim();
    const cleanStep = (lbl) => String(lbl || '').replace(/\$\d+\s*/g, '').trim();
    const DEFAULT_MEMBER_STEPS = [
      'Application received & receipt confirmed',
      'Ongoing email follow-up (3-day check)',
      'Google Meet interview scheduled (2+ Execs)',
      'Interview conducted & Rookie status approved',
      'Added to Discord with Rookie role',
      'Attended first official MAGB event (with buddy)',
      'Executive Board review completed',
      'Annual dues collected & Discord role updated',
      'Official membership patch distributed at 2nd event'
    ];
    const DEFAULT_EVENT_STEPS = [
      'Initial request received & organizer contact logged',
      'Replied for more details',
      'Member availability checked',
      'Event Lead & Backup Board Member assigned',
      'Contract drafted & sent',
      'Signed contract received',
      'Confirmation email sent & Drive/Discord set up',
      'Post-event closeout (photos & recap)'
    ];
    const parseSteps = (raw, defaults) => {
      const s = String(raw || '').trim();
      const items = [];
      if (s && s !== 'NONE') {
        s.split('|').forEach(part => {
          const bits = part.split(':');
          if (bits.length >= 2) {
            const done = bits.pop() === '1';
            const label = cleanStep(bits.join(':'));
            if (label) items.push({ label, done });
          }
        });
      }
      const list = items.length ? items : defaults.map(l => ({ label: cleanStep(l), done: false }));
      const done = list.filter(x => x.done);
      const rem = list.filter(x => !x.done);
      return {
        doneCount: done.length,
        total: list.length,
        nextStep: rem.length ? rem[0].label : 'All steps complete!',
        remaining: rem.slice(0, 3).map(x => x.label)
      };
    };
    const parseEvDate = (e) => {
      const s = String(e['Start Date'] || e['Event Date'] || e['Proposed Date'] || '').trim();
      if (!s) return 99999999;
      const m1 = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (m1) return (+m1[1]) * 10000 + (+m1[2]) * 100 + (+m1[3]);
      const m2 = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      if (m2) { const y = m2[3].length === 2 ? 2000 + (+m2[3]) : (+m2[3]); return y * 10000 + (+m2[1]) * 100 + (+m2[2]); }
      const d = new Date(s);
      return isNaN(d.getTime()) ? 99999999 : (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
    };
    const STOP = new Set(['the','and','for','with','what','when','where','who','how','many','next','step','steps','status','event','events','merch','time','date','check','checklist','list','tell','about','have','does','from','into','that','this','are','our','all','any','get','give','show','can','you','janine','kevin','recruit','recruits','member','members','coordinator','location','total','totals']);
    const qTokens = ql.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !STOP.has(w));
    const matchesQuery = (text) => {
      const tl = String(text || '').toLowerCase();
      if (!tl) return false;
      return qTokens.some(tok => tl.includes(tok));
    };

    const events = Array.isArray(st.events) ? st.events : [];
    const members = Array.isArray(st.members) ? st.members : [];
    const intake = Array.isArray(st.intake) ? st.intake : [];
    const inventory = Array.isArray(st.inventory) ? st.inventory : [];
    const raffles = Array.isArray(st.raffles) ? st.raffles : [];
    const tasks = Array.isArray(st.tasks) ? st.tasks : [];
    const polls = Array.isArray(st.polls) ? st.polls : [];
    const alerts = Array.isArray(st.alerts) ? st.alerts : [];
    const projects = Array.isArray(st.projects) ? st.projects : [];
    const props = Array.isArray(st.props) ? st.props : [];
    const docs = Array.isArray(st.docs) ? st.docs : [];
    const rsvpsObj = (st.rsvps && typeof st.rsvps === 'object') ? st.rsvps : {};

    const getEventRsvps = (ev) => {
      const id = ev['Event ID'] || ev['Event Name'] || '';
      const bucket = rsvpsObj[id] || rsvpsObj[ev['Event Name']] || null;
      const yes = [], maybe = [];
      if (bucket && typeof bucket === 'object') {
        Object.entries(bucket).forEach(([who, val]) => {
          const v = String(typeof val === 'object' ? (val.status || val.rsvp || '') : val).toLowerCase();
          if (v === 'in' || v === 'yes' || v === 'going' || v === 'attending') yes.push(who);
          else if (v === 'maybe' || v === 'tentative') maybe.push(who);
        });
      }
      return { yes, maybe };
    };

    const fmtEvent = (e, full) => {
      const name = e['Event Name'] || 'Untitled';
      const dt = e['Start Date'] || e['Event Date'] || 'TBD';
      const endDt = e['End Date'] && e['End Date'] !== dt ? ` to ${e['End Date']}` : '';
      const status = e['Status'] || '';
      const lead = e['Lead Coordinator'] || 'Unassigned';
      const co = e['Co-Coordinator'] ? `, Co: ${e['Co-Coordinator']}` : '';
      const locParts = [e['Venue'], e['Street Address'], e['City'], e['State']].filter(Boolean);
      const loc = locParts.length ? locParts.join(', ') : (e['Location'] || 'TBD');
      const r = getEventRsvps(e);
      const info = stripMoney([e['Additional Information'], e['Notes']].filter(Boolean).join(' | ')).slice(0, full ? 140 : 65);
      const chk = parseSteps(e['Checklist'], DEFAULT_EVENT_STEPS);
      if (full) {
        return `${name} (${dt}${endDt}) [${status}] | Loc: ${loc} | Lead: ${lead}${co}${e['Charity'] ? ' | Charity: ' + e['Charity'] : ''} | RSVPs In(${r.yes.length}): ${r.yes.slice(0, 10).join(', ') || 'none'}${r.maybe.length ? ' Maybe(' + r.maybe.length + ')' : ''} | Checklist ${chk.doneCount}/${chk.total}, NEXT: ${chk.nextStep}${info ? ' | Info: ' + info : ''}`;
      }
      return `${dt} ${name} [${status}] @ ${loc} | Lead: ${lead}${co} | In:${r.yes.length}${info ? ' | ' + info : ''}`;
    };

    const fmtMember = (m, full) => {
      const name = m['Full Name'] || 'Unknown';
      const status = m['Status'] || 'Unknown';
      const role = m['Operational Role'] || '';
      const ob = parseSteps(m['Onboarding'], DEFAULT_MEMBER_STEPS);
      if (full) {
        const extra = [
          role ? `Role: ${role}` : '',
          m['Town / City'] ? `Town: ${m['Town / City']}${m['State'] ? ', ' + m['State'] : ''}` : '',
          m['Discord Name'] ? `Discord: ${m['Discord Name']}` : '',
          m['Equipment & Pack'] ? `Gear: ${m['Equipment & Pack']}` : '',
          m['Sponsoring Member'] ? `Sponsor: ${m['Sponsoring Member']}` : '',
          m['Notes & Specialization'] ? `Notes: ${stripMoney(m['Notes & Specialization']).slice(0, 90)}` : ''
        ].filter(Boolean).join(' | ');
        return `${name} [${status}]${extra ? ' | ' + extra : ''} | Onboarding ${ob.doneCount}/${ob.total} | NEXT STEP: ${ob.nextStep}${ob.remaining.length > 1 ? ' | Remaining: ' + ob.remaining.slice(1).join('; ') : ''}`;
      }
      return `${name} [${status}] (${ob.doneCount}/${ob.total}, NEXT: ${ob.nextStep})`;
    };

    const sections = [];
    const today = new Date().toISOString().slice(0, 10);
    sections.push(`NO-MONEY RULE: Financial/money data is intentionally excluded. Never quote or guess dollar amounts, bank balances, expenses, donations, dues amounts, or prices; if asked about money, direct the user to Treasury or Reports.\nToday: ${today}`);

    // Priority 1: Direct entity matches (People / Events / Intake / Specific Merch)
    if (qTokens.length) {
      const matchedMembers = members.filter(m => matchesQuery(`${m['Full Name'] || ''} ${m['Discord Name'] || ''}`)).slice(0, 4);
      if (matchedMembers.length) {
        sections.push('MATCHED CREW/RECRUITS:\n' + matchedMembers.map(m => '- ' + fmtMember(m, true)).join('\n'));
      }
      const matchedEvents = events.filter(e => matchesQuery(`${e['Event Name'] || ''} ${e['Venue'] || ''} ${e['City'] || ''}`)).slice(0, 4);
      if (matchedEvents.length) {
        sections.push('MATCHED EVENTS:\n' + matchedEvents.map(e => '- ' + fmtEvent(e, true)).join('\n'));
      }
      const matchedIntake = intake.filter(r => matchesQuery(`${r['Event Name'] || ''} ${r['Organizer'] || ''} ${r['Location'] || ''}`)).slice(0, 3);
      if (matchedIntake.length) {
        sections.push('MATCHED INTAKE LEADS:\n' + matchedIntake.map(r => {
          const stp = parseSteps(r['Checklist'], DEFAULT_EVENT_STEPS);
          return `- ${r['Event Name'] || 'Lead'} (${r['Proposed Date'] || 'TBD'}) [Stage: ${r['Stage'] || 'New'}] @ ${r['Location'] || 'TBD'} | NEXT: ${stp.nextStep}`;
        }).join('\n'));
      }
      const matchedInv = inventory.filter(i => matchesQuery(`${i['Item Name'] || ''} ${i['Category'] || ''} ${i['Storage Location'] || ''}`)).slice(0, 12);
      if (matchedInv.length) {
        sections.push('MATCHED MERCH STOCK (Qty Only):\n' + matchedInv.map(i => {
          const qty = i['Quantity in Stock'] ?? i['Quantity'] ?? i['Qty'] ?? 0;
          return `- ${i['Item Name'] || i['Name']}: qty ${qty}${i['Stock Status'] ? ' [' + i['Stock Status'] + ']' : ''}${i['Storage Location'] ? ' @ ' + i['Storage Location'] : ''}`;
        }).join('\n'));
      }
    }

    // Priority 2: Topic-targeted operational sections (NO MONEY)
    const wantsRecruit = /recruit|onboard|applicant|rookie|checklist|member|roster|crew|buddy|interview|patch|discord|next step|pipeline/.test(ql);
    const wantsEvents = /event|troop|parade|con|comic|when|where|time|start|address|venue|location|coordinator|lead|status|rsvp|going|upcoming|schedule|calendar|intake/.test(ql);
    const wantsInv = /patch|pin|shirt|merch|stock|invent|how many|total|count|qty|quantity|sticker|hat|coin|slime|raffle|prize|basket|storage|bin|tote|low stock|restock|vendor/.test(ql);
    const wantsTasks = /task|work order|dispatch|alert|announce|todo|to-do|assigned/.test(ql);
    const wantsProj = /project|workshop|prop|pack|trap|ecto|build|set|repair|poll|vote|doc|guide|manual|tobin|bylaw/.test(ql);

    const sortedEvents = events.slice().sort((a, b) => parseEvDate(a) - parseEvDate(b));
    const todayNum = Number(today.replace(/-/g, ''));
    const upcomingEvents = sortedEvents.filter(e => parseEvDate(e) >= todayNum && !/cancel|declined|archived/i.test(String(e['Status'] || '')));
    const evList = upcomingEvents.length ? upcomingEvents : sortedEvents;

    if (wantsRecruit) {
      const recruits = members.filter(m => {
        const s = String(m['Status'] || '').toLowerCase();
        const ob = parseSteps(m['Onboarding'], DEFAULT_MEMBER_STEPS);
        return /applicant|pending|rookie|prospect|recruit/.test(s) || (s !== 'inactive' && s !== 'alumni' && ob.doneCount < ob.total);
      });
      if (recruits.length) {
        sections.push(`RECRUITS & ONBOARDING (${recruits.length}):\n` + recruits.slice(0, 10).map(m => '- ' + fmtMember(m, false)).join('\n'));
      }
    }

    if (wantsInv) {
      let totalUnits = 0;
      const lowStock = [];
      inventory.forEach(i => {
        const qn = Number(i['Quantity in Stock'] ?? i['Quantity'] ?? i['Qty'] ?? 0) || 0;
        totalUnits += qn;
        if (qn <= 5 || /low|out/i.test(String(i['Stock Status'] || ''))) lowStock.push(`${i['Item Name'] || i['Name']}: ${qn}`);
      });
      const raffleUnits = raffles.reduce((s, r) => s + (Number(r['Quantity'] ?? r['Qty'] ?? 0) || 0), 0);
      const topInv = inventory.slice(0, 18).map(i => `${i['Item Name'] || i['Name']}: ${i['Quantity in Stock'] ?? i['Quantity'] ?? 0}${i['Storage Location'] ? ' @ ' + i['Storage Location'] : ''}`).join('; ');
      sections.push(`MERCH & RAFFLE TOTALS (Non-Financial):\n- Merch SKUs: ${inventory.length}, Total Units in Stock: ${totalUnits}${lowStock.length ? ' | Low/Out: ' + lowStock.slice(0, 8).join(', ') : ''}\n- Stock List: ${topInv}\n- Raffle Items: ${raffles.length} (${raffleUnits} total units)`);
    }

    if (wantsEvents) {
      sections.push(`UPCOMING EVENTS (${evList.length}):\n` + evList.slice(0, 8).map(e => '- ' + fmtEvent(e, false)).join('\n'));
      const openIntake = intake.filter(r => !/archived|declined|confirmed|booked/i.test(String(r['Stage'] || '')));
      if (openIntake.length) {
        sections.push(`PENDING EVENT INTAKES (${openIntake.length}):\n` + openIntake.slice(0, 6).map(r => `- ${r['Proposed Date'] || 'TBD'} ${r['Event Name'] || 'Lead'} [${r['Stage'] || 'New'}]`).join('\n'));
      }
    }

    if (wantsTasks) {
      const openTasks = tasks.filter(t => !/done|complete|closed/i.test(String(t['Status'] || t.status || '')));
      if (openTasks.length) {
        sections.push(`OPEN TASKS (${openTasks.length}):\n` + openTasks.slice(0, 8).map(t => `- ${t['Task'] || t['Title'] || t.title || 'Task'} [${t['Status'] || 'Open'}] Assignee: ${t['Assigned To'] || t['Assignee'] || 'Unassigned'}${t['Due Date'] ? ' Due: ' + t['Due Date'] : ''}`).join('\n'));
      }
      if (alerts.length) {
        sections.push(`ALERTS (${alerts.length}):\n` + alerts.slice(0, 4).map(a => `- ${a['Title'] || a.title || ''}: ${stripMoney(a['Message'] || a.message || '').slice(0, 90)}`).join('\n'));
      }
    }

    if (wantsProj) {
      if (projects.length) {
        sections.push(`WORKSHOP PROJECTS (${projects.length}):\n` + projects.slice(0, 8).map(p => `- ${p['Task'] || p['Project'] || p['Name'] || ''} [${p['Status'] || ''}]${p['Assigned To'] ? ' (' + p['Assigned To'] + ')' : ''}`).join('\n'));
      }
      if (props.length) {
        sections.push(`PROPS (${props.length}):\n` + props.slice(0, 8).map(p => `- ${p['Prop Name'] || p['Name'] || ''} [${p['Status'] || ''}]${p['Storage Location'] ? ' @ ' + p['Storage Location'] : ''}`).join('\n'));
      }
      const openPolls = polls.filter(p => !/closed|archived/i.test(String(p['Status'] || '')));
      if (openPolls.length) {
        sections.push(`OPEN POLLS (${openPolls.length}):\n` + openPolls.slice(0, 5).map(p => `- ${p['Question'] || ''} [${p['Status'] || 'Open'}]`).join('\n'));
      }
      if (docs.length) {
        sections.push(`TOBIN'S GUIDE DOCS (${docs.length}): ` + docs.slice(0, 12).map(d => d['Title'] || d['Document Title'] || d.title || '').filter(Boolean).join('; '));
      }
    }

    // Priority 3: Compact always-on HQ overview
    const totalMerchUnits = inventory.reduce((s, i) => s + (Number(i['Quantity in Stock'] ?? i['Quantity'] ?? i['Qty'] ?? 0) || 0), 0);
    const activeCrew = members.filter(m => /active/i.test(String(m['Status'] || ''))).length;
    sections.push(`HQ COUNTS: Crew ${members.length} (${activeCrew} Active), Pending Recruits: ${counts.roster}, Upcoming Events: ${evList.length}, Pending Intakes: ${counts.events}, Open Tasks: ${counts.dispatch}, Merch: ${inventory.length} SKUs / ${totalMerchUnits} units`);
    if (!wantsEvents && evList.length) {
      sections.push('NEXT EVENTS:\n' + evList.slice(0, 5).map(e => '- ' + fmtEvent(e, false)).join('\n'));
    }

    let out = '';
    for (const sec of sections) {
      if (!sec) continue;
      const next = out ? out + '\n\n' + sec : sec;
      if (next.length <= MAX_LEN) {
        out = next;
      } else {
        const rem = MAX_LEN - out.length - 4;
        if (rem > 120) out += '\n\n' + sec.slice(0, rem) + '...';
        break;
      }
    }
    return out;
  }


  // === v2.2.136 ASK JANINE FINANCIAL STATEMENT / CSV IMPORT GUARDRAIL ===
  window.magbGetJanineImportRedirect = function(rawText, isTreasurer, isKevin) {
    const t = String(rawText || '').trim().toLowerCase();
    if (!t) return null;
    const hasRockland = /estatement|e-statement|bank\s*statement/.test(t) || (/rockland/.test(t) && /statement|pdf|csv|import|upload|parse|reconcil|drop|attach|file|6440/.test(t));
    const hasZeffy = /zeffy/.test(t) && /csv|export|statement|import|upload|parse|drop|attach|file|spreadsheet|sheet|report/.test(t);
    const hasEtsy = /etsy/.test(t) && /csv|export|statement|import|upload|parse|drop|attach|file|monthly|order\s*report|orders/.test(t);
    if (!hasRockland && !hasZeffy && !hasEtsy) return null;
    const who = isKevin ? "Oh, good thing you caught me!" : "Hold on, sweetheart —";
    const lines = [];
    if (hasRockland) {
      lines.push("• **Rockland Trust PDF / Statement:** Go to **Data & Reports → Rockland Trust Bank Statement Reconciler (PDF / AI)** (you can edit every row inline in the preview popup before importing).");
    }
    if (hasZeffy) {
      lines.push("• **Zeffy CSV / Export:** Go to **Data & Reports → Import Zeffy / AI**.");
    }
    if (hasEtsy) {
      lines.push("• **Etsy CSV / Export:** Go to **Data & Reports → Etsy Orders & Monthly Report Importer**.");
    }
    const roleNote = isTreasurer === false
      ? "\n\nHeads up: bulk statement and CSV importing is Treasurer-only. If you just have a single receipt or purchase to turn in, use **Submit Expense** instead."
      : "";
    return `${who} I don't import financial statements or CSVs right from chat — I've got enough to answer at the front desk! Use the right importer instead:\n${lines.join('\n')}${roleNote}`;
  };

  window.magbV2SendJanine = async () => {
    if (v2.janineThinking) return;
    const inp = document.getElementById('v2-janine-input');
    const q = (inp && inp.value || '').trim();
    if (!q) return;
    inp.value = '';
    v2.janineMessages.push({ role: 'user', text: q });
    const _roleInfo = (typeof getRoleInfo === 'function') ? getRoleInfo() : { isTreasurer: true };
    const _redir = window.magbGetJanineImportRedirect(q, !!_roleInfo.isTreasurer, v2.skin === 'atc');
    if (_redir) {
      v2.janineMessages.push({ role: 'bot', text: _redir });
      renderV2();
      const _logR = document.getElementById('v2-janine-log');
      if (_logR) _logR.scrollTop = _logR.scrollHeight;
      return;
    }
    v2.janineThinking = true;
    renderV2();
    const logPre = document.getElementById('v2-janine-log');
    if (logPre) logPre.scrollTop = logPre.scrollHeight;
    try {
      const st = getLiveState();
      const counts = getLiveCounts();
      const ctx = buildExecJanineContext(q, st, counts);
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
    if (v2.activeTile) { try { routeUnderlyingLivePanel(v2.activeTile, v2.activeSubTab); } catch (_e) {} }
    renderV2();
    handleDeepLink();
    // Refresh badges & role whenever live data or auth permissions refresh
    if (typeof window.render === 'function' && !window._magbV2RenderWrapped) {
      window._magbV2RenderWrapped = true;
      const origRender = window.render;
      window.render = function wrappedRender() {
        const r = origRender.apply(this, arguments);
        try {
          if (!v2.activeTile || v2.activeTile === 'photos' || v2.activeTile === 'expenses' || (v2.activeTile === 'dispatch' && v2.activeSubTab === 0) || (v2.activeTile === 'roster' && v2.activeSubTab === 1)) renderV2();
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
  window.magbV2SetPhotoSort = (val) => {
    v2.photoSort = val === 'oldest' ? 'oldest' : 'newest';
    try { localStorage.setItem('magb_v2_photo_sort', v2.photoSort); } catch (_e) {}
    renderV2();
  };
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

  // --- Discreet Bug Report Modal (v2.2.136) ---
  window.magbV2OpenWhatsNew = () => {
    const existing = document.getElementById('magb-whats-new-modal');
    if (existing) existing.remove();
    const wrap = document.createElement('div');
    wrap.id = 'magb-whats-new-modal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,0.8);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `<div style="max-width:420px;width:100%;background:var(--surface,#0f172a);border:1.5px solid var(--accent,#84cc16);border-radius:14px;padding:18px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.6);">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <h3 style="margin:0;font-size:15px;font-weight:900;color:#bef264;">What's New — ${(typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'v2.2.167')}</h3>
        <button type="button" onclick="document.getElementById('magb-whats-new-modal')?.remove()" style="background:rgba(15,23,42,0.8);color:#cbd5e1;border:1px solid rgba(148,163,184,0.35);border-radius:6px;padding:3px 8px;font-size:12px;font-weight:800;cursor:pointer;">✕</button>
      </div>
      <ul style="margin:0 0 14px;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:12.5px;line-height:1.45;color:#e2e8f0;">
        <li><strong>Unified Dispatch Banner:</strong> Action chips live directly inside Firehouse Dispatch with 1-tap "Got it" dismiss for announcements.</li>
        <li><strong>Dedicated RSVP Tile &amp; Interest Checks:</strong> Upcoming 2027 events visible by default, one-tap Interested / Can't Make It buttons, and smarter name matching.</li>
        <li><strong>Quorum &amp; Poll Upgrades:</strong> 1-tap Confirm Event when quorum is met, Copy Unanswered for Discord/email, and Skip / Pass on polls.</li>
        <li><strong>Opt-In Email &amp; Roster Polish:</strong> Email toggles stay off by default everywhere, and member Edit/Delete sit cleanly above Contact &amp; Gear.</li>
      </ul>
      <button type="button" onclick="document.getElementById('magb-whats-new-modal')?.remove()" style="width:100%;padding:8px;border-radius:8px;background:var(--accent,#84cc16);color:#05060a;border:0;font-weight:900;font-size:12.5px;cursor:pointer;">Got it</button>
    </div>`;
    wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  };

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
          <strong style="font-size:13px;letter-spacing:0.04em;text-transform:uppercase;display:inline-flex;align-items:center;gap:6px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-1px;"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.3 3.8 1.9 3.8 4"/></svg> Report a Bug</strong>
          <button type="button" class="hq-btn" style="padding:3px 8px;font-size:11px;" onclick="document.getElementById('v2-bug-modal')?.remove()">✕</button>
        </div>
        <p style="font-size:11.5px;color:#94a3b8;margin:0 0 10px;">Tell us what happened — your app version, skin, and device info are attached automatically.</p>
        <textarea id="v2-bug-desc" rows="4" placeholder="Describe the issue (what you tapped and what went wrong)..."
          style="width:100%;box-sizing:border-box;background:#050811;color:#fff;border:1px solid var(--border-soft);padding:8px;font-size:12.5px;margin-bottom:10px;resize:vertical;"></textarea>
        <div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <label class="hq-btn" style="cursor:pointer;font-size:11px;padding:5px 10px;display:inline-flex;align-items:center;gap:6px;">
            📎 Attach Screenshot
            <input id="v2-bug-file" type="file" accept="image/*" style="display:none;" />
          </label>
          <span id="v2-bug-file-name" style="font-size:11px;color:#94a3b8;">Optional</span>
          <button id="v2-bug-file-clear" type="button" class="hq-btn" style="display:none;padding:2px 7px;font-size:10.5px;border-color:#ef4444;color:#fca5a5;">✕</button>
        </div>
        <img id="v2-bug-preview" alt="" style="display:none;margin-top:8px;max-height:110px;max-width:100%;border:1px solid var(--border-soft);object-fit:contain;" />
        <div id="v2-bug-status" style="font-size:11.5px;color:#fca5a5;margin-bottom:8px;display:none;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="hq-btn" onclick="document.getElementById('v2-bug-modal')?.remove()">Cancel</button>
          <button id="v2-bug-send" type="button" class="hq-btn" style="background:var(--accent);color:#05060a;border-color:#000;" onclick="window.magbV2SendBugReport()">Send Report</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    setTimeout(() => document.getElementById('v2-bug-desc')?.focus(), 30);
  };

  function compressBugScreenshot(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const maxDim = 1280;
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
            else { w = Math.round(w * maxDim / h); h = maxDim; }
          }
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = c.toDataURL('image/jpeg', 0.8);
          resolve({
            base64: dataUrl.split(',')[1] || '',
            mime: 'image/jpeg',
            name: ((file && file.name ? file.name.replace(/\.[^.]+$/, '') : 'screenshot') + '.jpg'),
            preview: dataUrl
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  let _bugShot_v2 = null;
  document.addEventListener('change', async (e) => {
    if (!e.target || e.target.id !== 'v2-bug-file') return;
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const nm = document.getElementById('v2-bug-file-name');
    const prev = document.getElementById('v2-bug-preview');
    const clr = document.getElementById('v2-bug-file-clear');
    try {
      const res = await compressBugScreenshot(f);
      _bugShot_v2 = res;
      if (nm) nm.textContent = res.name;
      if (prev) { prev.src = res.preview; prev.style.display = 'block'; }
      if (clr) clr.style.display = 'inline-block';
    } catch (_err) {
      if (nm) nm.textContent = 'Could not load image';
    }
  });
  document.addEventListener('click', (e) => {
    if (!e.target || e.target.id !== 'v2-bug-file-clear') return;
    _bugShot_v2 = null;
    const inp = document.getElementById('v2-bug-file'); if (inp) inp.value = '';
    const nm = document.getElementById('v2-bug-file-name'); if (nm) nm.textContent = 'Optional';
    const prev = document.getElementById('v2-bug-preview'); if (prev) { prev.src = ''; prev.style.display = 'none'; }
    e.target.style.display = 'none';
  });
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
        version: (typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'v2.2.167'),
        skin: v2.skin,
        activeTile: v2.activeTile ? `${v2.activeTile} (sub ${v2.activeSubTab})` : 'Home',
        reporterName: (typeof getSignedInExecName === 'function' ? getSignedInExecName() : '') || role.email || 'Exec User',
        reporterEmail: role.email || '',
        screenSize: `${window.innerWidth}x${window.innerHeight}`,
        userAgent: navigator.userAgent || '',
        screenshotBase64: (_bugShot_v2 && _bugShot_v2.base64) || '',
        screenshotMime: (_bugShot_v2 && _bugShot_v2.mime) || 'image/jpeg',
        screenshotName: (_bugShot_v2 && _bugShot_v2.name) || 'bug_screenshot.jpg'
      });
      if (res && res.ok) {
        _bugShot_v2 = null; document.getElementById('v2-bug-modal')?.remove();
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
