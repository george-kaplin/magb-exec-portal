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
    // v2.2.149: Eager core cols paint Home/Events/Tasks/Polls/Roster fast; secondary cols hydrate right after first paint
    const MAGB_FB_SECONDARY_SET = new Set([
      'donations', 'deposits', 'expenses', 'invoices',
      'charities', 'disbursements', 'auctions', 'vendors', 'dues'
    ]);
    const MAGB_FB_CORE_COLS = MAGB_FB_COLLECTIONS.filter((c) => !MAGB_FB_SECONDARY_SET.has(c));
    const MAGB_FB_SECONDARY_COLS = MAGB_FB_COLLECTIONS.filter((c) => MAGB_FB_SECONDARY_SET.has(c));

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
      'Alerts': 'alerts',
      'Tasks': 'tasks',
      'Event Feedback': 'feedback'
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

    const MAGB_FB_FINANCE_COLS = new Set(['deposits', 'donations', 'disbursements', 'charities', 'dues', 'invoices', 'expenses']);
    const MAGB_FB_TREASURER_EMAILS = new Set(['david@maghostbusters.com', 'josh@maghostbusters.com', 'davem@maghostbusters.com']);

    function magbFbCurrentEmail_() {
      try {
        if (window.magbAuth && window.magbAuth.currentUser && window.magbAuth.currentUser.email) {
          return String(window.magbAuth.currentUser.email).trim().toLowerCase();
        }
      } catch (_e) {}
      try {
        return String(window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || '').trim().toLowerCase();
      } catch (_e) {}
      return '';
    }

    function magbFbIsTreasurer_() {
      const em = magbFbCurrentEmail_();
      if (em && MAGB_FB_TREASURER_EMAILS.has(em)) return true;
      try { return !!(typeof isTreasurer === 'boolean' && isTreasurer); } catch (_e) { return false; }
    }

    function magbFbHasInlineDataUri_(obj) {
      if (!obj || typeof obj !== 'object') return false;
      for (const k of ['Photo', 'URL', 'Receipt', 'Image', 'dataUrl', 'base64Data']) {
        if (typeof obj[k] === 'string' && obj[k].indexOf('data:') === 0) return true;
      }
      return false;
    }

    /**
     * Phase 2 Firestore-First writer for Exec Portal Bucket A operational writes.
     * Returns { ok: true, col, docId, source: 'firestore' } when written directly to Firestore,
     * or { ok: false, reason } when the caller should fall back to Apps Script.
     */
    window.magbFbWriteFirst = async function(body) {
      if (!window.magbDb || !body || !body.action) return { ok: false, reason: 'fb_unavailable' };
      const act = body.action;
      const now = new Date().toISOString();
      const nowMs = Date.now();
      const isTreas = magbFbIsTreasurer_();
      try {
        if (act === 'upsertRow' && body.sheetName && body.rowObj) {
          const colName = MAGB_SHEET_TO_COL[body.sheetName];
          if (!colName) return { ok: false, reason: 'unmapped_sheet' };
          if (magbFbHasInlineDataUri_(body.rowObj) || body.photoFolder) {
            return { ok: false, reason: 'has_binary_upload' };
          }
          // Non-treasurers may create new expenses, but cannot update existing finance rows directly
          if (MAGB_FB_FINANCE_COLS.has(colName) && !isTreas) {
            if (!(colName === 'expenses' && !body.rowIndex)) {
              return { ok: false, reason: 'treasurer_only' };
            }
          }
          const clean = fbCleanObject(body.rowObj);
          clean._updatedAt = now;
          const docId = fbSafeDocId(clean, colName, body.rowIndex || nowMs);
          if (!docId) return { ok: false, reason: 'missing_doc_id' };
          const colRef = window.magbDb.collection(colName);
          await colRef.doc(docId).set(clean, { merge: true });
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
          return { ok: true, col: colName, docId, source: 'firestore' };
        }

        if (act === 'deleteRow' && body.sheetName) {
          const colName = MAGB_SHEET_TO_COL[body.sheetName];
          if (!colName) return { ok: false, reason: 'unmapped_sheet' };
          if (MAGB_FB_FINANCE_COLS.has(colName) && !isTreas) return { ok: false, reason: 'treasurer_only' };
          const colRef = window.magbDb.collection(colName);
          let docId = body.rowObj
            ? fbSafeDocId(body.rowObj, colName, body.rowIndex || 0)
            : '';
          if (!docId && body.idField && body.idValue !== undefined && body.idValue !== null && String(body.idValue).trim() !== '') {
            const targetVal = String(body.idValue).trim();
            try {
              const qSnap = await colRef.where(String(body.idField).trim(), '==', targetVal).get();
              if (qSnap && Array.isArray(qSnap.docs) && qSnap.docs.length > 0 && qSnap.docs[0].id) {
                docId = qSnap.docs[0].id;
              }
            } catch (_idQErr) {
              console.warn('deleteRow idField query fallback warn:', _idQErr);
            }
            if (!docId) docId = targetVal.replace(/[\/\s]+/g, '_');
          }
          if (!docId && body.rowIndex) docId = `row_${body.rowIndex}`;
          if (!docId) return { ok: false, reason: 'missing_doc_id' };
          if (typeof window.magbMarkDeleted === 'function') window.magbMarkDeleted(colName, docId);
          window.__lastLocalWriteAt = Date.now();
          await colRef.doc(docId).delete();
          if (colName === 'members' && body.rowObj) {
            const targetMid = String(body.rowObj['Member ID'] || body.idValue || '').trim().toLowerCase();
            if (targetMid) {
              colRef.get().then((snap) => (snap && snap.docs ? snap.docs : []).forEach((d) => {
                const dm = String(((d.data && d.data()) || {})['Member ID'] || '').trim().toLowerCase();
                if (dm && dm === targetMid && d.id !== docId) {
                  if (typeof window.magbMarkDeleted === 'function') window.magbMarkDeleted('members', d.id);
                  colRef.doc(d.id).delete().catch(() => {});
                }
              })).catch(() => {});
            }
          }
          if (colName === 'docs' && body.rowObj) {
            const nt = String(body.rowObj['Title'] || body.rowObj.title || '').trim().toLowerCase();
            if (nt) {
              colRef.get().then((snap) => snap.docs.forEach((d) => {
                const dt = String((d.data() || {})['Title'] || (d.data() || {}).title || '').trim().toLowerCase();
                if (dt && dt === nt) colRef.doc(d.id).delete().catch(() => {});
              })).catch(() => {});
            }
          }
          return { ok: true, col: colName, docId, source: 'firestore' };
        }

        if (act === 'upsertRsvp' && body.eventName && body.memberName) {
          const ev = String(body.eventName).trim();
          const mn = String(body.memberName).trim();
          await window.magbDb.collection('meta').doc('appConfig').set({
            rsvps: { [ev]: { [mn]: body.status || '' } },
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'saveAttendanceReconciliation' && body.eventName && Array.isArray(body.entries)) {
          const ev = String(body.eventName).trim();
          const rsvpMap = {};
          body.entries.forEach((en) => {
            const mn = String((en && (en.memberName || en.name)) || '').trim();
            if (mn) {
              const att = String((en && (en.attendance || en.status)) || 'Attended').trim();
              const note = String((en && en.note) || '').trim();
              rsvpMap[mn] = note ? { attendance: att, note } : att;
            }
          });
          await window.magbDb.collection('meta').doc('appConfig').set({
            rsvps: { [ev]: rsvpMap },
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'castPollVote' && body.memberName && (body.pollId || body.rowIndex)) {
          const pid = String(body.pollId || ('row_' + body.rowIndex)).trim().replace(/[\/\s]+/g, '_');
          const pollRef = window.magbDb.collection('polls').doc(pid);
          const snap = await pollRef.get();
          const existing = (snap.exists && snap.data()) || {};
          let votesObj = {};
          try {
            votesObj = typeof existing['Votes JSON'] === 'string' && existing['Votes JSON'].trim()
              ? JSON.parse(existing['Votes JSON'])
              : (existing.votes && typeof existing.votes === 'object' ? Object.assign({}, existing.votes) : {});
          } catch (_e) { votesObj = {}; }
          const vRaw = String(body.choice || body.vote || '').trim();
          const vKey = vRaw.toLowerCase();
          votesObj[String(body.memberName).trim()] = (vKey === 'abstain' || vKey === 'skip' || vKey === 'pass' || vKey === 'skipped') ? 'Skipped' : vRaw;
          await pollRef.set({
            'Votes JSON': JSON.stringify(votesObj),
            votes: votesObj,
            _updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'polls', docId: pid, source: 'firestore' };
        }

        if (act === 'addFeedback' && body.text) {
          const fbId = String(body.feedbackId || ('FBK-' + nowMs)).trim().replace(/[\/\s]+/g, '_');
          const fbType = String(body.type || body.category || 'Comment').trim();
          await window.magbDb.collection('feedback').doc(fbId).set({
            'Feedback ID': fbId,
            'Timestamp': now,
            'Submitted At': now,
            'Event Name': String(body.eventName || '').trim(),
            'Type': fbType,
            'Category': fbType,
            'Text': String(body.text || '').trim(),
            'Author': String(body.author || body.memberName || magbFbCurrentEmail_() || 'Executive').trim(),
            'Status': 'Open',
            'Source': 'Executive Portal',
            '_updatedAt': now
          }, { merge: true });
          return { ok: true, col: 'feedback', docId: fbId, source: 'firestore' };
        }

        if (act === 'upsertTask') {
          const tObj = body.task || body.rowObj || body || {};
          const title = String(tObj['Title'] || tObj.title || '').trim();
          if (!title) return { ok: false, error: 'Task title is required.' };
          const details = String(tObj['Details'] || tObj.details || '').trim();
          const dueDate = String(tObj['Due Date'] || tObj.dueDate || '').trim();
          const eventName = String(tObj['Event Name'] || tObj.eventName || '').trim();
          const todayStr = now.slice(0, 10);
          const actorEmail = String(magbFbCurrentEmail_() || '').trim().toLowerCase();
          const assignerEmail = String(tObj['Assigned By Email'] || tObj.assignedByEmail || actorEmail).trim().toLowerCase();
          const assignerName = String(tObj['Assigned By Name'] || tObj.assignedByName || assignerEmail || 'Executive').trim();
          const lastReminded = (body.sendEmailNow === true) ? (todayStr + ' ' + now.slice(11, 16)) : String(tObj['Last Reminded'] || tObj.lastReminded || '').trim();
          let attachJson = '[]';
          if (typeof tObj['Attachments JSON'] === 'string' && tObj['Attachments JSON'].trim()) {
            attachJson = tObj['Attachments JSON'];
          } else if (typeof tObj.attachmentsJson === 'string' && tObj.attachmentsJson.trim()) {
            attachJson = tObj.attachmentsJson;
          } else if (Array.isArray(tObj.attachments) && tObj.attachments.length) {
            const slimAtts = tObj.attachments
              .filter((a) => a && (a.url || a.name))
              .map((a) => ({ name: String(a.name || 'Attachment'), url: String(a.url || ''), type: String(a.type || '') }));
            attachJson = JSON.stringify(slimAtts);
          }
          const rawList = (Array.isArray(tObj.assignees) && tObj.assignees.length)
            ? tObj.assignees
            : [{
                name: tObj['Assigned To Name'] || tObj.assignedToName || '',
                email: tObj['Assigned To Email'] || tObj.assignedToEmail || '',
                secondaryEmail: tObj['Assigned To Secondary Email'] || tObj.assignedToSecondaryEmail || ''
              }];
          const resolved = [];
          const seen = new Set();
          rawList.forEach((rawA) => {
            if (!rawA) return;
            const aName = String(rawA.name || rawA['Assigned To Name'] || rawA.assignedToName || '').trim();
            const aEmail = String(rawA.email || rawA['Assigned To Email'] || rawA.assignedToEmail || '').trim().toLowerCase();
            const aSec = String(rawA.secondaryEmail || rawA['Assigned To Secondary Email'] || rawA.assignedToSecondaryEmail || '').trim().toLowerCase();
            if (!aName && !aEmail) return;
            const dk = (aName || aEmail).toLowerCase();
            if (seen.has(dk)) return;
            seen.add(dk);
            resolved.push({ name: aName, email: aEmail, sec: aSec });
          });
          if (!resolved.length) return { ok: false, error: 'Please select at least one assignee.' };
          const groupId = resolved.length > 1
            ? (String(tObj['Group ID'] || tObj.groupId || '').trim() || ('GRP-' + nowMs.toString(36).toUpperCase()))
            : String(tObj['Group ID'] || tObj.groupId || '').trim();
          const createdIds = [];
          const batch = window.magbDb.batch();
          resolved.forEach((a, idx) => {
            const rawId = (resolved.length === 1 && String(tObj['Task ID'] || tObj.taskId || body.taskId || '').trim())
              ? String(tObj['Task ID'] || tObj.taskId || body.taskId).trim()
              : ('TSK-' + nowMs.toString(36).toUpperCase() + (resolved.length > 1 ? ('-' + (idx + 1)) : ''));
            const safeTid = rawId.replace(/[\/\s]+/g, '_');
            const docData = {
              'Task ID': rawId,
              'Title': title,
              'Details': details,
              'Assigned To Name': a.name,
              'Assigned To Email': a.email,
              'Assigned To Secondary Email': a.sec,
              'Assigned By Name': assignerName,
              'Assigned By Email': assignerEmail,
              'Due Date': dueDate,
              'Event Name': eventName,
              'Status': String(tObj['Status'] || tObj.status || 'Open').trim() || 'Open',
              'Created Date': String(tObj['Created Date'] || tObj.createdDate || todayStr).trim() || todayStr,
              'Completed Date': String(tObj['Completed Date'] || tObj.completedDate || '').trim(),
              'Last Reminded': lastReminded,
              'Replies JSON': typeof tObj['Replies JSON'] === 'string' && tObj['Replies JSON'].trim() ? tObj['Replies JSON'] : '[]',
              'Group ID': groupId,
              'Attachments JSON': attachJson,
              '_updatedAt': now
            };
            batch.set(window.magbDb.collection('tasks').doc(safeTid), docData, { merge: true });
            createdIds.push(safeTid);
          });
          await batch.commit();
          return { ok: true, col: 'tasks', docId: createdIds[0], createdIds, groupId, source: 'firestore' };
        }

        if (act === 'toggleTaskStatus' && body.taskId) {
          const safeTid = String(body.taskId).trim().replace(/[\/\s]+/g, '_');
          await window.magbDb.collection('tasks').doc(safeTid).set({
            Status: body.status || 'Open',
            _updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'tasks', docId: safeTid, source: 'firestore' };
        }

        if (act === 'replyTask' && (body.taskId || (Array.isArray(body.taskIds) && body.taskIds.length)) && body.text) {
          const ids = (Array.isArray(body.taskIds) && body.taskIds.length ? body.taskIds : [body.taskId])
            .map((id) => String(id || '').trim().replace(/[\/\s]+/g, '_'))
            .filter(Boolean);
          const repEntry = {
            author: String(body.author || body.by || magbFbCurrentEmail_() || 'Executive').trim(),
            role: String(body.role || 'exec').trim(),
            timestamp: now,
            text: String(body.text || '').trim()
          };
          const batch = window.magbDb.batch();
          for (const safeTid of ids) {
            const tRef = window.magbDb.collection('tasks').doc(safeTid);
            const snap = await tRef.get();
            const existing = (snap.exists && snap.data()) || {};
            let replies = [];
            try {
              replies = Array.isArray(existing.Replies) ? existing.Replies.slice()
                : (typeof existing['Replies JSON'] === 'string' && existing['Replies JSON'].trim() ? JSON.parse(existing['Replies JSON']) : []);
            } catch (_e) { replies = []; }
            replies.push(repEntry);
            batch.set(tRef, {
              'Replies JSON': JSON.stringify(replies),
              Replies: replies,
              _updatedAt: now
            }, { merge: true });
          }
          await batch.commit();
          return { ok: true, col: 'tasks', docId: ids[0], count: ids.length, source: 'firestore' };
        }

        if (act === 'updateTaskDetails' && body.taskId) {
          const safeTid = String(body.taskId).trim().replace(/[\/\s]+/g, '_');
          const rawPatch = fbCleanObject(body.updates || body.rowObj || body);
          delete rawPatch.action; delete rawPatch.token; delete rawPatch.idToken;
          const TASK_KEY_MAP = {
            title: 'Title', details: 'Details', assignedToName: 'Assigned To Name',
            assignedToEmail: 'Assigned To Email', assignedToSecondaryEmail: 'Assigned To Secondary Email',
            assignedByName: 'Assigned By Name', assignedByEmail: 'Assigned By Email',
            dueDate: 'Due Date', eventName: 'Event Name', status: 'Status',
            createdDate: 'Created Date', completedDate: 'Completed Date',
            lastReminded: 'Last Reminded', repliesJson: 'Replies JSON',
            groupId: 'Group ID', attachmentsJson: 'Attachments JSON', taskId: 'Task ID'
          };
          const patch = {};
          Object.entries(rawPatch).forEach(([k, v]) => {
            patch[TASK_KEY_MAP[k] || k] = v;
          });
          patch._updatedAt = now;
          await window.magbDb.collection('tasks').doc(safeTid).set(patch, { merge: true });
          return { ok: true, col: 'tasks', docId: safeTid, source: 'firestore' };
        }

        if (act === 'deleteTask' && (body.taskId || body.docId)) {
          const delIds = new Set();
          if (body.docId) delIds.add(String(body.docId).trim().replace(/[\/\s]+/g, '_'));
          if (body.taskId) delIds.add(String(body.taskId).trim().replace(/[\/\s]+/g, '_'));
          const batch = window.magbDb.batch();
          delIds.forEach((id) => {
            if (id) batch.delete(window.magbDb.collection('tasks').doc(id));
          });
          if (delIds.size > 0) await batch.commit();
          return { ok: true, status: 'ok', col: 'tasks', docId: Array.from(delIds)[0] || '', deleted: delIds.size, source: 'firestore' };
        }

        if (act === 'deleteTaskGroup' && body.groupId) {
          const targetG = String(body.groupId).trim();
          const docIds = new Set();
          (Array.isArray(body.docIds) ? body.docIds : []).forEach((id) => {
            const s = String(id || '').trim().replace(/[\/\s]+/g, '_');
            if (s) docIds.add(s);
          });
          (Array.isArray(body.taskIds) ? body.taskIds : []).forEach((id) => {
            const s = String(id || '').trim().replace(/[\/\s]+/g, '_');
            if (s) docIds.add(s);
          });
          (state.tasks || []).forEach((t, idx) => {
            if (String(t['Group ID'] || '').trim() === targetG) {
              const rawDoc = t._docId ? String(t._docId).trim() : fbSafeDocId(t, 'tasks', idx);
              const safe = String(rawDoc || '').trim().replace(/[\/\s]+/g, '_');
              if (safe) docIds.add(safe);
              const tid = String(t['Task ID'] || '').trim().replace(/[\/\s]+/g, '_');
              if (tid) docIds.add(tid);
            }
          });
          // Live Firestore query ensures no assignee rows survive even if local state was already pruned
          try {
            const snap = await window.magbDb.collection('tasks').where('Group ID', '==', targetG).get();
            if (snap && Array.isArray(snap.docs)) {
              snap.docs.forEach((d) => { if (d && d.id) docIds.add(d.id); });
            }
          } catch (_qErr) {
            console.warn('deleteTaskGroup Firestore query fallback warn:', _qErr);
          }
          const batch = window.magbDb.batch();
          let count = 0;
          docIds.forEach((docId) => {
            if (docId) { batch.delete(window.magbDb.collection('tasks').doc(docId)); count++; }
          });
          if (count > 0) await batch.commit();
          return { ok: true, status: 'ok', col: 'tasks', deleted: count, source: 'firestore' };
        }

        if (act === 'saveMemberTileConfig' && body.toggles) {
          await window.magbDb.collection('meta').doc('appConfig').set({
            memberTileToggles: fbCleanObject(body.toggles),
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'saveAppConfig' && body.config && typeof body.config === 'object') {
          await window.magbDb.collection('meta').doc('appConfig').set({
            config: fbCleanObject(body.config),
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'savePipelineTemplate' && Array.isArray(body.steps)) {
          const cleanSteps = body.steps.filter((x) => x !== undefined && typeof x !== 'function');
          await window.magbDb.collection('meta').doc('appConfig').set({
            pipelineTemplate: cleanSteps,
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'saveProjectOrder' && Array.isArray(body.order)) {
          const cleanOrder = body.order.filter((x) => x !== undefined && typeof x !== 'function');
          await window.magbDb.collection('meta').doc('appConfig').set({
            projectOrder: cleanOrder,
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'saveBankBalance') {
          if (!isTreas) return { ok: false, reason: 'treasurer_only' };
          await window.magbDb.collection('meta').doc('appConfig').set({
            bankBalance: fbCleanObject({ balance: body.balance, asOf: body.asOf || now, updatedBy: magbFbCurrentEmail_() }),
            _updatedAt: now,
            updatedAt: now
          }, { merge: true });
          return { ok: true, col: 'meta', docId: 'appConfig', source: 'firestore' };
        }

        if (act === 'approvePendingRecruit' && (body.recruitId || body.memberId || body.rowObj)) {
          const rObj = body.rowObj || body.recruit || {};
          const memId = String(body.memberId || rObj['Member ID'] || ('MBR-' + nowMs)).trim().replace(/[\/\s]+/g, '_');
          const cleanMem = fbCleanObject(rObj);
          cleanMem['Member ID'] = memId;
          if (!cleanMem['Status']) cleanMem['Status'] = 'Active';
          cleanMem._updatedAt = now;
          await window.magbDb.collection('members').doc(memId).set(cleanMem, { merge: true });
          return { ok: true, col: 'members', docId: memId, source: 'firestore' };
        }

        return { ok: false, reason: 'unsupported_action' };
      } catch (err) {
        console.warn('Firestore-first write failed, falling back to Apps Script:', act, err);
        return { ok: false, reason: (err && (err.code || err.message)) || 'write_error' };
      }
    };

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
          const rawPatch = fbCleanObject(body.updates || body.rowObj || body);
          delete rawPatch.action; delete rawPatch.token; delete rawPatch.idToken;
          const TASK_KEY_MAP = {
            title: 'Title', details: 'Details', assignedToName: 'Assigned To Name',
            assignedToEmail: 'Assigned To Email', assignedToSecondaryEmail: 'Assigned To Secondary Email',
            assignedByName: 'Assigned By Name', assignedByEmail: 'Assigned By Email',
            dueDate: 'Due Date', eventName: 'Event Name', status: 'Status',
            createdDate: 'Created Date', completedDate: 'Completed Date',
            lastReminded: 'Last Reminded', repliesJson: 'Replies JSON',
            groupId: 'Group ID', attachmentsJson: 'Attachments JSON', taskId: 'Task ID'
          };
          const patch = {};
          Object.entries(rawPatch).forEach(([k, v]) => { patch[TASK_KEY_MAP[k] || k] = v; });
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

    function syncV2SignInBtn_(user) {
      const v2Btn = document.getElementById('v2-btn-fb-signin');
      if (v2Btn) v2Btn.style.display = isValidExecFbUser(user) ? 'none' : 'inline-flex';
    }
    window.magbV2IsFbSignedIn = function() {
      return isValidExecFbUser(window.magbAuth && window.magbAuth.currentUser);
    };

    function updateFbAuthUI(user) {
      syncV2SignInBtn_(user);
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
      if (typeof window.magbAuth.getRedirectResult === 'function') {
        window.magbAuth.getRedirectResult().then((res) => {
          if (res && res.user && isValidExecFbUser(res.user)) {
            updateFbAuthUI(res.user);
            if (typeof window.magbLoadFromFirestore === 'function') window.magbLoadFromFirestore({ silent: false });
          }
        }).catch((err) => {
          const code = (err && err.code) ? String(err.code) : '';
          if (code && code !== 'auth/no-current-user') {
            console.warn('Firebase redirect result:', err);
            setV2FbStatus_('Firestore: Disconnected — sign-in failed (' + code + ')', '#f87171');
          }
        });
      }
      window.magbAuth.onAuthStateChanged((user) => {
        updateFbAuthUI(user);
        if (isValidExecFbUser(user) && window.magbFbIsLive() && !window.__magbFbAutoLoaded) {
          window.__magbFbAutoLoaded = true;
          if (typeof window.magbLoadFromFirestore === 'function') window.magbLoadFromFirestore({ silent: true });
        } else if (!isValidExecFbUser(user) && !window.__magbExecLiveHydrated) {
          setV2FbStatus_('Firestore: Disconnected — not signed in (using Sheet data)', '#fbbf24');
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



    function setV2FbStatus_(msg, color) {
      window.__magbLastFbStatusText = msg;
      window.__magbLastFbStatusColor = color || '#94a3b8';
      const el = document.getElementById('v2-fb-sync-status');
      if (el) {
        el.style.display = 'block';
        el.style.color = color || '#94a3b8';
        el.textContent = msg;
      }
    }
    window.magbV2FbStatusText = function() {
      if (window.__magbLastFbStatusText) return window.__magbLastFbStatusText;
      const u = window.magbAuth && window.magbAuth.currentUser;
      if (window.__magbExecLiveHydrated && window.__magbLastFbDocCount) {
        return `Firestore: Connected (${window.__magbLastFbDocCount} docs)`;
      }
      if (!isValidExecFbUser(u)) return 'Firestore: Disconnected — not signed in (using Sheet data)';
      return 'Firestore: Signed in — ready to sync';
    };

    // === v2.2.136 FIRESTORE-FIRST AUTO-LOADER WITH FEEDBACK & SHEET FALLBACK ===
    window.magbLoadFromFirestore = async function magbLoadFromFirestore(opts = {}) {
      window.__magbExecFbHydrating = true;
      const silent = !!opts.silent;
      const skipFallback = !!opts.skipFallback;
      const currentUser = opts.user || (window.magbAuth && window.magbAuth.currentUser);
      if (!window.magbDb || typeof state === 'undefined') {
        const msg = 'Firestore: Disconnected — using Sheet data';
        setV2FbStatus_(msg, '#fbbf24');
        if (!silent && typeof showToast === 'function') showToast(msg, true);
        if (!skipFallback && typeof syncFromSheet === 'function') syncFromSheet(false);
        return false;
      }
      if (window.magbAuth && !isValidExecFbUser(currentUser)) {
        const msg = 'Firestore: Disconnected — not signed in (using Sheet data)';
        setV2FbStatus_(msg, '#fbbf24');
        if (!silent) {
          fbLog('⚠️ Not signed in to Firebase Auth — falling back to Sheet data.');
          if (typeof showToast === 'function') showToast('Firestore not signed in — loaded Sheet data instead.', true);
        }
        if (!skipFallback && typeof syncFromSheet === 'function') syncFromSheet(false);
        return false;
      }
      try {
        const t0 = performance.now();
        let firstErr = null;
        const snaps = await Promise.all([
          ...MAGB_FB_CORE_COLS.map((c) => window.magbDb.collection(c).get().catch((err) => { if (!firstErr) firstErr = err; console.warn('FB load failed for ' + c + ':', err); return null; })),
          window.magbDb.collection('meta').doc('appConfig').get().catch((err) => { if (!firstErr) firstErr = err; console.warn('FB load failed for meta/appConfig:', err); return null; })
        ]);
        let total = 0;
        const pendingCols = {};
        for (let i = 0; i < MAGB_FB_CORE_COLS.length; i++) {
          if (!snaps[i]) continue;
          const colName = MAGB_FB_CORE_COLS[i];
          const rawRows = snaps[i].docs.map((d) => { const data = d.data() || {}; try { Object.defineProperty(data, '_docId', { value: d.id, enumerable: false, configurable: true }); } catch (_e) {} return data; });
          const rows = (typeof window.magbFilterTombstones === 'function') ? window.magbFilterTombstones(colName, rawRows) : rawRows;
          pendingCols[colName] = rows;
          total += rows.length;
        }
        if (total > 0) {
          Object.keys(pendingCols).forEach((colName) => {
            const rows = pendingCols[colName];
            state[colName] = rows;
            if (colName === 'storageLocations') {
              const locs = rows.map((x) => String(x['Location Name'] || '').trim()).filter((n) => n && n !== '__ADD_NEW__');
              state.locations = Array.from(new Set(locs)).sort((a, b) => a.localeCompare(b));
            }
          });
        }
        if (total === 0) {
          const eCode = String((firstErr && firstErr.code) || '').toLowerCase();
          const eMsg = String((firstErr && firstErr.message) || '').toLowerCase();
          let reason = 'not signed in';
          if (eCode.includes('permission') || eMsg.includes('permission')) reason = 'permission denied';
          else if (eCode.includes('unavailable') || eCode.includes('network') || eMsg.includes('network') || eMsg.includes('offline')) reason = 'network error';
          else if (firstErr) reason = eCode || 'read failed';
          else reason = 'empty response';
          const msg = `Firestore: Disconnected — ${reason} (using Sheet data)`;
          setV2FbStatus_(msg, '#fbbf24');
          if (!silent) {
            fbLog('⚠️ Firestore returned 0 docs — falling back to Sheet data.');
            if (typeof showToast === 'function') showToast('Firestore returned no data — loaded Sheet data instead.', true);
          }
          if (!skipFallback && typeof syncFromSheet === 'function') syncFromSheet(false);
          return false;
        }
        const metaDoc = snaps[MAGB_FB_CORE_COLS.length];
        if (metaDoc && metaDoc.exists) {
          const meta = metaDoc.data() || {};
          if (meta.headers && Object.keys(meta.headers).length) state.headers = meta.headers;
          if (meta.dropdowns && Object.keys(meta.dropdowns).length) state.dropdowns = meta.dropdowns;
          if (Array.isArray(meta.locations) && meta.locations.length) state.locations = meta.locations;
          if (meta.rsvps) { state.rsvps = meta.rsvps; window.__magbExecRsvpsLoaded = true; }
        }
        const ms = Math.round(performance.now() - t0);
        window.__magbExecFbHydrating = false;
        window.__magbExecLiveHydrated = true;
        window.__magbLastFbDocCount = total;
        setV2FbStatus_(`Firestore: Connected (${total} docs)`, '#a3e635');
        if (typeof saveState === 'function') saveState();
        if (typeof refreshDatalists === 'function') refreshDatalists();
        if (typeof populateYearSelect === 'function') populateYearSelect();
        if (typeof renderAllPanels === 'function') renderAllPanels();
        else if (typeof render === 'function') render();
        else if (typeof renderAll === 'function') renderAll();
        if (typeof renderExecTasks === 'function') renderExecTasks();
        if (typeof populateTaskDropdowns === 'function') populateTaskDropdowns();
        // v2.2.149: Hydrate secondary Treasury/vendor/auction collections immediately after first paint
        window.magbSecondaryLoadedPromise = new Promise((resolve) => {
          setTimeout(async () => {
            try {
              const secSnaps = await Promise.all(
                MAGB_FB_SECONDARY_COLS.map((c) => window.magbDb.collection(c).get().catch((err) => { console.warn('FB secondary load failed for ' + c + ':', err); return null; }))
              );
              let secTotal = 0;
              for (let i = 0; i < MAGB_FB_SECONDARY_COLS.length; i++) {
                if (!secSnaps[i]) continue;
                const colName = MAGB_FB_SECONDARY_COLS[i];
                const rawRows = secSnaps[i].docs.map((d) => { const data = d.data() || {}; try { Object.defineProperty(data, '_docId', { value: d.id, enumerable: false, configurable: true }); } catch (_e) {} return data; });
                const rows = (typeof window.magbFilterTombstones === 'function') ? window.magbFilterTombstones(colName, rawRows) : rawRows;
                state[colName] = rows;
                secTotal += rows.length;
              }
              window.__magbLastFbDocCount = total + secTotal;
              setV2FbStatus_(`Firestore: Connected (${total + secTotal} docs)`, '#a3e635');
              if (typeof saveState === 'function') saveState();
              if (typeof renderAllPanels === 'function') renderAllPanels();
              else if (typeof render === 'function') render();
              resolve(secTotal);
            } catch (secErr) {
              console.warn('FB secondary hydration error:', secErr);
              resolve(0);
            }
          }, 0);
        });
        if (!silent) {
          fbLog(`⚡ Core ready from Firestore (${total} docs) in ${ms} ms (secondary loading in background)...`, false);
          if (typeof showToast === 'function') showToast(`⚡ Loaded ${total} core records in ${ms} ms!`);
        }
        return true;
      } catch (err) {
        const msg = 'Firestore: Disconnected — using Sheet data';
        setV2FbStatus_(msg, '#f87171');
        if (!silent) {
          fbLog(`❌ Load error: ${err && err.message ? err.message : String(err)}`);
          if (typeof showToast === 'function') showToast('Firestore reload failed — loaded Sheet data instead.', true);
        }
        window.__magbExecFbHydrating = false;
        if (!skipFallback && typeof syncFromSheet === 'function') syncFromSheet(false);
        return false;
      }
    };

    window.magbV2ReloadFirestore = async function magbV2ReloadFirestore(btn) {
      const target = btn || document.getElementById('v2-btn-fb-reload');
      const prevText = target ? target.textContent : '🔄 Reload Firestore';
      if (target) {
        target.disabled = true;
        target.textContent = '⏳ Reloading...';
      }
      setV2FbStatus_('Firestore: Reloading...', '#fbbf24');
      try {
        const curUser = (window.magbAuth && window.magbAuth.currentUser) || null;
        const ok = await window.magbLoadFromFirestore({ silent: false, user: curUser });
        if (ok && window.magbSecondaryLoadedPromise) {
          await window.magbSecondaryLoadedPromise;
        }
        return ok;
      } catch (err) {
        console.error('magbV2ReloadFirestore error:', err);
        setV2FbStatus_('Firestore: Reload failed — ' + (err && err.message ? err.message : String(err)), '#f87171');
        if (typeof showToast === 'function') showToast('Firestore reload failed.', true);
        return false;
      } finally {
        if (target) {
          target.disabled = false;
          target.textContent = prevText || '🔄 Reload Firestore';
        }
      }
    };

    window.magbV2SignInFirestore = async function magbV2SignInFirestore(btn) {
      const target = btn || document.getElementById('v2-btn-fb-signin');
      const prevText = target ? target.textContent : '🔐 Sign In to Firestore';
      if (!window.magbAuth || typeof firebase === 'undefined' || !firebase.auth || !firebase.auth.GoogleAuthProvider) {
        setV2FbStatus_('Firestore: Disconnected — auth SDK unavailable (using Sheet data)', '#f87171');
        if (typeof showToast === 'function') showToast('Firebase Auth SDK not ready.', true);
        return false;
      }
      if (target) { target.disabled = true; target.textContent = '⏳ Signing in...'; }
      setV2FbStatus_('Firestore: Signing in...', '#fbbf24');
      try {
        const provider = new firebase.auth.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        const res = await window.magbAuth.signInWithPopup(provider);
        if (res && res.user) {
          updateFbAuthUI(res.user);
          await window.magbLoadFromFirestore({ silent: false, user: res.user });
          if (typeof populateTaskDropdowns === 'function') populateTaskDropdowns();
          return true;
        }
        return false;
      } catch (err) {
        const code = String((err && err.code) || '');
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          try {
            const provider = new firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            setV2FbStatus_('Firestore: Redirecting to Google Sign-In...', '#fbbf24');
            await window.magbAuth.signInWithRedirect(provider);
            return true;
          } catch (rErr) {
            const rMsg = 'Firestore: Disconnected — redirect failed (using Sheet data)';
            setV2FbStatus_(rMsg, '#f87171');
            if (typeof showToast === 'function') showToast('Firestore sign-in failed: ' + (rErr && rErr.message || rErr), true);
            return false;
          }
        }
        const reason = code === 'auth/popup-closed-by-user' ? 'sign-in cancelled' : (code === 'auth/network-request-failed' ? 'network error' : (code || 'sign-in failed'));
        setV2FbStatus_(`Firestore: Disconnected — ${reason} (using Sheet data)`, '#f87171');
        if (typeof showToast === 'function') showToast('Firestore sign-in failed: ' + reason, true);
        return false;
      } finally {
        if (target) { target.disabled = false; target.textContent = prevText || '🔐 Sign In to Firestore'; }
      }
    };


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
