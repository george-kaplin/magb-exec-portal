    // === v2.0.0 FIREBASE FIRESTORE + FCM WEB PUSH BRIDGE ===
    const MAGB_FIREBASE_CONFIG = {
      apiKey: "AIzaSyDPVK8EYWTErOA7X9rjAQh9mDBZ2R2zQhs",
      authDomain: "magb-suite.firebaseapp.com",
      projectId: "magb-suite",
      storageBucket: "magb-suite.firebasestorage.app",
      messagingSenderId: "455367595137",
      appId: "1:455367595137:web:7e4879c9331b20e803a980",
      measurementId: "G-EQFR4QCL4F"
    };

    const MAGB_FB_COLLECTIONS = [
      'events', 'intake', 'dues', 'invoices', 'inventory', 'raffles',
      'expenses', 'members', 'docs', 'deposits', 'donations', 'polls',
      'disbursements', 'charities', 'projects', 'props', 'baskets',
      'auctions', 'vendors', 'storageLocations', 'tasks', 'feedback', 'alerts'
    ];

    window.magbDb = null;
    (function initMagbFirebase() {
      const pill = document.getElementById('fb-status-pill');
      try {
        if (typeof firebase === 'undefined' || !firebase.initializeApp) {
          if (pill) pill.textContent = 'SDK unavailable';
          return;
        }
        const existingExecApp = (firebase.apps || []).find((a) => a && a.name === 'magb-exec-app');
        const app = existingExecApp || firebase.initializeApp(MAGB_FIREBASE_CONFIG, 'magb-exec-app');
        window.magbAuth = firebase.auth ? firebase.auth(app) : null;
        window.magbDb = firebase.firestore(app);
        if (window.magbDb.enablePersistence) {
          window.magbDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
        }
        if (pill) {
          const isLive = (() => { try { const v = localStorage.getItem('magb_use_firestore_v1'); return v === null ? true : v === '1'; } catch (e) { return true; } })();
          pill.textContent = isLive ? 'LIVE • magb-suite' : 'Ready • magb-suite';
          pill.className = 'text-[10px] font-bold px-2 py-0.5 rounded bg-lime-400/15 text-lime-300 border border-lime-400/40';
        }
      } catch (err) {
        console.warn('Firebase init error:', err);
        if (pill) {
          pill.textContent = 'Init error';
          pill.className = 'text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40';
        }
      }
    })();

    function fbSafeDocId(rec, colName, idx) {
      const idKeys = [
        'Event ID', 'Item SKU', 'Raffle ID', 'Expense ID', 'Member ID',
        'Deposit ID', 'Donation ID', 'Disbursement ID', 'Poll ID',
        'Package ID', 'Auction ID', 'Prop ID', 'Location ID', 'Task ID',
        'Vendor ID', 'Invoice ID', 'Dues ID', 'Intake ID', 'Alert ID', 'id'
      ];
      let raw = '';
      for (const k of idKeys) {
        if (rec && rec[k] !== undefined && rec[k] !== null && String(rec[k]).trim() !== '') {
          raw = String(rec[k]).trim();
          break;
        }
      }
      if (colName === 'inventory' && raw) {
        const loc = String((rec && rec['Storage Location']) || 'default').trim();
        raw = `${raw}__${loc}`;
      }
      const _slug = (s) => String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
      if (colName === 'docs' && !raw) {
        const dTitle = _slug(rec && (rec['Title'] || rec.title));
        if (dTitle) raw = `doc_${dTitle}`;
      } else if (colName === 'projects' && !raw) {
        const pt = _slug(rec && (rec['Task'] || rec.task));
        if (pt) raw = `proj_${pt}`;
      } else if (colName === 'charities' && !raw) {
        const cn = _slug(rec && (rec['Charity Name'] || rec['Name']));
        if (cn) raw = `ch_${cn}`;
      } else if (colName === 'storageLocations' && !raw) {
        const sl = _slug(rec && (rec['Location'] || rec['Name']));
        if (sl) raw = `loc_${sl}`;
      } else if (colName === 'vendors' && !raw) {
        const vn = _slug(rec && (rec['Vendor Name'] || rec['Name']));
        if (vn) raw = `vnd_${vn}`;
      }
      if (!raw) raw = `row_${(rec && rec._row) ? rec._row : idx}`;
      return raw.replace(/[\/#?\[%\]]+/g, '_').replace(/\s+/g, '_').slice(0, 180);
    }

    function fbCleanObject(obj) {
      const out = {};
      if (!obj || typeof obj !== 'object') return out;
      for (const [k, v] of Object.entries(obj)) {
        if (v === undefined) continue;
        if (typeof v === 'function') continue;
        out[k] = v;
      }
      return out;
    }

    function fbLog(msg, append = true) {
      const el = document.getElementById('fb-migrate-log');
      if (!el) return;
      el.classList.remove('hidden');
      el.textContent = append ? (el.textContent + (el.textContent ? '\n' : '') + msg) : msg;
      el.scrollTop = el.scrollHeight;
    }

    document.getElementById('btn-fb-migrate')?.addEventListener('click', async () => {
      const v2Btn = document.getElementById('v2-btn-fb-push');
      const v2St = document.getElementById('v2-fb-sync-status');
      const setV2Status = (msg, color) => {
        if (v2St) { v2St.textContent = msg; v2St.style.color = color || '#94a3b8'; v2St.style.display = 'block'; }
      };
      if (!window.magbDb) {
        const m = '❌ Firestore not initialized yet. Check internet connection or refresh.';
        fbLog(m, false);
        setV2Status(m, '#fca5a5');
        if (typeof showToast === 'function') showToast(m);
        return;
      }
      const btn = document.getElementById('btn-fb-migrate');
      if (btn) { btn.disabled = true; btn.textContent = 'Copying...'; }
      if (v2Btn) { v2Btn.disabled = true; v2Btn.textContent = '⏳ Syncing...'; }
      setV2Status('Syncing all collections to Firestore (magb-suite)...', '#fbbf24');
      fbLog('Starting zero-downtime copy from current live state → Firestore (magb-suite)...', false);
      let totalDocs = 0;
      try {
        for (const colName of MAGB_FB_COLLECTIONS) {
          const arr = Array.isArray(state[colName]) ? state[colName] : [];
          if (!arr.length) {
            fbLog(`• ${colName}: 0 records (skipped)`);
            continue;
          }
          const colRef = window.magbDb.collection(colName);
          let batch = window.magbDb.batch();
          let opCount = 0;
          let colWritten = 0;
          const usedIds = new Set();
          for (let i = 0; i < arr.length; i++) {
            let docId = fbSafeDocId(arr[i], colName, i);
            if (usedIds.has(docId)) docId = `${docId}__dup${i}`;
            usedIds.add(docId);
            const clean = fbCleanObject(arr[i]);
            clean._migratedAt = new Date().toISOString();
            batch.set(colRef.doc(docId), clean, { merge: true });
            opCount++;
            colWritten++;
            if (opCount >= 400) {
              await batch.commit();
              batch = window.magbDb.batch();
              opCount = 0;
            }
          }
          if (opCount > 0) await batch.commit();
          // Prune stale orphan docs no longer present in the live Sheet
          let pruned = 0;
          try {
            const existingSnap = await colRef.get();
            let delBatch = window.magbDb.batch();
            let delOps = 0;
            for (const d of existingSnap.docs) {
              if (!usedIds.has(d.id)) {
                delBatch.delete(colRef.doc(d.id));
                delOps++;
                pruned++;
                if (delOps >= 400) {
                  await delBatch.commit();
                  delBatch = window.magbDb.batch();
                  delOps = 0;
                }
              }
            }
            if (delOps > 0) await delBatch.commit();
          } catch (pruneErr) {
            console.warn('Orphan prune skipped for', colName, pruneErr);
          }
          totalDocs += colWritten;
          fbLog(`✅ ${colName}: copied ${colWritten} record(s)${pruned ? ` (pruned ${pruned} stale orphan${pruned === 1 ? '' : 's'})` : ''}`);
        }

        // Copy meta config (headers, dropdowns, locations, rsvps)
        await window.magbDb.collection('meta').doc('appConfig').set({
          headers: state.headers || {},
          dropdowns: state.dropdowns || {},
          locations: Array.isArray(state.locations) ? state.locations : [],
          rsvps: state.rsvps || {},
          migratedFromVersion: APP_VERSION,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        fbLog(`✅ meta/appConfig: saved headers, dropdowns, locations & RSVPs`);
        fbLog(`\n🎉 Done! Copied ${totalDocs} total records safely into magb-suite.`);
        const pill = document.getElementById('fb-status-pill');
        if (pill) pill.textContent = `Synced • ${totalDocs} docs`;
        const tStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const okMsg = `✅ Synced ${totalDocs} records to Firestore at ${tStr}`;
        setV2Status(okMsg, '#a3e635');
        if (typeof showToast === 'function') showToast(okMsg);
      } catch (err) {
        console.error('Migration error:', err);
        const eMsg = `❌ Firestore sync error: ${err && err.message ? err.message : String(err)}`;
        fbLog(eMsg);
        setV2Status(eMsg, '#fca5a5');
        if (typeof showToast === 'function') showToast(eMsg);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '🚀 Copy Live Sheet → Firestore'; }
        if (v2Btn) { v2Btn.disabled = false; v2Btn.textContent = '☁️ Push Sheet → Firestore'; }
      }
    });

    document.getElementById('btn-fb-verify')?.addEventListener('click', async () => {
      if (!window.magbDb) {
        fbLog('❌ Firestore not initialized yet.', false);
        return;
      }
      const btn = document.getElementById('btn-fb-verify');
      btn.disabled = true;
      btn.textContent = 'Checking...';
      fbLog('Comparing live Sheet counts vs Firestore (magb-suite)...', false);
      let mismatches = 0;
      try {
        for (const colName of MAGB_FB_COLLECTIONS) {
          const localCount = Array.isArray(state[colName]) ? state[colName].length : 0;
          const snap = await window.magbDb.collection(colName).get();
          const fbCount = snap.size;
          if (localCount === fbCount) {
            if (localCount > 0 || fbCount > 0) fbLog(`✅ ${colName}: Sheet=${localCount} | Firestore=${fbCount}`);
          } else {
            mismatches++;
            fbLog(`⚠️ ${colName}: Sheet=${localCount} | Firestore=${fbCount} (diff)`);
          }
        }
        fbLog(mismatches === 0 ? '\n🎉 100% Match across all collections!' : `\nFound ${mismatches} difference(s). Run Copy again after refreshing.`);
      } catch (err) {
        fbLog(`❌ Verify error: ${err && err.message ? err.message : String(err)}`);
      } finally {
        btn.disabled = false;
        btn.textContent = '🔍 Verify Counts';
      }
    });

    document.getElementById('btn-fb-speedtest')?.addEventListener('click', async () => {
      if (!window.magbDb) {
        fbLog('❌ Firestore not initialized yet.', false);
        return;
      }
      const btn = document.getElementById('btn-fb-speedtest');
      btn.disabled = true;
      btn.textContent = 'Timing...';
      fbLog('Timing parallel read of ALL 22 collections + meta/appConfig from Firestore (magb-suite)...', false);
      try {
        const t0 = performance.now();
        const snaps = await Promise.all([
          ...MAGB_FB_COLLECTIONS.map((c) => window.magbDb.collection(c).get()),
          window.magbDb.collection('meta').doc('appConfig').get()
        ]);
        const ms = Math.round(performance.now() - t0);
        let total = 0;
        for (let i = 0; i < MAGB_FB_COLLECTIONS.length; i++) total += snaps[i].size;
        fbLog(`⚡ Loaded ${total} records across ${MAGB_FB_COLLECTIONS.length} collections in ${ms} ms (${(ms / 1000).toFixed(2)}s)!`);
        fbLog(`(Compare that to Google Sheets cold-start sync!)`);
      } catch (err) {
        fbLog(`❌ Speed test error: ${err && err.message ? err.message : String(err)}`);
      } finally {
        btn.disabled = false;
        btn.textContent = '⚡ Test Read Speed';
      }
    });

    // === v1.7.69 DUAL-WRITE & LIVE MODE HELPERS ===
    const MAGB_FB_LIVE_KEY = 'magb_use_firestore_v1';
    window.magbFbIsLive = function() {
      try {
        const v = localStorage.getItem(MAGB_FB_LIVE_KEY);
        return v === null ? true : v === '1';
      } catch (e) { return true; }
    };

    const MAGB_SHEET_TO_COL = {
      'Events': 'events',
      'Event Intake': 'intake',
      'Membership Dues': 'dues',
      'Invoices': 'invoices',
      'Inventory': 'inventory',
      'Raffle Items': 'raffles',
      'Expenses': 'expenses',
      'Members': 'members',
      'Docs': 'docs',
      'Bank Deposits': 'deposits',
      'Donations': 'donations',
      'Polls': 'polls',
      'Charity Disbursements': 'disbursements',
      'Charities': 'charities',
      'PROJECTS': 'projects',
      'Set Inventory': 'props',
      'Raffle Packages': 'baskets',
      'Auctions': 'auctions',
      'Vendors': 'vendors',
      'Storage Locations': 'storageLocations',
      'Alerts': 'alerts'
    };

    let _lastFbFailToastTs = 0;
    const _loggedFbFails = new Set();
    function magbReportFbWriteFailure(colName, docId, err) {
      const code = (err && (err.code || err.message)) || String(err || 'unknown');
      console.warn('FB mirror write failed:', colName, docId, err);
      const nowMs = Date.now();
      if (nowMs - _lastFbFailToastTs > 8000 && typeof showToast === 'function') {
        _lastFbFailToastTs = nowMs;
        showToast(`Saved to Sheet, but live sync didn't update (${colName}). Try signing out and back in.`, true);
      }
      const key = `${colName}:${docId}`;
      if (_loggedFbFails.has(key) || typeof postSheetAction !== 'function') return;
      _loggedFbFails.add(key);
      let who = 'Executive Portal';
      try {
        if (window.magbAuth && window.magbAuth.currentUser && window.magbAuth.currentUser.email) {
          who = window.magbAuth.currentUser.email;
        }
      } catch (_e) {}
      postSheetAction({
        action: 'upsertRow',
        sheetName: 'Pending Updates',
        rowIndex: null,
        rowObj: {
          'Submission ID': 'SYNC-' + nowMs,
          'Submitted At': new Date(nowMs).toISOString(),
          'Type': 'Live Sync Failure',
          'Target': `${colName} / ${docId}`,
          'Submitted By': who,
          'Status': 'Open',
          'Summary': `Firestore write failed (${code}). Re-sync ${colName} / ${docId} from Sheet.`,
          'Payload JSON': ''
        }
      }).catch(() => {});
    }

    window.magbFbDualWrite = function(body) {
      if (!window.magbDb || !body || !body.action) return;
      const now = new Date().toISOString();
      if (body.action === 'upsertRow' && body.sheetName && body.rowObj) {
        const colName = MAGB_SHEET_TO_COL[body.sheetName];
        if (!colName) return;
        const clean = fbCleanObject(body.rowObj);
        if (typeof clean['Photo'] === 'string' && clean['Photo'].indexOf('data:') === 0) delete clean['Photo'];
        if (typeof clean['URL'] === 'string' && clean['URL'].indexOf('data:') === 0) delete clean['URL'];
        clean._updatedAt = now;
        const hasRealId = [
          'Event ID', 'Item SKU', 'Raffle ID', 'Expense ID', 'Member ID',
          'Deposit ID', 'Donation ID', 'Disbursement ID', 'Poll ID',
          'Package ID', 'Auction ID', 'Prop ID', 'Location ID', 'Task ID',
          'Vendor ID', 'Invoice ID', 'Dues ID', 'Intake ID', 'Alert ID', 'id'
        ].some((k) => clean[k] !== undefined && clean[k] !== null && String(clean[k]).trim() !== '');
        if (!hasRealId && !body.rowIndex) {
          console.info('FB upsert mirror skipped (no ID/rowIndex yet):', colName);
          return;
        }
        const docId = fbSafeDocId(clean, colName, body.rowIndex || Date.now());
        const colRef = window.magbDb.collection(colName);
        colRef.doc(docId).set(clean, { merge: true }).catch((e) => magbReportFbWriteFailure(colName, docId, e));
        if (colName === 'docs') {
          const normTitle = String(clean['Title'] || clean.title || '').trim().toLowerCase();
          if (normTitle) {
            colRef.get().then((snap) => {
              snap.docs.forEach((d) => {
                if (d.id !== docId) {
                  const dt = String((d.data() || {})['Title'] || (d.data() || {}).title || '').trim().toLowerCase();
                  if (dt && dt === normTitle) colRef.doc(d.id).delete().catch(() => {});
                }
              });
            }).catch(() => {});
          }
        }
      } else if (body.action === 'upsertRsvp' && body.eventName && body.memberName) {
        window.magbDb.collection('meta').doc('appConfig').set({
          rsvps: {
            [String(body.eventName).trim()]: {
              [String(body.memberName).trim()]: body.status || ''
            }
          },
          updatedAt: now
        }, { merge: true }).catch((e) => magbReportFbWriteFailure('meta', 'appConfig', e));
      } else if (body.action === 'toggleTaskStatus' && body.taskId) {
        const safeTid = String(body.taskId).trim().replace(/[\/\s]+/g, '_');
        if (safeTid) {
          window.magbDb.collection('tasks').doc(safeTid).set({
            Status: body.status || 'Open',
            _updatedAt: now
          }, { merge: true }).catch((e) => magbReportFbWriteFailure('tasks', safeTid, e));
        }
      } else if (body.action === 'deleteTask' && body.taskId) {
        const safeTid = String(body.taskId).trim().replace(/[\/\s]+/g, '_');
        if (safeTid) {
          window.magbDb.collection('tasks').doc(safeTid).delete().catch((e) => magbReportFbWriteFailure('tasks', safeTid, e));
        }
      } else if (body.action === 'deleteTaskGroup' && body.groupId) {
        const targetG = String(body.groupId).trim();
        (state.tasks || []).forEach((t, idx) => {
          if (String(t['Group ID'] || '').trim() === targetG) {
            const docId = fbSafeDocId(t, 'tasks', idx);
            if (docId) window.magbDb.collection('tasks').doc(docId).delete().catch((e) => magbReportFbWriteFailure('tasks', docId, e));
          }
        });
            } else if (body.action === 'deleteRow' && body.sheetName) {
        const colName = MAGB_SHEET_TO_COL[body.sheetName];
        if (!colName) return;
        const colRef = window.magbDb.collection(colName);
        if (body.rowObj) {
          const docId = fbSafeDocId(body.rowObj, colName, body.rowIndex || 0);
          if (docId) colRef.doc(docId).delete().catch((e) => magbReportFbWriteFailure(colName, docId, e));
          if (colName === 'docs') {
            const nt = String(body.rowObj['Title'] || body.rowObj.title || '').trim().toLowerCase();
            if (nt) colRef.get().then((snap) => snap.docs.forEach((d) => {
              const dt = String((d.data() || {})['Title'] || (d.data() || {}).title || '').trim().toLowerCase();
              if (dt && dt === nt) colRef.doc(d.id).delete().catch(() => {});
            })).catch(() => {});
          }
        } else if (body.rowIndex) {
          colRef.doc(`row_${body.rowIndex}`).delete().catch((e) => magbReportFbWriteFailure(colName, `row_${body.rowIndex}`, e));
        }
      } else if (body.action === 'updateTaskDetails' && body.taskId) {
        const safeTid = String(body.taskId).trim().replace(/[\/\s]+/g, '_');
        if (safeTid) {
          const patch = fbCleanObject(body.updates || body.rowObj || body);
          delete patch.action; delete patch.token; delete patch.idToken;
          patch._updatedAt = now;
          window.magbDb.collection('tasks').doc(safeTid).set(patch, { merge: true }).catch((e) => magbReportFbWriteFailure('tasks', safeTid, e));
        }
      } else if (body.action === 'saveMemberTileConfig' && body.toggles) {
        window.magbDb.collection('meta').doc('appConfig').set({
          memberTileToggles: fbCleanObject(body.toggles),
          updatedAt: now
        }, { merge: true }).catch((e) => console.warn('FB saveMemberTileConfig mirror:', e));
      }
    };

    function updateFbLiveToggleUI() {
      const b = document.getElementById('btn-fb-toggle-live');
      const pill = document.getElementById('fb-status-pill');
      const live = window.magbFbIsLive();
      if (b) {
        b.textContent = live ? 'ON (LIVE)' : 'OFF';
        b.className = live
          ? 'px-2.5 py-1 text-[11px] font-bold rounded-lg border border-lime-400 bg-lime-400 text-slate-950 shrink-0 cursor-pointer'
          : 'px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-700 bg-slate-800 text-slate-300 shrink-0 cursor-pointer';
      }
      if (pill) {
        pill.textContent = live ? 'LIVE • magb-suite' : 'Ready • magb-suite';
      }
    }
    updateFbLiveToggleUI();

    // === v1.7.69 FIREBASE GOOGLE AUTH (SECURITY RULES ENABLED) ===
    function isValidExecFbUser(u) {
      return !!(u && !u.isAnonymous && u.email);
    }

    function updateFbAuthUI(user) {
      const st = document.getElementById('fb-auth-status');
      const btn = document.getElementById('btn-fb-signin');
      if (isValidExecFbUser(user)) {
        if (st) st.textContent = 'Signed in: ' + user.email;
        if (btn) {
          btn.textContent = '✅ Connected';
          btn.title = 'Signed in as ' + user.email;
          btn.className = 'px-2.5 py-1 text-[11px] font-bold rounded-lg bg-lime-400/20 text-lime-300 border border-lime-400/40 shrink-0 cursor-pointer';
        }
      } else {
        if (st) st.textContent = (user && user.isAnonymous)
          ? '⚠️ Anonymous session detected — click Sign In with your @maghostbusters.com account'
          : 'Sign in with Google to unlock Firestore rules';
        if (btn) {
          btn.textContent = '🔐 Sign In';
          btn.className = 'px-2.5 py-1 text-[11px] font-bold rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 shrink-0 cursor-pointer';
        }
      }
    }

    if (window.magbAuth) {
      if (firebase.auth && firebase.auth.Auth && firebase.auth.Auth.Persistence) {
        window.magbAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
      }
      window.magbAuth.onAuthStateChanged((user) => {
        updateFbAuthUI(user);
        if (isValidExecFbUser(user) && window.magbFbIsLive() && !window.__magbFbAutoLoaded) {
          window.__magbFbAutoLoaded = true;
          document.getElementById('btn-fb-load-now')?.click();
        }
      });
      // Attempt silent bridge from existing Google ID token (if JWT, not opaque session token)
      try {
        if (!window.magbAuth.currentUser && typeof execIdToken === 'string' && execIdToken.split('.').length === 3) {
          const payloadStr = atob(execIdToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'));
          const payload = JSON.parse(payloadStr);
          if (payload && String(payload.iss || '').includes('accounts.google.com')) {
            const cred = firebase.auth.GoogleAuthProvider.credential(execIdToken);
            window.magbAuth.signInWithCredential(cred).catch(() => {});
          }
        }
      } catch (e) {}
    }

    document.getElementById('btn-fb-signin')?.addEventListener('click', async () => {
      if (!window.magbAuth) {
        fbLog('❌ Firebase Auth SDK unavailable.', false);
        return;
      }
      if (isValidExecFbUser(window.magbAuth.currentUser)) {
        fbLog('✅ Already signed in to Firebase as ' + window.magbAuth.currentUser.email, false);
        return;
      }
      if (window.magbAuth.currentUser && window.magbAuth.currentUser.isAnonymous) {
        try { await window.magbAuth.signOut(); } catch (_e) {}
      }
      try {
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        const res = await window.magbAuth.signInWithPopup(provider);
        updateFbAuthUI(res && res.user);
        fbLog('✅ Signed in to Firebase as ' + ((res && res.user && res.user.email) || 'authorized user') + '! Firestore rules unlocked.', false);
      } catch (err) {
        fbLog('❌ Firebase sign-in error: ' + (err && err.message ? err.message : String(err)), false);
      }
    });

    document.getElementById('btn-fb-toggle-live')?.addEventListener('click', () => {
      const next = !window.magbFbIsLive();
      try { localStorage.setItem(MAGB_FB_LIVE_KEY, next ? '1' : '0'); } catch (e) {}
      updateFbLiveToggleUI();
      fbLog(next
        ? '⚡ LIVE Mode ON: saves now dual-write instantly to Firestore (magb-suite) while mirroring to Google Sheets in the background.'
        : 'LIVE Mode OFF: reverted to Google Sheets only.', false);
    });

    // === v2.0.12 FIRESTORE-FIRST AUTO-LOADER ===
    window.magbLoadFromFirestore = async function magbLoadFromFirestore(opts = {}) {
      if (!window.magbDb || typeof state === 'undefined') return false;
      const silent = !!opts.silent;
      try {
        const t0 = performance.now();
        const snaps = await Promise.all([
          ...MAGB_FB_COLLECTIONS.map((c) => window.magbDb.collection(c).get().catch((err) => { console.warn('FB load failed for ' + c + ':', err); return null; })),
          window.magbDb.collection('meta').doc('appConfig').get().catch((err) => { console.warn('FB load failed for meta/appConfig:', err); return null; })
        ]);
        let total = 0;
        for (let i = 0; i < MAGB_FB_COLLECTIONS.length; i++) {
          if (!snaps[i]) continue;
          const colName = MAGB_FB_COLLECTIONS[i];
          const rows = snaps[i].docs.map((d) => d.data());
          if (rows.length > 0) {
            state[colName] = rows;
            if (colName === 'storageLocations') {
              const locs = rows.map((x) => String(x['Location Name'] || '').trim()).filter((n) => n && n !== '__ADD_NEW__');
              if (locs.length) state.locations = Array.from(new Set(locs)).sort((a, b) => a.localeCompare(b));
            }
          }
          total += rows.length;
        }
        if (total === 0) return false;
        const metaDoc = snaps[MAGB_FB_COLLECTIONS.length];
        if (metaDoc && metaDoc.exists) {
          const meta = metaDoc.data() || {};
          if (meta.headers && Object.keys(meta.headers).length) state.headers = meta.headers;
          if (meta.dropdowns && Object.keys(meta.dropdowns).length) state.dropdowns = meta.dropdowns;
          if (Array.isArray(meta.locations) && meta.locations.length) state.locations = meta.locations;
          if (meta.rsvps) state.rsvps = meta.rsvps;
        }
        const ms = Math.round(performance.now() - t0);
        window.__magbExecLiveHydrated = true;
        if (typeof saveState === 'function') saveState();
        if (typeof refreshDatalists === 'function') refreshDatalists();
        if (typeof populateYearSelect === 'function') populateYearSelect();
        if (typeof render === 'function') render();
        else if (typeof renderAll === 'function') renderAll();
        if (!silent) {
          fbLog(`⚡ App refreshed directly from Firestore (${total} docs) in ${ms} ms!`, false);
          if (typeof showToast === 'function') showToast(`⚡ Loaded ${total} records from Firestore in ${ms} ms!`);
        }
        return true;
      } catch (err) {
        if (!silent) fbLog(`❌ Load error: ${err && err.message ? err.message : String(err)}`);
        return false;
      }
    };

    document.getElementById('btn-fb-load-now')?.addEventListener('click', async () => {
      if (!window.magbDb) {
        fbLog('❌ Firestore not initialized yet.', false);
        return;
      }
      const btn = document.getElementById('btn-fb-load-now');
      btn.disabled = true;
      btn.textContent = 'Loading...';
      try {
        await window.magbLoadFromFirestore({ silent: false });
      } finally {
        btn.disabled = false;
        btn.textContent = '📥 Load App from Firestore';
      }
    });

    // Auto-hydrate from Firestore on boot (~150-300ms) when signed in & LIVE mode is ON
    (function autoBootFirestoreExec() {
      try {
        if (!window.magbDb || !window.magbFbIsLive()) return;
        const hasSession = (typeof isAppsScriptHost === 'function' && isAppsScriptHost())
          || (typeof execIdToken !== 'undefined' && execIdToken && typeof isExecTokenExpired === 'function' && !isExecTokenExpired(execIdToken));
        if (!hasSession) return;
        window.magbLoadFromFirestore({ silent: true });
      } catch (_e) {}
    })();
  
    // === v1.7.69 RESTORE LAST ACTIVE TAB ON RELOAD ===
    (function restoreExecLastTab() {
      try {
        const savedInv = localStorage.getItem('magb_exec_inv_sub');
        const savedSp = localStorage.getItem('magb_exec_sp_sub');
        const savedFin = localStorage.getItem('magb_exec_fin_sub');
        const savedComms = localStorage.getItem('magb_exec_comms_sub');
        if (savedInv && typeof invSubTab !== 'undefined') invSubTab = savedInv;
        if (savedSp && typeof spSubTab !== 'undefined') spSubTab = savedSp;
        if (savedFin && typeof finSubTab !== 'undefined') finSubTab = savedFin;
        if (savedComms && typeof commsSubTab !== 'undefined') commsSubTab = savedComms;
        const validTabs = ['events', 'members', 'inventory', 'setsprojects', 'finance', 'docs', 'comms', 'announcements', 'polls', 'approvals', 'tasks'];
        const saved = localStorage.getItem('magb_exec_active_tab');
        if (saved && validTabs.includes(saved) && saved !== 'events' && typeof switchTab === 'function') {
          if (saved === 'finance') {
            const finBtn = document.querySelector('[data-tab="finance"]');
            if (finBtn && !finBtn.classList.contains('hidden')) switchTab('finance');
          } else {
            switchTab(saved);
          }
        }
      } catch (_e) {}
    })();


    // === v2.0.0 FCM WEB PUSH & PWA APP ICON BADGE HELPERS ===
    const MAGB_FCM_VAPID_KEY = 'BBrWrCSWSv9DMHxGl1F9eBFio7JYHWl0i_39iF1934oog1zToCq7v4MgqFyTqxnq5RsyMy3_oGZFfnn-pZwX7tA';

    window.magbUpdateAppBadge = function magbUpdateAppBadge(count) {
      try {
        const n = Math.max(0, Number(count) || 0);
        if (n > 0 && typeof navigator.setAppBadge === 'function') {
          navigator.setAppBadge(n).catch(() => {});
        } else if (n === 0 && typeof navigator.clearAppBadge === 'function') {
          navigator.clearAppBadge().catch(() => {});
        }
      } catch (_e) {}
    };

    window.magbEnablePushNotifications = async function magbEnablePushNotifications() {
      try {
        if (!('Notification' in window) || !('serviceWorker' in navigator)) {
          return { ok: false, error: 'Push notifications require a modern browser or Add to Home Screen on iOS.' };
        }
        const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
        if (perm !== 'granted') {
          try { localStorage.setItem('magb_v2_push', '0'); } catch (_e) {}
          return { ok: false, error: 'Notification permission was not granted.' };
        }
        try { localStorage.setItem('magb_v2_push', '1'); } catch (_e) {}
        let token = '';
        try {
          if (typeof firebase !== 'undefined' && firebase.messaging) {
            const swReg = await navigator.serviceWorker.register('./firebase-messaging-sw.js', { scope: './firebase-cloud-messaging-push-scope' });
            const messaging = firebase.messaging();
            token = await messaging.getToken({
              vapidKey: MAGB_FCM_VAPID_KEY,
              serviceWorkerRegistration: swReg
            });
            if (token && window.magbDb) {
              const email = (window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || 'exec').toLowerCase().trim();
              const docId = email.replace(/[^a-z0-9_.-]/g, '_');
              await window.magbDb.collection('fcmTokens').doc(docId).set({
                email: email,
                app: 'exec',
                token: token,
                updatedAt: new Date().toISOString()
              }, { merge: true }).catch((e) => console.warn('FCM token save failed:', e));
            }
            if (!window._magbFcmListenerAttached) {
              window._magbFcmListenerAttached = true;
              messaging.onMessage((payload) => {
                const title = (payload && payload.notification && payload.notification.title) || 'MAGB Firehouse Alert';
                const body = (payload && payload.notification && payload.notification.body) || '';
                if (typeof showToast === 'function') showToast(`${title}${body ? ': ' + body : ''}`);
              });
            }
          }
        } catch (tokErr) {
          console.warn('FCM token sync note:', tokErr);
        }
        return { ok: true, token: token };
      } catch (err) {
        console.warn('FCM enable error:', err);
        return { ok: false, error: err && err.message ? err.message : String(err) };
      }
    };

    window.magbDisablePushNotifications = async function magbDisablePushNotifications() {
      try {
        try { localStorage.setItem('magb_v2_push', '0'); } catch (_e) {}
        try {
          if (typeof firebase !== 'undefined' && firebase.messaging) {
            await firebase.messaging().deleteToken().catch(() => {});
          }
        } catch (_mErr) {}
        const email = (window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || '').toLowerCase().trim();
        if (email && window.magbDb) {
          const docId = email.replace(/[^a-z0-9_.-]/g, '_');
          await window.magbDb.collection('fcmTokens').doc(docId).delete().catch(() => {});
        }
        return { ok: true };
      } catch (err) {
        return { ok: true };
      }
    };
