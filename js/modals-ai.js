    // === v2.2.136 AI TIMEOUT & LOCAL INQUIRY FALLBACK HELPERS ===
    async function runAiActionWithTimeout(body, timeoutMs) {
      const limit = Number(timeoutMs) || 18000;
      const controller = (typeof AbortController === 'function') ? new AbortController() : null;
      let timer = null;
      try {
        const aiPromise = postSheetAction(body, controller ? { signal: controller.signal } : undefined);
        const timeoutPromise = new Promise((_, reject) => {
          timer = setTimeout(() => {
            if (controller) { try { controller.abort(); } catch (_ae) {} }
            const err = new Error(`AI request timed out after ${Math.round(limit / 1000)}s.`);
            err.isTimeout = true;
            reject(err);
          }, limit);
        });
        return await Promise.race([aiPromise, timeoutPromise]);
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    function extractInquiryFieldsLocal(rawText) {
      const txt = String(rawText || '').trim();
      if (!txt) return {};
      const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const out = {};

      const emailMatch = txt.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (emailMatch) out.contactEmail = emailMatch[0];

      const phoneMatch = txt.match(/(?:\+?1[\s.-]?)?(?:\(?\d{3}\)?[\s.-]*)\d{3}[\s.-]*\d{4}/);
      if (phoneMatch) out.contactPhone = phoneMatch[0].trim();

      const isoDates = txt.match(/\b(20\d{2}-\d{2}-\d{2})\b/g);
      if (isoDates && isoDates.length) {
        out.startDate = isoDates[0];
        if (isoDates.length > 1) out.endDate = isoDates[1];
      } else {
        const slashDate = txt.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
        if (slashDate) {
          out.startDate = `${slashDate[3]}-${slashDate[1].padStart(2, '0')}-${slashDate[2].padStart(2, '0')}`;
        } else {
          const monthMap = { jan:'01', january:'01', feb:'02', february:'02', mar:'03', march:'03', apr:'04', april:'04', may:'05', jun:'06', june:'06', jul:'07', july:'07', aug:'08', august:'08', sep:'09', sept:'09', september:'09', oct:'10', october:'10', nov:'11', november:'11', dec:'12', december:'12' };
          const textDate = txt.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d{2})\b/i);
          if (textDate) {
            const mo = monthMap[textDate[1].toLowerCase()];
            if (mo) out.startDate = `${textDate[3]}-${mo}-${textDate[2].padStart(2, '0')}`;
          }
        }
      }

      const cityState = txt.match(/\b([A-Za-z][A-Za-z .'-]{1,28}),\s*(MA|NH|RI|CT|ME|VT|NY)\b/);
      if (cityState) {
        out.city = cityState[1].trim();
        out.state = cityState[2].toUpperCase();
      }

      const streetLine = lines.find((l) => /^\d{1,6}\s+[A-Za-z0-9.'\s-]+\b(st|street|ave|avenue|rd|road|blvd|boulevard|dr|drive|ln|lane|way|ct|court|pl|place|pkwy|parkway|sq|square|hwy)\b/i.test(l));
      if (streetLine) out.streetAddress = streetLine;

      const specificVenueRe = /\b(commons|center|centre|hall|library|school|museum|park|theater|theatre|arena|hotel|church|plaza|bldg|building|fairgrounds|armory|pavilion|auditorium|convention)\b/i;
      const baseVenueRe = /\b(afb|base)\b/i;
      const venueLine = lines.find((l) => specificVenueRe.test(l) && l !== streetLine) || lines.find((l) => baseVenueRe.test(l) && l !== streetLine);
      if (venueLine) out.venue = venueLine;

      out.notes = txt.length > 600 ? txt.slice(0, 600) : txt;
      return out;
    }

    function applyInquiryFieldsToForm(fieldsDiv, f) {
      if (!fieldsDiv || !f) return 0;
      let filled = 0;
      const setF = (col, v) => {
        if (!v) return;
        const el = fieldsDiv.querySelector(`[data-col="${col}"]`);
        if (!el) return;
        if (el.tagName === 'SELECT') {
          const opt = Array.from(el.options).find((o) => o.value.toLowerCase() === String(v).toLowerCase());
          if (opt) { el.value = opt.value; filled++; }
        } else {
          el.value = v;
          filled++;
        }
      };
      setF('Event Name', f.eventName);
      setF('Event Date Start', f.startDate);
      setF('Event Date End', f.endDate || f.startDate);
      setF('Venue', f.venue);
      setF('Street Address', f.streetAddress);
      setF('City', f.city);
      setF('State', f.state);
      setF('Event Type', f.eventType);
      setF('Estimated Fee / Donation', f.estFee);
      setF('Organizer / Contact', f.contactName);
      setF('Contact Email', f.contactEmail);
      setF('Contact Phone', f.contactPhone);
      setF('Notes', f.notes);
      return filled;
    }

// === v2.2.136 MEMBER ALIAS RESOLUTION (Stephanie Smith -> Stephanie Silva) ===
window.MAGB_MEMBER_ALIASES = window.MAGB_MEMBER_ALIASES || [
  { names: ['stephanie smith'], emails: ['stephaniekeaysmith@gmail.com'], canonicalName: 'Stephanie Silva', canonicalMemberId: 'MEM-007' }
];

// === v2.2.136 SAFE AUTO-MERGE OF DUPLICATE MANUAL DUES ROWS ===
window.magbExtractZeffyTxnId = function(row) {
  if (!row) return '';
  const direct = String(row['Zeffy Payment ID'] || '').trim();
  if (direct) return direct;
  const notes = String(row['Notes'] || '');
  const m = notes.match(/(?:zeffy:|txn_)[A-Za-z0-9_-]+/i);
  return m ? m[0].replace(/^zeffy:/i, '') : '';
};
window.magbFindMergeableManualDues = function(zeffyRow, targetMemberName) {
  if (!zeffyRow || !Array.isArray(state.dues)) return null;
  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const toAmt = (v) => parseFloat(String(v || 0).replace(/[^0-9.-]/g, '')) || 0;
  const zId = String(zeffyRow['Dues ID'] || '').trim();
  const zYr = String(zeffyRow['Dues Year'] || (typeof CURRENT_YEAR !== 'undefined' ? CURRENT_YEAR : new Date().getFullYear())).trim();
  const zAmt = toAmt(zeffyRow['Amount']);
  if (zAmt <= 0) return null;
  const zEmail = norm(zeffyRow['Payer Email']);
  const zMem = norm(targetMemberName || zeffyRow['Member Name']);
  const zTxn = window.magbExtractZeffyTxnId(zeffyRow);
  const memObj = (state.members || []).find((mm) => norm(mm['Full Name']) === zMem);
  const zMemId = memObj ? String(memObj['Member ID'] || '').trim() : '';

  return (state.dues || []).find((cand) => {
    const cId = String(cand['Dues ID'] || '').trim();
    if (!cId || cId === zId) return false;
    if (String(cand['Match Status'] || '').trim().toLowerCase() !== 'matched') return false;
    const cYr = String(cand['Dues Year'] || zYr).trim();
    if (cYr && zYr && cYr !== zYr) return false;
    const cAmt = toAmt(cand['Amount']);
    if (Math.abs(cAmt - zAmt) > 0.01) return false;
    // Never auto-merge two genuinely different Zeffy transactions!
    const cTxn = window.magbExtractZeffyTxnId(cand);
    if (zTxn && cTxn && zTxn !== cTxn) return false;
    if (cTxn && !zTxn && /^DUE-AI-/i.test(cId)) return false;
    if (/^DUE-AI-/i.test(cId) && cTxn) return false;
    const cMem = norm(cand['Member Name']);
    const cEmail = norm(cand['Payer Email']);
    const cMemId = String(cand['Member ID'] || '').trim();
    const sameMember = (zMem && cMem && zMem === cMem) || (zMemId && cMemId && zMemId === cMemId) || (zEmail && cEmail && zEmail === cEmail);
    return sameMember;
  }) || null;
};
window.magbMergeDuplicateManualDues = function(zeffyRow, targetMemberName) {
  const dup = window.magbFindMergeableManualDues(zeffyRow, targetMemberName);
  if (!dup) return { merged: false, mergedId: '' };
  const dupId = String(dup['Dues ID'] || '').trim();
  const dupNotes = String(dup['Notes'] || '').trim();
  const curNotes = String(zeffyRow['Notes'] || '').trim();
  const tag = `Merged duplicate manual row ${dupId}`;
  const extra = (dupNotes && dupNotes !== 'Logged from Executive Portal' && !curNotes.includes(dupNotes)) ? ` (${dupNotes})` : '';
  if (!curNotes.includes(tag)) {
    zeffyRow['Notes'] = (curNotes ? curNotes + ' | ' : '') + tag + extra;
  }
  const idx = state.dues.indexOf(dup);
  if (idx !== -1) state.dues.splice(idx, 1);
  if (typeof postSheetAction === 'function') {
    postSheetAction({
      action: 'deleteRow',
      sheetName: 'Membership Dues',
      rowIndex: dup._row || null,
      idField: 'Dues ID',
      idValue: dupId,
      rowObj: dup
    });
  }
  return { merged: true, mergedId: dupId, mergedAmt: dup['Amount'], mergedDate: dup['Payment Date'] };
};

window.magbResolveMemberAlias = function(name, email) {
  const n = String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const e = String(email || '').trim().toLowerCase();
  const list = window.MAGB_MEMBER_ALIASES || [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if ((n && a.names.includes(n)) || (e && a.emails.includes(e))) return a;
  }
  return null;
};

    function getDropdownConfig(bucket, colName, existing = null) {
      const dd = state.dropdowns || {};
      const evNames = Array.from(new Set((state.events || []).map((e) => String(e['Event Name'] || '').trim()).filter(Boolean)));
      const charityNames = Array.from(new Set((state.charities || []).map((c) => String(c['Charity Name'] || '').trim()).filter(Boolean))).sort();
      const coreMemberNames = Array.from(new Set((state.members || []).filter((m) => {
        const st = String(m['Status'] || '').toLowerCase();
        const mt = String(m['Membership'] || '').trim().toLowerCase();
        return (mt === 'executive' || mt === 'member') && st !== 'inactive' && st !== 'former' && st !== 'removed' && st !== 'disgraced';
      }).map((m) => String(m['Full Name'] || '').trim()).filter(Boolean))).sort();
      const merchVendorNames = Array.from(new Set(
        (state.vendors || []).map((v) => String(v['Vendor / Store Name'] || '').trim()).filter(Boolean)
      )).sort();
      const vendorNames = Array.from(new Set([
        ...merchVendorNames,
        ...(state.expenses || []).map((e) => String(e['Vendor / Payee'] || '').trim()).filter((n) => n && !/^check\s*#?\d+/i.test(n))
      ])).sort();

      if (colName === 'Storage Location') return { key: '__locations__', options: state.locations };
      if (colName === 'SONY Approved') return { key: null, options: ['Yes', 'No', 'Pending'] };
      if (colName === 'Lead Coordinator' || colName === 'Co-Coordinator' || colName === 'Primary Handler' || colName === 'Owner') {
        return { key: null, options: coreMemberNames };
      }
      if (colName === 'Sponsoring Member' || colName === 'Member Name') {
        return { key: null, options: coreMemberNames };
      }
      if (colName === 'Target Show' || colName === 'Linked Event' || colName === 'Assigned Event') {
        return { key: null, options: evNames };
      }
      if (colName === 'Associated Event') {
        return { key: null, options: ['General / Unassigned', ...evNames] };
      }
      if (colName === 'Event Name' && bucket !== 'events' && bucket !== 'intake') {
        return { key: null, options: ['General / Unassigned', ...evNames] };
      }
      if (colName === 'Charity Recipient') {
        return { key: null, options: charityNames };
      }
      if (colName === 'Charity') {
        return { key: null, options: charityNames };
      }
      if (colName === 'Vendor / Store') {
        return { key: 'merchVendors', options: merchVendorNames };
      }
      if (bucket === 'donations') {
        if (colName === 'Donation Method') {
          const baseMethods = (typeof getDonationMethodOptions === 'function')
            ? getDonationMethodOptions()
            : ['Cash', 'Zeffy / Online', 'Appearance Fee', 'Etsy', 'Check', 'Corporate Matching', 'Other'];
          return { key: 'donationMethods', options: baseMethods };
        }
        if (colName === 'Designation') {
          const baseDes = Array.from(new Set([...(dd.donationDesignations || ['General Fund', 'Charity / Disbursement', 'Equipment & Props', 'Event Appearance']), ...charityNames]));
          return { key: 'donationDesignations', options: baseDes };
        }
      }
      const cleanPayMethods = (dd.paymentMethods || []).filter((m) => String(m || '').trim().toLowerCase() !== 'zombie leader link');
      if (bucket === 'disbursements') {
        if (colName === 'Disbursement Method') {
          const disbMethods = Array.from(new Set([...cleanPayMethods, 'Zombie Leader Link']));
          return { key: 'disbursementMethods', options: disbMethods };
        }
      }
      if (bucket === 'deposits') {
        if (colName === 'Channel') {
          return { key: 'depositChannels', options: dd.depositChannels || ['Zeffy / Website', 'Corporate Matching', 'Cash / Check Deposit', 'Fundraiser', 'Etsy', 'PayPal', 'Zelle', 'Appearance / EFT', 'Merchant Return', 'Other'] };
        }
        if (colName === 'Payment Method') return { key: 'paymentMethods', options: cleanPayMethods };
        if (colName === 'Year') return { key: 'years', options: (dd.years || [String(Number(CURRENT_YEAR) - 1), CURRENT_YEAR, NEXT_YEAR]) };
      }
      if (bucket === 'events') {
        if (colName === 'Status') return { key: 'eventStatuses', options: dd.eventStatuses };
        if (colName === 'Event Type') return { key: 'eventTypes', options: Array.from(new Set([...(dd.eventTypes || []), 'Public Event', 'Meeting'])) };
        if (colName === 'Meeting Audience') return { key: null, options: ['Exec Only', 'All Members'] };
        if (colName === 'Year') return { key: 'years', options: (dd.years || [String(Number(CURRENT_YEAR) - 1), CURRENT_YEAR, NEXT_YEAR]) };
        if (colName === 'Cashbox') return { key: null, options: ['Cashbox 1', 'Cashbox 2', 'None'] };
        if (colName === 'Appearance Paid?') return { key: null, options: dd.yesNo };
        if (colName === 'State') return { key: 'states', options: dd.states };
      }
      if (bucket === 'inventory') {
        if (colName === 'Category') {
          if (existing && typeof isSlimeLabItem === 'function' && isSlimeLabItem(existing)) {
            return { key: 'slimeLabCategories', options: typeof getSlimeLabCategories === 'function' ? getSlimeLabCategories() : (dd.slimeLabCategories || []) };
          }
          return { key: 'merchCategories', options: typeof getMerchCategories === 'function' ? getMerchCategories() : (dd.merchCategories || dd.itemCategories || []) };
        }
        if (colName === 'Inventory Type') return { key: 'inventoryTypes', options: dd.inventoryTypes };
      }
      if (bucket === 'raffles' || bucket === 'baskets' || bucket === 'auctions') {
        if (colName === 'Category') return { key: 'raffleCategories', options: typeof getRaffleCategories === 'function' ? getRaffleCategories() : (dd.raffleCategories || dd.itemCategories || []) };
        if (colName === 'Ticket Tier') return { key: 'ticketTiers', options: dd.ticketTiers };
        if (colName === 'Status') return { key: 'raffleStatuses', options: dd.raffleStatuses };
      }
      if (bucket === 'expenses') {
        if (colName === 'Category') {
          const hasSavedExp = Array.isArray(dd.expenseCategories) && dd.expenseCategories.length > 0;
          const expBase = hasSavedExp ? dd.expenseCategories : (DEFAULT_DROPDOWNS.expenseCategories || []);
          const expLive = (state.expenses || []).map((e) => String(e['Category'] || '').trim()).filter(Boolean);
          return { key: 'expenseCategories', options: Array.from(new Set([...expBase, ...expLive])).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })) };
        }
        if (colName === 'Payment Method') return { key: 'paymentMethods', options: cleanPayMethods };
        if (colName === 'Vendor / Payee') return { key: 'expenseVendors', options: vendorNames };
        if (colName === 'Linked Event / Project') {
          const projTags = (state.projects || []).map((pr) => String(pr['Task'] || '').trim()).filter(Boolean).map((t) => `Project: ${t}`);
          const evTags = evNames.map((n) => `Event: ${n}`);
          return { key: null, options: [...evTags, ...projTags, 'General Operating', 'Recurring / Annual'] };
        }
      }
      if (bucket === 'members') {
        if (colName === 'Status') return { key: 'memberStatuses', options: dd.memberStatuses };
        if (colName === 'Membership') return { key: 'memberships', options: dd.memberships };
        if (colName === 'Operational Role') return { key: 'operationalRoles', options: dd.operationalRoles };
        if (colName === 'State') return { key: 'states', options: dd.states };
      }
      if (bucket === 'docs' && colName === 'Category') {
        const cats = Array.from(new Set([
          ...((dd && dd.docCategories) || ['Agenda & Operations', 'Financial', 'Executive Responsibilities', 'Procedural Documents', 'Other']),
          ...(state.docs || []).map((d) => String(d['Category'] || d.category || '').trim()).filter(Boolean)
        ]));
        return { key: 'docCategories', options: cats };
      }
      if (bucket === 'docs' && colName === 'Share with Members') {
        return { key: null, options: ['Yes', 'No'] };
      }
      if (bucket === 'invoices') {
        if (colName === 'Status') return { key: null, options: ['Draft', 'Sent', 'Paid', 'Void'] };
      }
      if (bucket === 'dues') {
        if (colName === 'Payment Method') return { key: 'paymentMethods', options: ['Zeffy', ...(dd.paymentMethods || [])] };
        if (colName === 'Match Status') return { key: null, options: ['Matched', 'Unmatched'] };
      }
      if (bucket === 'intake') {
        if (colName === 'Event Type') return { key: 'eventTypes', options: dd.eventTypes };
        if (colName === 'Stage') return { key: 'intakeStages', options: dd.intakeStages || ['Wish List', 'New Request', 'Gathering Details', 'Availability Check', 'Contract / Invoice', 'Ready to Book', 'Promoted', 'Declined'] };
        if (colName === 'Reminder Lead') return { key: null, options: ['None', '1 month early', '2 months early', '3 months early', '4 months early', '6 months early'] };
        if (colName === 'Reminder Sent') return { key: null, options: ['No', 'Yes'] };
      }
      if (bucket === 'projects') {
        if (colName === 'Funding Decision') return { key: 'fundingDecisions', options: dd.fundingDecisions || ['Approved / Pursue', 'Under Review', 'On Hold / Back Burner', 'Funded / Complete'] };
        if (colName === 'Priority') return { key: null, options: PROJ_SEED.priorities };
        if (colName === 'Status') return { key: null, options: PROJ_SEED.statuses };
        if (colName === 'Help Wanted') return { key: null, options: PROJ_SEED.helpOpts };
        if (colName === 'Location') return { key: '__locations__', options: state.locations };
      }
      if (bucket === 'polls') {
        if (colName === 'Status') return { key: null, options: ['Open', 'Closed'] };
      }
      if (bucket === 'props') {
        if (colName === 'Category') {
          const propCats = Array.from(new Set([
            ...((dd && dd.propCategories) || ['Signage', 'Booth Exhibit', 'Prop', 'Banner', 'Electronics / A/V', 'Table / Canopy', 'Interactive / Game', 'Other']),
            ...(state.props || []).map((p) => String(p['Category'] || '').trim()).filter(Boolean)
          ])).sort((a, b) => a.localeCompare(b));
          return { key: 'propCategories', options: propCats };
        }
        if (colName === 'Operational Condition') return { key: null, options: ['Excellent', 'Good', 'Needs Repair'] };
      }
      if (bucket === 'members' && colName === 'Interview Decision') {
        return { key: null, options: ['Approve', 'Hold', 'Decline'] };
      }
      return null;
    }

    function magbStripInterviewPII(rawText, memberRec) {
      let out = String(rawText || '');
      out = out.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]');
      out = out.replace(/\b\d{1,5}\s+[A-Za-z0-9.'-]+\s+(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Boulevard|Ln|Lane|Dr|Drive|Ct|Court|Way|Pl|Place|Pkwy|Parkway|Hwy|Highway)\b\.?/gi, '[address]');
      out = out.replace(/\b\d{5}(?:-\d{4})?\b/g, '[zip]');
      out = out.replace(/(?<!\d)(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)/g, '[phone]');
      out = out.replace(/@[a-z0-9._-]{2,}/gi, '[handle]');
      const stripVals = [];
      if (memberRec && typeof memberRec === 'object') {
        ['Full Name', 'Email Address', 'Secondary Email', 'Phone Number', 'Street Address', 'Discord Name', 'Interviewer'].forEach((k) => {
          const v = String(memberRec[k] || '').trim();
          if (v && v.length >= 2) stripVals.push(v);
          if (k === 'Full Name' && v) {
            v.split(/\s+/).forEach((part) => { if (part.length >= 2) stripVals.push(part); });
          }
        });
      }
      stripVals.sort((a, b) => b.length - a.length).forEach((v) => {
        const escRe = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp('\\b' + escRe + '\\b', 'gi'), '[redacted]');
      });
      return out.replace(/\s+/g, ' ').trim();
    }

    function openPhotoModal(title, src) {
      document.getElementById('photo-modal-title').textContent = title || 'Item Photo';
      document.getElementById('photo-modal-img').src = src;
      document.getElementById('photo-modal').classList.remove('hidden');
    }

    function compressImageFile(file, maxDim = 1024) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
          const img = new Image();
          img.onerror = reject;
          img.onload = () => {
            let w = img.width, h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
              else { w = Math.round(w * maxDim / h); h = maxDim; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    function bumpDateYear(iso) {
      const s = String(iso || '').trim();
      const m = s.match(/^(\d{4})(-\d{2}-\d{2})$/);
      if (!m) return s;
      return String(parseInt(m[1], 10) + 1) + m[2];
    }

    function rollEventToWishList(index) {
      const evt = state.events[index];
      if (!evt) return;
      const nextDate = bumpDateYear(evt['Start Date'] || '');
      const wl = {
        'Intake ID': 'INT-' + String((state.intake || []).length + 1).padStart(3, '0'),
        'Event Name': evt['Event Name'] || 'Returning Event',
        'Proposed Date': nextDate,
        'Organizer / Contact': evt['Event Contact Name'] || '',
        'Contact Email': evt['Event Contact Email'] || '',
        'Contact Phone': evt['Event Contact Phone'] || '',
        'Location / Venue': evt['Venue'] || evt['Location'] || '',
        'Event Type': evt['Event Type'] || '',
        'Estimated Fee / Donation': evt['Appearance Fee'] || '0',
        'Lead Coordinator': evt['Lead Coordinator'] || '',
        'Stage': 'Wish List',
        'Approval Checklist': '',
        'Notes': evt['Notes'] || '',
        'Target Event ID': '',
        'Reminder Lead': '2 months early',
        'Reminder Sent': 'No'
      };
      state.intake.unshift(wl);
      saveState();
      postSheetAction({ action: 'upsertRow', sheetName: 'Event Intake', rowIndex: null, rowObj: wl });
      showToast(`Rolled "${wl['Event Name']}" to Wish List (${nextDate || 'TBD'}) with 2-month reminder!`);
      switchEventSubTab('intake');
      const wlFilter = document.querySelector('[data-intake-filter="wishlist"]');
      if (wlFilter) wlFilter.click();
    }

    function nextUniqueEventId() {
      let maxNum = 0;
      const existing = new Set();
      (state.events || []).forEach((ev) => {
        const id = String(ev['Event ID'] || '').trim();
        if (id) existing.add(id.toUpperCase());
        const m = id.match(/EVT-(\d+)/i);
        if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10) || 0);
      });
      let candidate = '';
      do {
        maxNum += 1;
        candidate = 'EVT-' + String(maxNum).padStart(3, '0');
      } while (existing.has(candidate));
      return candidate;
    }

    function openCopyEventModal(index) {
      const src = state.events[index];
      if (!src) return;
      openRecordModal('events', -1);
      document.getElementById('record-modal-title').textContent = 'Copy Event (New Version)';
      const bumpedStart = bumpDateYear(src['Start Date']);
      const bumpedEnd = bumpDateYear(src['End Date']);
      const yrStr = String(src['Year'] || (String(src['Start Date'] || '').match(/(\d{4})/) || [])[1] || new Date().getFullYear());
      const nextFy = yrStr.replace(/(\d{4})/g, (y) => String(parseInt(y, 10) + 1));
      const newEventId = nextUniqueEventId();
      const origName = String(src['Event Name'] || 'Event').trim();
      const targetYr = (nextFy.match(/(\d{4})/) || [])[1] || '';
      const newName = targetYr
        ? (/\b20\d{2}\b/.test(origName) ? origName.replace(/\b20\d{2}\b/, targetYr) : `${origName} ${targetYr}`)
        : `${origName} (Copy)`;
      const copyMap = {
        ...src,
        'Event ID': newEventId,
        'Event Name': newName,
        'Start Date': bumpedStart,
        'End Date': bumpedEnd,
        'Year': nextFy,
        'Status': 'Tentative',
        'Cashbox': '',
        'Starting Cash': '0',
        'Cash Collected': '0',
        'Total Cash': '0',
        'Digital Donations': '0',
        'Appearance Fee': '0',
        'Appearance Paid?': '',
        'Checklist': '',
        'Contract URL': ''
      };
      delete copyMap._row;
      document.querySelectorAll('#record-fields [data-col]').forEach((el) => {
        const col = el.dataset.col;
        if (copyMap[col] !== undefined) el.value = copyMap[col];
      });
      const feeInp = document.querySelector('#record-fields [data-col="Appearance Fee"]');
      if (feeInp) feeInp.dispatchEvent(new Event('input'));
      showToast(`Copied as "${newName}" (${newEventId}) — adjust date & click Save Changes!`);
    }

    function openRecordModal(bucket, index, prefillObj = null) {
      if (bucket === 'events') {
        const existingCols = Array.isArray(state.headers.events) ? state.headers.events : [];
        const copy = existingCols.slice();
        if (!copy.includes('Crew Needed')) {
          const stIdx = copy.indexOf('Status');
          if (stIdx >= 0) copy.splice(stIdx + 1, 0, 'Crew Needed');
          else copy.push('Crew Needed');
        }
        if (!copy.includes('Gauge Interest')) {
          const cnIdx = copy.indexOf('Crew Needed');
          if (cnIdx >= 0) copy.splice(cnIdx + 1, 0, 'Gauge Interest');
          else copy.push('Gauge Interest');
        }
        ['Meeting Audience', 'Meet Link', 'Agenda URL', 'Meeting Notes', 'Calendar Event ID'].forEach((c) => {
          if (!copy.includes(c)) copy.push(c);
        });
        state.headers.events = copy;
      }
      if (bucket === 'storageLocations') {
        const base = ['Location ID', 'Location Name', 'Address', 'Contact / Handler', 'Notes'];
        const existingCols = Array.isArray(state.headers.storageLocations) ? state.headers.storageLocations : [];
        state.headers.storageLocations = Array.from(new Set([...base, ...existingCols]));
      }
      if (bucket === 'props') {
        const copy = (Array.isArray(state.headers.props) ? state.headers.props : []).slice();
        if (!copy.includes('Quantity')) {
          const catIdx = copy.indexOf('Category');
          if (catIdx >= 0) copy.splice(catIdx + 1, 0, 'Quantity');
          else copy.push('Quantity');
        }
        state.headers.props = copy;
      }
      if (bucket === 'members') {
        const copy = (Array.isArray(state.headers.members) ? state.headers.members : []).slice();
        ['Interviewer', 'Interview Date', 'Interview Notes', 'Interview Decision'].forEach((col) => {
          if (!copy.includes(col)) copy.push(col);
        });
        state.headers.members = copy;
      }
      const headers = state.headers[bucket];
      const hasIdx = index !== null && index !== undefined && index >= 0;
      const existing = hasIdx ? state[bucket][index] : prefillObj;
      modalCtx = { bucket, index: hasIdx ? index : -1, rowNum: hasIdx && existing ? existing._row : null };

      const labels = { events: 'Event', intake: 'Event Request', dues: 'Dues Payment', donations: 'Donation', polls: 'Executive Vote', inventory: 'Merch Item', raffles: 'Raffle Item', expenses: 'Expense', members: 'Member', docs: 'Document', deposits: 'Bank Deposit', disbursements: 'Charity Disbursement', charities: 'Charity', projects: 'Project', props: 'Booth Exhibit / Prop', storageLocations: 'Storage Location', baskets: 'Raffle Basket', auctions: 'Auction Item', vendors: 'Vendor', invoices: 'Invoice' };
      const _isSlimeInv = bucket === 'inventory' && typeof isSlimeLabItem === 'function' && isSlimeLabItem(existing); const _recLabel = _isSlimeInv ? 'Slime Lab Supply' : labels[bucket]; document.getElementById('record-modal-title').textContent = hasIdx ? `Edit ${_recLabel}` : `Add ${_recLabel}`;
      document.getElementById('record-modal-subtitle').textContent = hasIdx ? 'Update the details below and click Save.' : 'Fill out the details below and click Save.';

      const fieldsDiv = document.getElementById('record-fields');
      fieldsDiv.innerHTML = '';
      if (bucket === 'intake') {
        const aiBox = document.createElement('div');
        aiBox.className = 'rounded-xl border border-sky-500/40 bg-sky-950/25 p-3 space-y-2';
        aiBox.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-sky-300">✨ Paste Inquiry Email or Social DM</span>
            <button type="button" id="btn-ai-parse-inquiry" class="px-3 py-1 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold">✨ Auto-Fill Form</button>
          </div>
          <textarea id="ai-inquiry-paste" rows="3" placeholder="Paste the organizer's email or message here to auto-fill event details..." class="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"></textarea>
        `;
        fieldsDiv.appendChild(aiBox);
        aiBox.querySelector('#btn-ai-parse-inquiry').addEventListener('click', async () => {
          const txt = aiBox.querySelector('#ai-inquiry-paste').value.trim();
          if (!txt) { showToast('Paste an inquiry email or DM first.', true); return; }
          const btn = aiBox.querySelector('#btn-ai-parse-inquiry');
          const orig = btn.textContent;
          if (!syncUrl) {
            const local = extractInquiryFieldsLocal(txt);
            const n = applyInquiryFieldsToForm(fieldsDiv, local);
            showToast(n ? `Apps Script not connected — filled ${n} field${n === 1 ? '' : 's'} locally.` : 'Connect Apps Script Sync first.', true);
            return;
          }
          btn.disabled = true; btn.textContent = '⏳ Parsing...';
          let res = null;
          let errMsg = '';
          let timedOut = false;
          try {
            res = await runAiActionWithTimeout({ action: 'aiParseInquiry', text: txt }, 18000);
          } catch (err) {
            timedOut = !!(err && err.isTimeout);
            errMsg = (err && err.message) ? err.message : 'AI parse request failed.';
          } finally {
            btn.disabled = false;
            btn.textContent = orig;
          }
          if (res && res.ok && res.fields) {
            applyInquiryFieldsToForm(fieldsDiv, res.fields);
            if (typeof playProtonPowerUp === 'function') playProtonPowerUp();
            showToast('Form auto-filled from inquiry!');
            return;
          }
          const local = extractInquiryFieldsLocal(txt);
          const n = applyInquiryFieldsToForm(fieldsDiv, local);
          const reason = timedOut ? 'AI parser timed out (18s)' : ((res && res.message) ? res.message : (errMsg || 'AI parser unavailable'));
          showToast(n ? `${reason} — filled ${n} field${n === 1 ? '' : 's'} locally.` : `${reason} — could not parse inquiry.`, true);
        });
      }

      const isFinPrimaryBucket = /^(expenses|deposits|disbursements|donations|invoices|dues)$/.test(String(bucket || ''));
      const CAT_DEFS = {
        core: {
          title: bucket === 'events' || bucket === 'intake' ? '📅 Schedule & Venue' : (bucket === 'members' ? '👤 Identity & Contact' : '📌 Core Details'),
          card: 'border-sky-500/40 bg-sky-950/20',
          hdr: 'text-sky-300 border-sky-500/30',
          lbl: 'text-sky-200/90',
          inp: 'border-sky-500/40 focus:border-sky-400',
          openByDefault: true,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        people: {
          title: '👥 People & Contact',
          card: 'border-violet-500/40 bg-violet-950/20',
          hdr: 'text-violet-300 border-violet-500/30',
          lbl: 'text-violet-200/90',
          inp: 'border-violet-500/40 focus:border-violet-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        address: {
          title: '📍 Address',
          card: 'border-slate-600/50 bg-slate-950/40',
          hdr: 'text-slate-200 border-slate-700/60',
          lbl: 'text-slate-300',
          inp: 'border-slate-600/60 focus:border-sky-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-3'
        },
        dues: {
          title: '💳 Dues',
          card: 'border-amber-500/40 bg-amber-950/20',
          hdr: 'text-amber-300 border-amber-500/30',
          lbl: 'text-amber-200/90',
          inp: 'border-amber-500/40 focus:border-amber-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        finance: {
          title: '💰 Financials',
          card: 'border-amber-500/40 bg-amber-950/20',
          hdr: 'text-amber-300 border-amber-500/30',
          lbl: 'text-amber-200/90',
          inp: 'border-amber-500/40 focus:border-amber-400',
          openByDefault: isFinPrimaryBucket,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        gear: {
          title: bucket === 'members' ? '🎒 Gear & Equipment' : '🎒 Gear & Status',
          card: 'border-emerald-500/40 bg-emerald-950/20',
          hdr: 'text-emerald-300 border-emerald-500/30',
          lbl: 'text-emerald-200/90',
          inp: 'border-emerald-500/40 focus:border-emerald-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        notes: {
          title: '📝 Links & Notes',
          card: 'border-pink-500/40 bg-pink-950/20',
          hdr: 'text-pink-300 border-pink-500/30',
          lbl: 'text-pink-200/90',
          inp: 'border-pink-500/40 focus:border-pink-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        interview: {
          title: '🕵️ Interview Notes (Exec-Only)',
          card: 'border-violet-500/45 bg-violet-950/25',
          hdr: 'text-violet-300 border-violet-500/35',
          lbl: 'text-violet-200/90',
          inp: 'border-violet-500/45 focus:border-violet-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        },
        other: {
          title: '⚙️ Other & Overrides',
          card: 'border-slate-600/50 bg-slate-950/40',
          hdr: 'text-slate-300 border-slate-700/60',
          lbl: 'text-slate-300',
          inp: 'border-slate-600/60 focus:border-sky-400',
          openByDefault: false,
          colsClass: 'grid-cols-1 sm:grid-cols-2'
        }
      };
      function getFieldCatKey(col) {
        const s = String(col || '').toLowerCase();
        if (bucket === 'members') {
          if (/^(full name|status|email address|phone number|discord name|operational role|relationship|sponsoring member)$/.test(s)) return 'core';
          if (/^(street address|town \/ city|city|state|zip code|zip)$/.test(s)) return 'address';
          if (/dues|legal \/ dues name|alias/.test(s)) return 'dues';
          if (/^(interviewer|interview date|interview notes|interview decision)$/.test(s)) return 'interview';
          if (/^(secondary email|year joined|membership)$/.test(s)) return 'other';
          if (/(gear|equipment|uniform|patch|chevron|specialty|specialization|notes)/.test(s)) return 'gear';
          return 'other';
        }
        if (bucket === 'inventory') {
          if (s === 'category' || s === 'item name') return 'core';
          if (s === 'reorder url' || s === 'vendor / store') return 'people';
          if (s === 'quantity in stock' || s === 'storage location') return 'gear';
        }
        if (/(amount|fee|cash|donation|cost|budget|price|value|paid|funding|invoice|zeffy|tax|ein)/.test(s)) return 'finance';
        if (/(coordinator|organizer|contact|full name|email|phone|discord|role|owner|lead|assigned|client|bill to|member name|payer|charity name|vendor|payee)/.test(s)) return 'people';
        if (/(notes|description|summary|purpose|url|photo|receipt|ref|contract|doc|share|sony)/.test(s)) return 'notes';
        if (/(quantity|stock|sku|storage|uniform|gear|equipment|prop|specialty|patch|chevron|dues|reorder|reminder|category|priority|help wanted)/.test(s)) return 'gear';
        return 'core';
      }
      const catGridMap = {};
      const MERCH_SECTION_TITLES = {
        people: '🏪 Vendor Information',
        gear: '📦 Storage'
      };
      Object.keys(CAT_DEFS).forEach((k) => {
        const cfg = CAT_DEFS[k];
        const title = (bucket === 'inventory' && MERCH_SECTION_TITLES[k]) ? MERCH_SECTION_TITLES[k] : cfg.title;
        if (cfg.openByDefault) {
          const sec = document.createElement('div');
          sec.className = `hidden rounded-xl border ${cfg.card} p-3.5 space-y-2.5`;
          sec.setAttribute('data-modal-sec', k);
          sec.innerHTML = `<div class="text-[11px] font-bold uppercase tracking-wider pb-1.5 border-b ${cfg.hdr}">${title}</div><div class="grid ${cfg.colsClass || 'grid-cols-1 sm:grid-cols-2'} gap-3"></div>`;
          fieldsDiv.appendChild(sec);
          catGridMap[k] = { sec, grid: sec.lastElementChild, cfg };
        } else {
          const sec = document.createElement('details');
          sec.className = `hidden rounded-xl border ${cfg.card} overflow-hidden`;
          sec.setAttribute('data-modal-sec', k);
          sec.innerHTML = `<summary class="cursor-pointer select-none px-3.5 py-2.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider ${cfg.hdr} hover:bg-white/5"><span>${title}</span><span class="text-[10px] font-semibold text-slate-400 normal-case tracking-normal">Expand ▾</span></summary><div class="p-3.5 pt-2.5 grid ${cfg.colsClass || 'grid-cols-1 sm:grid-cols-2'} gap-3"></div>`;
          fieldsDiv.appendChild(sec);
          catGridMap[k] = { sec, grid: sec.lastElementChild, cfg };
        }
      });
      let modalHeaders = [...headers];
      if (bucket === 'members') {
        const mPref = ['Full Name', 'Status', 'Email Address', 'Phone Number', 'Discord Name', 'Operational Role', 'Relationship', 'Sponsoring Member', 'Street Address', 'Town / City', 'City', 'State', 'Zip Code', 'Dues Paid', 'Legal / Dues Name (Alias)', 'Equipment & Pack', 'Notes & Specialization', 'Patch Name', 'Patch Achievement', 'Interviewer', 'Interview Date', 'Interview Decision', 'Interview Notes', 'Secondary Email', 'Year Joined', 'Membership'];
        const mSet = new Set(mPref);
        modalHeaders = [...mPref.filter((x) => modalHeaders.includes(x)), ...modalHeaders.filter((x) => !mSet.has(x))];
      } else if (bucket === 'events') {
        const prefOrder = ['Event Name', 'Start Date', 'End Date', 'Status', 'Crew Needed', 'Gauge Interest', 'Year', 'Event Type', 'Venue', 'Street Address', 'City', 'State'];
        const prefSet = new Set(prefOrder);
        modalHeaders = [...prefOrder.filter((x) => modalHeaders.includes(x)), ...modalHeaders.filter((x) => !prefSet.has(x))];
      } else if (bucket === 'intake') {
        const cleaned = modalHeaders.filter((x) => x !== 'Payment Date' && x !== 'Proposed Date' && x !== 'Event Date Start' && x !== 'Event Date End');
        const nameIdx = cleaned.indexOf('Event Name');
        cleaned.splice(nameIdx >= 0 ? nameIdx + 1 : 0, 0, 'Event Date Start', 'Event Date End');
        modalHeaders = cleaned;
      }
      const AUTO_ID_COLS = new Set(['Expense ID', 'Deposit ID', 'Donation ID', 'Dues ID', 'Invoice ID', 'Disbursement ID', 'Charity ID', 'Project ID', 'Doc ID', 'Poll ID', 'Prop ID', 'Raffle ID', 'Auction ID', 'Event ID', 'Intake ID', 'Member ID', 'Feedback ID', 'Alert ID']);
      modalHeaders.forEach((h) => {
        if (AUTO_ID_COLS.has(h)) return;
        if (bucket === 'members' && ['Active RSVPs', 'Onboarding'].includes(h)) return;
        if (bucket === 'inventory' && ['Inventory Type', 'Item SKU', 'Stock Status'].includes(h)) return;
        if (bucket === 'intake' && ['Approval Checklist', 'Target Event ID', 'Payment Date'].includes(h)) return;
        if (bucket === 'events' && ['Cashbox', 'Starting Cash', 'Cash Collected', 'Total Cash', 'Digital Donations', 'Zeffy Donations', 'Checklist', 'Location'].includes(h)) return;
        const isLockedFin = bucket === 'events' && currentRole !== 'treasurer' && ['Total Cash', 'Digital Donations', 'Appearance Fee', 'Appearance Paid?'].includes(h);
        const baseLabel = (bucket === 'events' && h === 'Appearance Fee') ? 'Est. Appearance Fee ($)' : ((bucket === 'donations' && h === 'Donation Method') ? 'Donation Type / Method' : ((bucket === 'inventory' && h === 'Status & Notes') ? 'Notes' : h));
        const labelText = isLockedFin ? `${baseLabel} (Treasurer Only)` : baseLabel;
        let val = existing ? (existing[h] || '') : '';
        if (bucket === 'intake' && h === 'Event Date Start' && !val && existing) val = existing['Proposed Date'] || existing['Start Date'] || '';
        if (bucket === 'intake' && h === 'Event Date End' && !val && existing) val = existing['End Date'] || '';
        if (h === 'SONY Approved' || (bucket === 'docs' && h === 'Share with Members')) {
          const low = String(val).trim().toLowerCase();
          if (low === 'true' || low === 'yes') val = 'Yes';
          else if (low === 'false' || low === 'no') val = 'No';
        }
        const wrap = document.createElement('div');
        if ((bucket === 'inventory' || bucket === 'raffles' || bucket === 'baskets' || bucket === 'auctions') && h === 'Category' && typeof normalizeCategoryName === 'function') { val = normalizeCategoryName(val); }
        const ddCfg = getDropdownConfig(bucket, h, existing);

        if (bucket === 'events' && h === 'Crew Needed') {
          const cnVal = String(val || '').trim();
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">Minimum Crew Needed (Optional)</label>
            <input type="number" min="0" step="1" data-col="Crew Needed" value="${escapeHtml(cnVal)}" placeholder="e.g., 6" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-lime-400" />
          `;
        } else if (bucket === 'events' && h === 'Gauge Interest') {
          const isGaugeOn = val === true || /^(yes|true|1)$/i.test(String(val || '').trim());
          wrap.className = 'sm:col-span-2';
          wrap.setAttribute('data-gauge-interest-wrap', '1');
          wrap.innerHTML = `
            <label class="flex items-start gap-2.5 p-2.5 bg-slate-950 border border-amber-500/40 rounded-lg cursor-pointer hover:border-amber-400/70">
              <input type="checkbox" data-col="Gauge Interest" ${isGaugeOn ? 'checked' : ''} class="mt-0.5 accent-amber-400" />
              <span class="text-xs text-slate-200 leading-snug">
                <strong class="text-amber-300">Gauge Interest / Push to Crew</strong><br />
                <span class="text-[11px] text-slate-400">Off by default so tentative drafts stay quiet. Turn on to show an <strong>INTEREST CHECK</strong> badge and ask crew for an explicit Yes / No response. Never sends email automatically.</span>
              </span>
            </label>
          `;
        } else if (DATE_FIELDS.has(h)) {
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(labelText)}</label>
            <input type="date" data-col="${escapeHtml(h)}" value="${escapeHtml((() => { const s = String(val || '').trim(); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10); const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}` : ''; })())}" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-lime-400" />
          `;
        } else if (bucket === 'expenses' && h === 'Status') {
          const curReimb = Boolean(existing && (existing['Needs Reimbursement'] === true || /^(true|yes|1)$/i.test(String(existing['Needs Reimbursement'] || '').trim()))) || /^needs reimbursement$/i.test(String(val || '').trim());
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <label class="flex items-start gap-2.5 p-2.5 bg-slate-950 border border-slate-700 rounded-lg cursor-pointer hover:border-rose-400/50">
              <input type="checkbox" data-exp-needs-reimb ${curReimb ? 'checked' : ''} class="mt-0.5 accent-rose-400" />
              <span class="text-xs text-slate-200 leading-snug">
                <strong class="text-white">Does this require reimbursement?</strong><br />
                <span class="text-[11px] text-slate-400">Leave unchecked for Rockland Debit / Pre-Approved (defaults to <strong>Approved</strong>). Check only if you paid out-of-pocket and need Treasurer reimbursement.</span>
              </span>
            </label>
          `;
          fieldsDiv.appendChild(wrap);
          return;
        } else if (bucket === 'expenses' && h === 'Linked Event / Project') {
          wrap.className = 'sm:col-span-2';
          const evList = Array.from(new Set((state.events || []).map((e) => String(e['Event Name'] || '').trim()).filter(Boolean)));
          const prList = Array.from(new Set((state.projects || []).map((pr) => String(pr['Task'] || '').trim()).filter(Boolean)));
          const curStr = String(val || '').trim();
          let initKind = curStr === 'Recurring / Annual' ? 'recurring' : curStr.startsWith('Event:') ? 'event' : curStr.startsWith('Project:') ? 'project' : 'general';
          const initShow = curStr.startsWith('Event:') ? curStr.slice(6).trim() : '';
          const initProj = curStr.startsWith('Project:') ? curStr.slice(8).trim() : '';
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">Link Expense To (Optional Show or Project)</label>
            <input type="hidden" data-col="Linked Event / Project" value="${escapeHtml(curStr || 'General Operating')}" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select data-link-kind class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-lime-400">
                <option value="general" ${initKind === 'general' ? 'selected' : ''}>General Operating (No Show/Project)</option>
                <option value="event" ${initKind === 'event' ? 'selected' : ''}>Specific Show / Event</option>
                <option value="project" ${initKind === 'project' ? 'selected' : ''}>Specific Project</option>
                <option value="recurring" ${initKind === 'recurring' ? 'selected' : ''}>Recurring / Annual</option>
              </select>
              <select data-link-show class="${initKind === 'event' ? '' : 'hidden '}w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-lime-400">
                <option value="">-- Select Show / Event --</option>
                ${initShow && !evList.includes(initShow) ? `<option value="${escapeHtml(initShow)}" selected>${escapeHtml(initShow)}</option>` : ''}
                ${evList.map((n) => `<option value="${escapeHtml(n)}" ${n === initShow ? 'selected' : ''}>${escapeHtml(n)}</option>`).join('')}
              </select>
              <select data-link-project class="${initKind === 'project' ? '' : 'hidden '}w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-lime-400">
                <option value="">-- Select Project --</option>
                ${initProj && !prList.includes(initProj) ? `<option value="${escapeHtml(initProj)}" selected>${escapeHtml(initProj)}</option>` : ''}
                ${prList.map((t) => `<option value="${escapeHtml(t)}" ${t === initProj ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
              </select>
            </div>
          `;
          const hiddenLink = wrap.querySelector('input[data-col="Linked Event / Project"]');
          const kindSel = wrap.querySelector('[data-link-kind]');
          const showSel = wrap.querySelector('[data-link-show]');
          const projSel = wrap.querySelector('[data-link-project]');
          const syncLinkVal = () => {
            const k = kindSel.value;
            showSel.classList.toggle('hidden', k !== 'event');
            projSel.classList.toggle('hidden', k !== 'project');
            if (k === 'event') hiddenLink.value = showSel.value ? `Event: ${showSel.value}` : '';
            else if (k === 'project') hiddenLink.value = projSel.value ? `Project: ${projSel.value}` : '';
            else if (k === 'recurring') hiddenLink.value = 'Recurring / Annual';
            else hiddenLink.value = 'General Operating';
          };
          kindSel.addEventListener('change', syncLinkVal);
          showSel.addEventListener('change', syncLinkVal);
          projSel.addEventListener('change', syncLinkVal);
        } else if (ddCfg) {
          const opts = Array.from(new Set([...(ddCfg.options || []), ...(val ? [val] : [])]));
          const optsHtml = '<option value="">— Select —</option>' +
            opts.map((o) => `<option value="${escapeHtml(o)}" ${o === val ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('') +
            (ddCfg.key ? '<option value="__ADD_NEW__">+ Add new...</option>' : '');

          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(labelText)}</label>
            <select data-col="${escapeHtml(h)}" ${isLockedFin ? 'disabled' : ''} class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-lime-400 ${isLockedFin ? 'opacity-60 cursor-not-allowed' : ''}">${optsHtml}</select>
            ${ddCfg.key ? `<div class="add-new-wrap hidden mt-1.5 flex gap-1.5">
              <input type="text" placeholder="New ${escapeHtml(h)}..." class="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white" />
              <button type="button" class="px-2.5 py-1 rounded-lg bg-slate-800 text-lime-300 text-xs font-semibold border border-slate-700">Add</button>
            </div>` : ''}
          `;

          if (ddCfg.key) {
            const sel = wrap.querySelector('select');
            const addWrap = wrap.querySelector('.add-new-wrap');
            const addInput = addWrap.querySelector('input');
            const addBtn = addWrap.querySelector('button');

            sel.addEventListener('change', () => {
              if (sel.value === '__ADD_NEW__') {
                addWrap.classList.remove('hidden');
                addInput.focus();
              } else {
                addWrap.classList.add('hidden');
              }
            });

            addBtn.addEventListener('click', () => {
              const newVal = addInput.value.trim();
              if (!newVal) return;
              if (ddCfg.key === '__locations__') {
                if (!state.locations.includes(newVal)) {
                  state.locations.push(newVal);
                  postSheetAction({ action: 'upsertRow', sheetName: 'Storage Locations', rowIndex: null, rowObj: { 'Location ID': 'LOC-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(), 'Location Name': newVal } });
                }
              } else {
                if (!Array.isArray(state.dropdowns[ddCfg.key])) state.dropdowns[ddCfg.key] = [];
                if (!state.dropdowns[ddCfg.key].includes(newVal)) state.dropdowns[ddCfg.key].push(newVal);
                if (ddCfg.key === 'donationMethods') {
                  if (!Array.isArray(state.dropdowns.customDonationMethods)) state.dropdowns.customDonationMethods = [];
                  if (!state.dropdowns.customDonationMethods.includes(newVal)) state.dropdowns.customDonationMethods.push(newVal);
                }
              }
              saveState();
              refreshDatalists();
              const newOpt = document.createElement('option');
              newOpt.value = newVal;
              newOpt.textContent = newVal;
              sel.insertBefore(newOpt, sel.lastElementChild);
              sel.value = newVal;
              addInput.value = '';
              addWrap.classList.add('hidden');
              showToast(`Added "${newVal}" to ${h} options!`);
            });
          }
        } else if (bucket === 'members' && h === 'Patch Achievement') {
          const mYear = getMemberYear();
          const ach = parseAchievements(val, mYear);
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">Achievements (${escapeHtml(mYear)})</label>
            <input type="hidden" data-col="Patch Achievement" value="${escapeHtml(val)}" />
            <div class="flex flex-wrap items-center gap-4 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2">
              <label class="inline-flex items-center gap-1.5 text-xs text-white cursor-pointer">
                <input type="checkbox" data-modal-ach="patch" ${ach.patch ? 'checked' : ''} class="w-4 h-4 accent-lime-400 rounded" />
                <span>Member Patch (One-Time)</span>
              </label>
              <label class="inline-flex items-center gap-1.5 text-xs text-white cursor-pointer">
                <input type="checkbox" data-modal-ach="giveback" ${ach.giveBack ? 'checked' : ''} class="w-4 h-4 accent-sky-400 rounded" />
                <span>Give Back Patch (One-Time)</span>
              </label>
              <label class="inline-flex items-center gap-1.5 text-xs text-white cursor-pointer">
                <input type="checkbox" data-modal-ach="chevron" ${ach.chevron ? 'checked' : ''} class="w-4 h-4 accent-amber-400 rounded" />
                <span>${escapeHtml(mYear)} Charity Chevron</span>
              </label>
            </div>
          `;
          const hiddenInp = wrap.querySelector('input[data-col="Patch Achievement"]');
          const cbP = wrap.querySelector('[data-modal-ach="patch"]');
          const cbG = wrap.querySelector('[data-modal-ach="giveback"]');
          const cbC = wrap.querySelector('[data-modal-ach="chevron"]');
          const syncHidden = () => {
            let cur = setYearPatch(hiddenInp.value, cbP.checked);
            cur = setGiveBackPatch(cur, cbG.checked);
            cur = setYearChevron(cur, mYear, cbC.checked);
            hiddenInp.value = cur;
          };
          cbP.addEventListener('change', syncHidden);
          cbG.addEventListener('change', syncHidden);
          cbC.addEventListener('change', syncHidden);
        } else if (bucket === 'members' && h === 'Dues Paid') {
          if (existing && isDuesExempt(existing)) return;
          const mYear = getMemberYear();
          const paid = isMemberDuesPaid(val, mYear);
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(mYear)} Membership Dues</label>
            <input type="hidden" data-col="Dues Paid" value="${escapeHtml(val)}" />
            <div class="flex items-center gap-3 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2">
              <label class="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                <input type="checkbox" data-modal-dues ${paid ? 'checked' : ''} class="w-4 h-4 accent-sky-400 rounded" />
                <span>${escapeHtml(mYear)} Dues Paid</span>
              </label>
            </div>
          `;
          const hiddenDues = wrap.querySelector('input[data-col="Dues Paid"]');
          const cbD = wrap.querySelector('[data-modal-dues]');
          cbD.addEventListener('change', () => {
            hiddenDues.value = toggleMemberDuesYear(hiddenDues.value, mYear, cbD.checked);
          });
        } else if (h === 'Photo') {
          wrap.className = 'sm:col-span-2';
          const isPdf = isPdfUrl(val);
          const isReceiptBucket = bucket === 'expenses' || bucket === 'disbursements' || bucket === 'deposits' || bucket === 'donations';
          const folderLabelMap = {
            props: 'Set & Props',
            inventory: 'Merch',
            raffles: 'Raffles',
            baskets: 'Raffles',
            auctions: 'Auctions',
            expenses: 'Receipts',
            disbursements: 'Charity Receipts',
            deposits: 'Receipts',
            donations: 'Receipts'
          };
          const targetFolder = folderLabelMap[bucket] || 'Workspace Drive';
          const photoLabel = isReceiptBucket
            ? `Photo or PDF Receipt (Auto-resized &amp; saved to ${targetFolder} Drive folder)`
            : `${bucket === 'props' ? 'Set Piece Photo' : 'Item Photo'} (Auto-resized &amp; saved to ${targetFolder} Drive folder)`;
          const uploadBtnLabel = isReceiptBucket ? 'Upload Photo / PDF' : 'Upload Photo';
          const fileAccept = isReceiptBucket ? 'image/*,application/pdf,.pdf' : 'image/*';
          const urlPlaceholder = isReceiptBucket ? 'Or paste an image/PDF URL...' : 'Or paste an image URL...';
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${photoLabel}</label>
            <input type="hidden" data-col="Photo" value="${escapeHtml(val)}" />
            <div class="bg-slate-950 border border-slate-700 p-3 space-y-2">
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" data-photo-trigger class="px-3.5 py-2 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 border border-lime-300 shadow">
                  <span>${uploadBtnLabel}</span>
                </button>
                ${bucket === 'expenses' ? `<button type="button" data-ai-scan-receipt class="${val.startsWith('data:') ? '' : 'hidden '}px-3 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 border border-sky-300 shadow">✨ AI Scan Receipt</button>` : ''}
                <input type="file" accept="${fileAccept}" data-photo-file class="hidden" />
                <button type="button" data-photo-clear class="${val ? '' : 'hidden '}px-2.5 py-2 rounded-lg bg-slate-800 text-red-400 border border-slate-700 text-xs font-semibold">Remove</button>
              </div>
              <img data-photo-preview src="${(!isPdf && val) ? escapeHtml(getThumbSrc(val)) : ''}" alt="Preview" class="${(!isPdf && val) ? '' : 'hidden '}w-24 h-24 object-cover border border-slate-700" />
              <div data-pdf-preview class="${isPdf ? '' : 'hidden '}text-xs text-sky-300 font-semibold">PDF attached — ready to view/save</div>
              <input type="text" data-photo-url value="${val.startsWith('data:') ? '' : escapeHtml(val)}" placeholder="${urlPlaceholder}" class="w-full bg-slate-900 border border-slate-800 px-2.5 py-1 text-xs text-white" />
            </div>
          `;
          const hiddenInp = wrap.querySelector('input[data-col="Photo"]');
          const fileInp = wrap.querySelector('[data-photo-file]');
          const triggerBtn = wrap.querySelector('[data-photo-trigger]');
          if (triggerBtn && fileInp) triggerBtn.addEventListener('click', () => fileInp.click());
          const urlInp = wrap.querySelector('[data-photo-url]');
          const prevImg = wrap.querySelector('[data-photo-preview]');
          const prevPdf = wrap.querySelector('[data-pdf-preview]');
          const clearBtn = wrap.querySelector('[data-photo-clear]');
          fileInp.addEventListener('change', async (e) => {
            const f = e.target.files && e.target.files[0];
            if (!f) return;
            try {
              const isFilePdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
              if (isFilePdf) {
                const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => res(r.result); r.readAsDataURL(f); });
                hiddenInp.value = dataUrl;
                prevImg.classList.add('hidden');
                prevPdf.textContent = `PDF attached: ${f.name} — will upload to Drive on Save!`;
                prevPdf.classList.remove('hidden');
              } else {
                const dataUrl = await compressImageFile(f, 1200);
                hiddenInp.value = dataUrl;
                prevImg.src = dataUrl;
                prevImg.classList.remove('hidden');
                prevPdf.classList.add('hidden');
              }
              clearBtn.classList.remove('hidden');
              const aiBtn = wrap.querySelector('[data-ai-scan-receipt]');
              if (aiBtn) aiBtn.classList.remove('hidden');
              urlInp.value = '';
              if (bucket === 'expenses' && aiBtn && syncUrl) {
                const vVal = document.querySelector('#record-fields [data-col="Vendor / Payee"]')?.value?.trim();
                const aVal = document.querySelector('#record-fields [data-col="Amount"]')?.value?.trim();
                if (!vVal && !aVal) { aiBtn.click(); }
                else showToast(`${isFilePdf ? 'PDF' : 'High-res photo'} attached — click ✨ AI Scan Receipt or Save!`);
              } else {
                showToast(isReceiptBucket
                  ? `${isFilePdf ? 'PDF' : 'Photo'} attached — click Save to upload to ${targetFolder}!`
                  : `Photo attached — click Save to upload to ${targetFolder}!`);
              }
            } catch (err) {
              showToast('Could not read that file.', true);
            }
          });
          urlInp.addEventListener('input', () => {
            const u = urlInp.value.trim();
            hiddenInp.value = u;
            if (u) {
              if (isPdfUrl(u)) { prevImg.classList.add('hidden'); prevPdf.classList.remove('hidden'); }
              else { prevImg.src = getThumbSrc(u); prevImg.classList.remove('hidden'); prevPdf.classList.add('hidden'); }
              clearBtn.classList.remove('hidden');
            } else {
              prevImg.classList.add('hidden');
              prevPdf.classList.add('hidden');
              clearBtn.classList.add('hidden');
            }
          });
          clearBtn.addEventListener('click', () => {
            requestConfirm({
              title: 'Remove Attached File?',
              message: isReceiptBucket
                ? 'Remove the attached photo or receipt from this record? (Click Save afterward.)'
                : 'Remove the attached photo from this item? (Click Save afterward.)',
              confirmLabel: 'Yes, Remove',
              tone: 'danger',
              onConfirm: () => {
                hiddenInp.value = '';
                urlInp.value = '';
                fileInp.value = '';
                prevImg.src = '';
                prevImg.classList.add('hidden');
                prevPdf.classList.add('hidden');
                clearBtn.classList.add('hidden');
                const aiBtn = wrap.querySelector('[data-ai-scan-receipt]');
                if (aiBtn) aiBtn.classList.add('hidden');
              }
            });
          });
          const aiScanBtn = wrap.querySelector('[data-ai-scan-receipt]');
          if (aiScanBtn) {
            aiScanBtn.addEventListener('click', async () => {
              const dataUrl = hiddenInp.value || '';
              if (!dataUrl.startsWith('data:')) { showToast('Upload a receipt photo or PDF first.', true); return; }
              if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
              const origTxt = aiScanBtn.textContent;
              aiScanBtn.disabled = true;
              aiScanBtn.textContent = '⏳ Scanning...';
              let res = null;
              let scanErr = '';
              try {
                res = await runAiActionWithTimeout({ action: 'scanReceiptWithGemini', dataUrl }, 25000);
              } catch (err) {
                scanErr = (err && err.message) ? err.message : 'Receipt scan failed.';
              } finally {
                aiScanBtn.disabled = false;
                aiScanBtn.textContent = origTxt;
              }
              if (!res || !res.ok) {
                showToast((res && res.message) ? res.message : (scanErr || 'Could not scan receipt.'), true);
                return;
              }
              const setField = (col, v) => {
                if (!v) return;
                const el = document.querySelector(`#record-fields [data-col="${col}"]`);
                if (!el) return;
                if (el.tagName === 'SELECT') {
                  const match = Array.from(el.options).find((o) => o.value.toLowerCase() === v.toLowerCase());
                  if (match) el.value = match.value;
                } else {
                  el.value = v;
                }
              };
              setField('Vendor / Payee', res.vendor);
              setField('Expense Date', res.date);
              setField('Amount', res.total);
              setField('Category', res.category);
              setField('Purpose / Event Description', res.description);
              playProtonPowerUp();
              showToast(`AI extracted: ${res.vendor || 'Receipt'} ($${res.total || '?'})`);
            });
          }
        } else if (bucket === 'docs' && h === 'URL') {
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">Document File or URL (Upload/replace file in Drive or paste link)</label>
            <div class="bg-slate-950 border border-slate-700 p-3 space-y-2">
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" data-doc-trigger class="px-3.5 py-2 rounded-lg bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5 border border-lime-300 shadow">
                  <span>Click to Upload Document / PDF</span>
                </button>
                <input type="file" accept=".pdf,.doc,.docx,.txt,.md,image/*,application/pdf" data-doc-file class="hidden" />
                <span data-doc-file-label class="text-xs text-sky-300 hidden"></span>
              </div>
              <input type="text" data-col="URL" value="${escapeHtml(val)}" placeholder="https://docs.google.com/..." class="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-lime-400" />
            </div>
          `;
          const urlInp = wrap.querySelector('input[data-col="URL"]');
          const docFileInp = wrap.querySelector('[data-doc-file]');
          const docTriggerBtn = wrap.querySelector('[data-doc-trigger]');
          if (docTriggerBtn && docFileInp) docTriggerBtn.addEventListener('click', () => docFileInp.click());
          const docLbl = wrap.querySelector('[data-doc-file-label]');
          urlInp.dataset.oldDocUrl = val;
          docFileInp.addEventListener('change', async (e) => {
            const f = e.target.files && e.target.files[0];
            if (!f) return;
            try {
              const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => res(r.result); r.readAsDataURL(f); });
              urlInp.value = dataUrl;
              urlInp.dataset.docFileName = f.name;
              docLbl.textContent = `Ready to upload: ${f.name} (replaces existing doc on Save)`;
              docLbl.classList.remove('hidden');
              showToast(`Attached "${f.name}" — click Save Changes to upload to Documents folder!`);
            } catch (err) {
              showToast('Could not read document file.', true);
            }
          });
        } else if (bucket === 'props' && h === 'Quantity') {
          const numVal = String(val || '').replace(/[^0-9]/g, '');
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(labelText)}</label>
            <input type="number" step="1" min="0" inputmode="numeric" placeholder="Optional (e.g., 2)" data-col="${escapeHtml(h)}" value="${escapeHtml(numVal)}" class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-lime-400" />
          `;
        } else if (bucket === 'members' && h === 'Interview Notes') {
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <div class="flex items-center justify-between gap-2 mb-1">
              <label class="block text-[11px] font-medium text-slate-400">${escapeHtml(labelText)} (Exec-only)</label>
              <button type="button" data-action="ai-recap-interview" class="px-2.5 py-1 rounded bg-violet-500/20 hover:bg-violet-500/35 text-violet-200 border border-violet-400/45 text-[10.5px] font-bold">✨ Recap Notes</button>
            </div>
            <textarea rows="3" data-col="${escapeHtml(h)}" placeholder="Bullet points from interview (strictly Exec-only — never shown in Member Hub)..." class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-400">${escapeHtml(val)}</textarea>
            <div data-recap-status class="hidden mt-1.5 text-[11px] text-violet-200 bg-violet-950/50 border border-violet-500/35 rounded-lg p-2 whitespace-pre-line"></div>
          `;
          const recapBtn = wrap.querySelector('[data-action="ai-recap-interview"]');
          const recapTa = wrap.querySelector('textarea[data-col="Interview Notes"]');
          const recapOut = wrap.querySelector('[data-recap-status]');
          recapBtn.addEventListener('click', async () => {
            const raw = String(recapTa.value || '').trim();
            if (!raw) { showToast('Enter rough interview notes first.', true); return; }
            const cleaned = magbStripInterviewPII(raw, existing);
            const origLbl = recapBtn.textContent;
            recapBtn.disabled = true;
            recapBtn.textContent = '⏳ Recapping...';
            recapOut.classList.remove('hidden');
            recapOut.textContent = 'Stripping names, emails, phones & addresses, then asking Gemini for a 2-line exec huddle recap...';
            try {
              const res = await runAiActionWithTimeout({
                action: 'askJanine',
                persona: 'janine',
                prompt: `Summarize these anonymized volunteer interview notes into exactly 2 concise lines for an executive huddle (no names/PII): ${cleaned}`,
                contextSummary: 'Exec-only interview note recap. PII already stripped. Output 2 crisp lines only.'
              }, 15000);
              const reply = (res && typeof res.reply === 'string' && res.reply.trim())
                ? res.reply.trim()
                : ((res && res.reply && res.reply.text) ? String(res.reply.text).trim() : (res && res.text ? String(res.text).trim() : ''));
              if (!reply) throw new Error((res && (res.message || res.error)) || 'Gemini API key not configured or unavailable.');
              recapOut.textContent = `✨ Exec Huddle Recap (PII stripped):
${reply}`;
              if (typeof showToast === 'function') showToast('Recap ready (PII stripped before sending).');
            } catch (err) {
              const msg = (err && err.message) ? err.message : 'AI recap unavailable.';
              recapOut.textContent = `⚠ Could not generate AI recap: ${msg}
Sanitized preview sent: ${cleaned.slice(0, 140)}`;
              if (typeof showToast === 'function') showToast('AI recap unavailable — check Gemini API key in Backend Admin Settings.', true);
            } finally {
              recapBtn.disabled = false;
              recapBtn.textContent = origLbl;
            }
          });
        } else if (bucket === 'events' && h === 'Meet Link') {
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label class="block text-[11px] font-medium text-slate-400">Google Meet Link</label>
              <button type="button" data-action="auto-gen-meet" class="px-2.5 py-1 rounded bg-sky-400 hover:bg-sky-300 text-slate-950 text-[10.5px] font-bold">⚡ Auto-Generate Meet Link</button>
            </div>
            <input type="url" data-col="Meet Link" value="${escapeHtml(val)}" placeholder="https://meet.google.com/..." class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400" />
            <div data-meet-status class="hidden mt-1 text-[11px] text-amber-300"></div>
          `;
          const genBtn = wrap.querySelector('[data-action="auto-gen-meet"]');
          const linkInp = wrap.querySelector('input[data-col="Meet Link"]');
          const stBox = wrap.querySelector('[data-meet-status]');
          genBtn.addEventListener('click', async () => {
            const titleVal = (fieldsDiv.querySelector('[data-col="Event Name"]')?.value || '').trim() || 'MAGB Meeting';
            const startVal = (fieldsDiv.querySelector('[data-col="Start Date"]')?.value || '').trim();
            const endVal = (fieldsDiv.querySelector('[data-col="End Date"]')?.value || '').trim();
            const audVal = (fieldsDiv.querySelector('[data-col="Meeting Audience"]')?.value || '').trim() || 'Exec Only';
            const descVal = (fieldsDiv.querySelector('[data-col="Meeting Notes"]')?.value || '').trim();
            const orig = genBtn.textContent;
            genBtn.disabled = true; genBtn.textContent = '⏳ Creating...';
            stBox.classList.add('hidden');
            try {
              const res = await postSheetAction({
                action: 'createMeetingWithMeet',
                title: titleVal,
                startIso: startVal,
                endIso: endVal,
                audience: audVal,
                description: descVal
              });
              if (res && res.ok && res.meetLink) {
                linkInp.value = res.meetLink;
                const calInp = fieldsDiv.querySelector('[data-col="Calendar Event ID"]');
                if (calInp && res.calendarEventId) calInp.value = res.calendarEventId;
                stBox.className = 'mt-1 text-[11px] text-lime-300';
                stBox.textContent = '✓ Meet link generated and filled! Click Save Changes to persist.';
                stBox.classList.remove('hidden');
                if (typeof showToast === 'function') showToast('Google Meet link created!');
              } else {
                stBox.className = 'mt-1 text-[11px] text-amber-300';
                stBox.textContent = (res && res.message) ? res.message : 'Could not auto-generate Meet link — paste one manually.';
                stBox.classList.remove('hidden');
              }
            } catch (err) {
              stBox.className = 'mt-1 text-[11px] text-red-300';
              stBox.textContent = 'Error: ' + ((err && err.message) ? err.message : String(err));
              stBox.classList.remove('hidden');
            } finally {
              genBtn.disabled = false; genBtn.textContent = orig;
            }
          });
        } else if (bucket === 'events' && h === 'Meeting Notes') {
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">Meeting Notes / Action Items</label>
            <textarea rows="3" data-col="Meeting Notes" placeholder="Agenda talking points, decisions, action items..." class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-400">${escapeHtml(val)}</textarea>
          `;
        } else if (h === 'Additional Information') {
          wrap.className = 'sm:col-span-2';
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(labelText)} (Driving directions, parking, arrival notes — visible to members)</label>
            <textarea rows="4" data-col="${escapeHtml(h)}" placeholder="Add driving directions, parking info, check-in details..." class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-lime-400">${escapeHtml(val)}</textarea>
          `;
        } else if (['Amount', 'Unit Cost', 'Retail Price', 'Estimated Value', 'Starting Bid', 'Current / Winning Bid', 'Total Cash', 'Digital Donations', 'Zeffy Donations', 'Appearance Fee', 'Starting Cash', 'Cash Collected', 'Deposit Amount', 'Disbursement Amount', 'Estimated Fee / Donation', 'Expected Cost', 'Allocated Budget'].includes(h)) {
          const numVal = String(val || '').replace(/[^0-9.-]/g, '');
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(labelText)}</label>
            <div class="relative flex items-center">
              <span class="absolute left-3 text-xs font-bold text-lime-300 pointer-events-none">$</span>
              <input type="number" step="0.01" min="0" inputmode="decimal" placeholder="0.00" data-col="${escapeHtml(h)}" value="${escapeHtml(numVal)}" ${isLockedFin ? 'readonly' : ''} class="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-lime-400 ${isLockedFin ? 'opacity-60 cursor-not-allowed' : ''}" />
            </div>
          `;
        } else {
          let fieldVal = val;
          if (bucket === 'expenses' && h === 'Expense ID' && index < 0 && !fieldVal) {
            if (currentRole !== 'treasurer') {
              fieldVal = 'EXP-EX-' + Date.now().toString().slice(-5);
            } else {
              const maxNum = (state.expenses || []).reduce((mx, r) => {
                const m = String(r['Expense ID'] || '').match(/(\d+)/);
                return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
              }, 0);
              fieldVal = 'EXP-' + String(maxNum + 1).padStart(3, '0');
            }
          }
          const phMap = {
            'Expense ID': 'e.g., EXP-007',
            'Vendor / Payee': 'e.g., Home Depot, Amazon, Staples',
            'Purpose / Event Description': 'e.g., Booth supplies or event expense',
            'Receipt & Reference': 'e.g., Receipt # or Paid By name',
            'Event Group': 'e.g., Northshore Collector Fest (leave blank if single-day)',
            'Event Name': 'Enter event name...',
            'Venue': 'e.g., RI Convention Center',
            'Street Address': 'e.g., 123 Main Street',
            'City': 'e.g., Boston',
            'Town / City': 'e.g., Boston',
            'Zip Code': 'e.g., 02101',
            'Event Contact Name': 'Primary contact name',
            'Event Contact Phone': 'e.g., (508) 555-1234',
            'Event Contact Email': 'e.g., contact@example.com',
            'Full Name': 'e.g., Peter Venkman',
            'Email Address': 'e.g., member@maghostbusters.com',
            'Secondary Email': 'e.g., personal@gmail.com',
            'Phone Number': 'e.g., (508) 555-1234',
            'Discord Name': 'e.g., Venkman84',
            'Patch Name': 'Name on uniform patch',
            'Year Joined': `e.g., ${CURRENT_YEAR}`,
            'Legal / Dues Name (Alias)': 'e.g., Kevin Heim (comma-separated legal/payer names)',
            'Equipment & Pack': 'e.g., HasLab Proton Pack, flight suit, PKE meter',
            'Notes & Specialization': 'e.g., Prop building, event lead, electronics',
            'Relationship': 'e.g., Spouse, Child, Friend',
            'Sponsoring Member': 'Sponsor full name',
            'Title': 'Document title...',
            'Category': bucket === 'docs' ? 'e.g., Procedural Documents' : 'Enter category...',
            'Audience': 'e.g., All Members or Executive Board',
            'URL': 'https://docs.google.com/...',
            'Equipment / Prop Name': 'e.g., Containment Unit, Ghost Trap',
            'Primary Handler': 'Member responsible for this item',
            'Notes & Specifications': 'Dimensions, power needs, repair notes...',
            'Prop ID': 'e.g., MAGB-PR-15',
            'Item SKU': 'e.g., MAGB-M-40',
            'Item Name': 'Enter item name...',
            'Quantity in Stock': 'e.g., 25',
            'Quantity': 'e.g., 1',
            'Donor': 'Donor name or organization',
            'Winning Bidder': 'Bidder name (if sold)',
            'Notes': 'Internal notes...'
          };
          const ph = phMap[h] || `Enter ${h}...`;
          wrap.innerHTML = `
            <label class="block text-[11px] font-medium text-slate-400 mb-1">${escapeHtml(labelText)}</label>
            <input type="text" data-col="${escapeHtml(h)}" value="${escapeHtml(fieldVal)}" placeholder="${escapeHtml(ph)}" ${isLockedFin ? 'readonly' : ''} class="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-lime-400 ${isLockedFin ? 'opacity-60 cursor-not-allowed' : ''}" />
          `;
        }
        const ck = getFieldCatKey(h);
        const target = catGridMap[ck];
        target.sec.classList.remove('hidden');
        if (!(bucket === 'members' && /^(city|town \/ city|state|zip code|zip)$/i.test(h)) && /(notes|description|summary|purpose|venue|address|photo|url|receipt|ref|uniform|gear|specialty|items)/i.test(h)) {
          wrap.classList.add('sm:col-span-2');
        }
        wrap.querySelectorAll('label').forEach((lb) => {
          lb.className = `block text-[11px] font-semibold mb-1 ${target.cfg.lbl}`;
        });
        wrap.querySelectorAll('input, select, textarea').forEach((inp) => {
          inp.className = inp.className.replace('border-slate-700', target.cfg.inp).replace('focus:border-lime-400', '');
        });
        target.grid.appendChild(wrap);
      });

      if (bucket === 'members') {
        const mStatusSel = fieldsDiv.querySelector('[data-col="Status"]');
        const mMembSel = fieldsDiv.querySelector('[data-col="Membership"]');
        const mRoleEl = fieldsDiv.querySelector('[data-col="Operational Role"]');
        const mRoleWrap = mRoleEl ? mRoleEl.closest('div') : null;
        const relEl = fieldsDiv.querySelector('[data-col="Relationship"]');
        const relWrap = relEl ? relEl.closest('div') : null;
        const sponEl = fieldsDiv.querySelector('[data-col="Sponsoring Member"]');
        const sponWrap = sponEl ? sponEl.closest('div') : null;
        const otherGrid = catGridMap.other ? catGridMap.other.grid : null;
        const coreGrid = catGridMap.core ? catGridMap.core.grid : null;
        const streetEl = fieldsDiv.querySelector('[data-col="Street Address"]');
        if (streetEl && streetEl.closest('div')) streetEl.closest('div').classList.add('sm:col-span-3');
        const mapStatusToMembership = (stVal) => {
          const low = String(stVal || '').trim().toLowerCase();
          if (low.includes('pending') || low === 'recruit') return 'Recruit';
          if (low.includes('friend') || low.includes('family')) return 'Friends & Family';
          if (low === 'inactive') return 'Inactive';
          if (low === 'active') return 'Active';
          return '';
        };
        const syncMemberSmartUi = (fromUserChange) => {
          const stVal = String((mStatusSel && mStatusSel.value) || '').trim();
          const stLow = stVal.toLowerCase();
          const isFF = /friends?\s*(&|and)\s*family/i.test(stVal);
          const isPending = /pending|recruit/i.test(stLow);
          const hasRel = !!(relEl && String(relEl.value || '').trim());
          const hasSpon = !!(sponEl && String(sponEl.value || '').trim());
          if (relWrap) relWrap.classList.toggle('hidden', !(isFF || hasRel));
          if (sponWrap) sponWrap.classList.toggle('hidden', !(isFF || hasSpon));
          if (mRoleWrap && otherGrid && coreGrid) {
            const roleValLow = String((mRoleEl && mRoleEl.value) || '').trim().toLowerCase();
            if (isPending && (!roleValLow || roleValLow === 'recruit')) {
              otherGrid.appendChild(mRoleWrap);
              if (catGridMap.other) catGridMap.other.sec.classList.remove('hidden');
            } else {
              coreGrid.appendChild(mRoleWrap);
            }
          }
          if (fromUserChange && mMembSel) {
            const mapped = mapStatusToMembership(stVal);
            if (mapped) {
              const curMembLow = String(mMembSel.value || '').trim().toLowerCase();
              const preserveCustom = mapped === 'Active' && curMembLow && !['recruit', 'pending recruit', 'friends & family', 'inactive'].includes(curMembLow);
              if (!preserveCustom) {
                if (mMembSel.tagName === 'SELECT') {
                  let opt = Array.from(mMembSel.options).find((o) => String(o.value || '').toLowerCase() === mapped.toLowerCase());
                  if (!opt) {
                    opt = document.createElement('option');
                    opt.value = mapped;
                    opt.textContent = mapped;
                    mMembSel.appendChild(opt);
                  }
                  mMembSel.value = opt.value;
                } else {
                  mMembSel.value = mapped;
                }
              }
            }
          }
        };
        if (mStatusSel) {
          mStatusSel.addEventListener('change', () => syncMemberSmartUi(true));
        }
        syncMemberSmartUi(false);
      }

      // Auto-open any collapsed <details> section containing an invalid field on submit
      const recFormEl = document.getElementById('record-form');
      if (recFormEl && !recFormEl.dataset.detailsInvalidBound) {
        recFormEl.dataset.detailsInvalidBound = '1';
        recFormEl.addEventListener('invalid', (ev) => {
          const det = ev.target && ev.target.closest ? ev.target.closest('details') : null;
          if (det) det.open = true;
        }, true);
      }

      if (bucket === 'events') {
        const evTypeSel = fieldsDiv.querySelector('[data-col="Event Type"]');
        const showOnlyCols = ['Crew Needed', 'Gauge Interest', 'Event Group', 'Contract URL', 'Venue', 'Street Address', 'City', 'State', 'Event Contact Name', 'Event Contact Phone', 'Event Contact Email', 'Appearance Fee', 'Appearance Paid?', 'Charity'];
        const mtgOnlyCols = ['Meeting Audience', 'Meet Link', 'Agenda URL', 'Meeting Notes', 'Calendar Event ID'];
        const syncMtgMode = () => {
          const isM = String((evTypeSel && evTypeSel.value) || '').trim().toLowerCase() === 'meeting';
          showOnlyCols.forEach((col) => {
            const el = fieldsDiv.querySelector(`[data-col="${col}"]`);
            const box = el ? el.closest('div') : null;
            if (box) box.classList.toggle('hidden', isM);
          });
          mtgOnlyCols.forEach((col) => {
            const el = fieldsDiv.querySelector(`[data-col="${col}"]`);
            const box = el ? el.closest('div') : null;
            if (box) box.classList.toggle('hidden', !isM);
          });
        };
        if (evTypeSel) {
          evTypeSel.addEventListener('change', syncMtgMode);
          syncMtgMode();
        }
        const feeInp = fieldsDiv.querySelector('[data-col="Appearance Fee"]');
        const paidSel = fieldsDiv.querySelector('[data-col="Appearance Paid?"]');
        const paidWrap = paidSel ? paidSel.closest('div') : null;
        const syncPaidVis = () => {
          if (!feeInp || !paidWrap) return;
          const feeVal = parseFloat(String(feeInp.value || '0').replace(/[^0-9.-]/g, '')) || 0;
          if (feeVal <= 0) {
            paidWrap.classList.add('hidden');
          } else {
            paidWrap.classList.remove('hidden');
          }
        };
        syncPaidVis();
        if (feeInp) feeInp.addEventListener('input', syncPaidVis);
        const statusSel = fieldsDiv.querySelector('[data-col="Status"]');
        const gaugeWrap = fieldsDiv.querySelector('[data-gauge-interest-wrap]');
        const syncGaugeVis = () => {
          if (!gaugeWrap) return;
          const isTent = /tentative/i.test(String((statusSel && statusSel.value) || '').trim());
          gaugeWrap.classList.toggle('hidden', !isTent);
        };
        syncGaugeVis();
        if (statusSel) statusSel.addEventListener('change', syncGaugeVis);
      }

      if (bucket === 'expenses' && !fieldsDiv.querySelector('[data-exp-needs-reimb]')) {
        const curReimb = Boolean(existing && (existing['Needs Reimbursement'] === true || /^(true|yes|1)$/i.test(String(existing['Needs Reimbursement'] || '').trim()) || /^needs reimbursement$/i.test(String(existing['Status'] || '').trim())));
        const rw = document.createElement('div');
        rw.className = 'sm:col-span-2';
        rw.setAttribute('data-exp-needs-reimb-fallback', '1');
        rw.innerHTML = `
          <label class="flex items-start gap-2.5 p-2.5 bg-slate-950 border border-slate-700 rounded-lg cursor-pointer hover:border-rose-400/50">
            <input type="checkbox" data-exp-needs-reimb ${curReimb ? 'checked' : ''} class="mt-0.5 accent-rose-400" />
            <span class="text-xs text-slate-200 leading-snug">
              <strong class="text-white">Does this require reimbursement?</strong><br />
              <span class="text-[11px] text-slate-400">Leave unchecked for Rockland Debit / Pre-Approved (defaults to <strong>Approved</strong>). Check only if you paid out-of-pocket and need Treasurer reimbursement.</span>
            </span>
          </label>
        `;
        fieldsDiv.appendChild(rw);
      }
      document.getElementById('record-modal').classList.remove('hidden');
    }

    let pendingConfirmAction = null;
    function requestConfirm({ title = 'Confirm Action', message = 'Are you sure?', confirmLabel = 'Confirm', tone = 'danger', onConfirm = null } = {}) {
      pendingConfirmAction = onConfirm;
      const modal = document.getElementById('delete-confirm-modal');
      const card = document.getElementById('delete-modal-card');
      const titleEl = document.getElementById('delete-modal-title');
      const descEl = document.getElementById('delete-modal-desc');
      const confirmBtn = document.getElementById('btn-confirm-delete');
      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = message;
      if (confirmBtn) {
        confirmBtn.textContent = confirmLabel;
        confirmBtn.className = tone === 'warning'
          ? 'px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs'
          : 'px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs';
      }
      if (card) {
        card.className = tone === 'warning'
          ? 'bg-slate-900 border border-amber-400/50 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl'
          : 'bg-slate-900 border border-red-500/40 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl';
      }
      if (modal) modal.classList.remove('hidden');
    }

    function requestDelete(bucket, index, label) {
      requestConfirm({
        title: 'Confirm Delete',
        message: `Are you sure you want to permanently delete "${label}" from ${SHEET_MAP[bucket]}?`,
        confirmLabel: 'Yes, Delete',
        tone: 'danger',
        onConfirm: () => deleteRecord(bucket, index)
      });
    }

    document.getElementById('btn-cancel-delete').addEventListener('click', () => {
      pendingDelete = null;
      pendingConfirmAction = null;
      document.getElementById('delete-confirm-modal').classList.add('hidden');
    });

    document.getElementById('btn-confirm-delete').addEventListener('click', () => {
      const fn = pendingConfirmAction;
      pendingDelete = null;
      pendingConfirmAction = null;
      document.getElementById('delete-confirm-modal').classList.add('hidden');
      if (typeof fn === 'function') fn();
    });

    function _magbRenderBucketImmediate(bucket) {
      const safeRun = (fn) => { try { if (typeof fn === 'function') fn(); } catch (e) { console.warn('delete render warn:', bucket, e); } };
      if (bucket === 'members') { safeRun(renderMembers); safeRun(updatePipelineBadges); }
      else if (bucket === 'events') { safeRun(renderEvents); safeRun(updatePipelineBadges); }
      else if (bucket === 'intake') { safeRun(renderIntake); safeRun(updatePipelineBadges); }
      else if (bucket === 'vendors') { safeRun(renderVendors); }
      else if (bucket === 'inventory') { safeRun(renderMerch); if (typeof renderSlimeLab === 'function') safeRun(renderSlimeLab); }
      else if (bucket === 'raffles') { safeRun(renderRaffles); }
      else if (bucket === 'baskets') { safeRun(renderBaskets); }
      else if (bucket === 'auctions') { safeRun(renderAuctions); }
      else if (bucket === 'props') { safeRun(renderProps); }
      else if (bucket === 'projects') { safeRun(renderProjects); }
      else if (bucket === 'storageLocations') {
        state.locations = Array.from(new Set((state.storageLocations || []).map((x) => String(x['Location Name'] || '').trim()).filter((n) => n && n !== '__ADD_NEW__'))).sort((a, b) => a.localeCompare(b));
        safeRun(refreshDatalists);
        safeRun(renderStorageLocations);
      } else if (bucket === 'expenses') { safeRun(renderExpenses); safeRun(renderTreasury); }
      else if (['donations', 'dues', 'deposits', 'disbursements', 'charities'].includes(bucket)) { safeRun(renderTreasury); }
      else if (bucket === 'invoices') { safeRun(renderInvoices); }
      else if (bucket === 'docs') { safeRun(renderDocs); }
      else if (bucket === 'polls') { safeRun(renderPolls); }
      else if (bucket === 'tasks') { safeRun(renderExecTasks); }
      else if (bucket === 'alerts') { safeRun(renderExecAnnouncements); safeRun(updateExecAlertsBadge); }
      safeRun(render);
      safeRun(() => { if (typeof window.magbV2Refresh === 'function') window.magbV2Refresh(); });
    }

    function deleteRecord(bucket, index) {
      if (!state[bucket] || index < 0 || index >= state[bucket].length) return;
      const rec = state[bucket][index];
      if (!rec) return;
      const BUCKET_ID_FIELD = {
        members: 'Member ID', events: 'Event ID', intake: 'Intake ID',
        vendors: 'Vendor ID', invoices: 'Invoice ID', expenses: 'Expense ID',
        donations: 'Donation ID', dues: 'Dues ID', deposits: 'Deposit ID',
        disbursements: 'Disbursement ID', charities: 'Charity Name',
        inventory: 'Item SKU', raffles: 'Raffle ID', baskets: 'Package ID',
        auctions: 'Auction ID', props: 'Prop ID', projects: 'Task',
        storageLocations: 'Location Name', docs: 'Title', polls: 'Poll ID',
        tasks: 'Task ID', alerts: 'Alert ID'
      };
      const idField = BUCKET_ID_FIELD[bucket] || '';
      const idValue = idField ? String(rec[idField] || '').trim() : '';
      const prevRowSnapshot = (state[bucket] || []).map((it) => (it && it._row) ? it._row : null);

      // 1. Optimistic in-memory remove immediately
      state[bucket].splice(index, 1);
      if (rec._row) {
        (state[bucket] || []).forEach((item) => {
          if (item && item._row && Number(item._row) > Number(rec._row)) {
            item._row = Number(item._row) - 1;
          }
        });
      }

      // 2. Immediate tombstone so concurrent Firestore snapshots never resurrect it
      const delCol = (typeof MAGB_SHEET_TO_COL !== 'undefined') ? MAGB_SHEET_TO_COL[SHEET_MAP[bucket]] : '';
      let delDocId = '';
      const hasDuplicateRemaining = Boolean(
        idField && idValue && (state[bucket] || []).some((it) => it && String(it[idField] || '').trim() === idValue)
      );
      if (delCol) {
        if (rec._docId) {
          delDocId = String(rec._docId);
        } else if (typeof fbSafeDocId === 'function') {
          delDocId = fbSafeDocId(rec, delCol, rec._row || 0);
        }
        if (typeof window.magbMarkDeleted === 'function') {
          if (delDocId) window.magbMarkDeleted(delCol, delDocId);
          if (idValue && !hasDuplicateRemaining) {
            window.magbMarkDeleted(delCol, idValue.replace(/[\/#?\[%\]]+/g, '_').replace(/\s+/g, '_'));
          }
          if (bucket === 'members' && rec['Full Name'] && !hasDuplicateRemaining) {
            const slugName = String(rec['Full Name']).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
            if (slugName) window.magbMarkDeleted('members', slugName);
          }
        }
      }

      // 3. Persist local state & immediately re-render UI BEFORE network round-trip
      saveState();
      refreshDatalists();
      if (bucket === 'donations' && typeof magbSyncDonationChannelToEvent === 'function') {
        try { magbSyncDonationChannelToEvent(rec['Associated Event'], rec['Event ID'], rec['Donation Method']); } catch (_e) {}
      }
      _magbRenderBucketImmediate(bucket);
      showToast(`Deleted from ${SHEET_MAP[bucket]}.`);

      // 4. Direct Firestore delete (handles primary docId)
      if (window.magbDb && typeof window.magbFbIsLive === 'function' && window.magbFbIsLive() && delCol && delDocId) {
        window.magbDb.collection(delCol).doc(delDocId).delete().catch((_e) => console.warn('FB deleteRecord mirror:', _e));
      }

      // 5. Backend Sheet delete with explicit idField/idValue + rollback ONLY on hard failure
      const req = postSheetAction({
        action: 'deleteRow',
        sheetName: SHEET_MAP[bucket],
        rowIndex: rec._row || null,
        rowObj: rec,
        idField,
        idValue
      });
      const rollbackDelete = (msg) => {
        state[bucket].splice(index, 0, rec);
        state[bucket].forEach((it, idx) => {
          if (it && prevRowSnapshot[idx] !== undefined && prevRowSnapshot[idx] !== null) it._row = prevRowSnapshot[idx];
        });
        saveState();
        refreshDatalists();
        _magbRenderBucketImmediate(bucket);
        showToast(`Delete failed: ${msg}. Restored item.`, true);
      };
      if (req && typeof req.then === 'function') {
        req.then((res) => {
          if (res && res.ok === false && res.error && res.reason !== 'unmapped_sheet') {
            rollbackDelete(res.message || res.error);
          }
        }).catch((err) => {
          rollbackDelete((err && err.message) ? err.message : 'network error');
        });
      }
    }

    function openSplitModal(bucket, index) {
      const item = state[bucket][index];
      const qtyKey = bucket === 'inventory' ? 'Quantity in Stock' : 'Quantity';
      const currentQty = parseInt(item[qtyKey] || '0', 10);
      if (currentQty <= 1) {
        showToast('Need at least 2 in stock to split across storage areas (use Edit to move 1 item).', true);
        return;
      }
      splitCtx = { bucket, index, qtyKey, currentQty };
      document.getElementById('split-modal-desc').textContent = `Moving part of "${item['Item Name']}" (currently ${currentQty} at ${item['Storage Location'] || 'Unassigned'}).`;
      const qtyInput = document.getElementById('split-qty');
      qtyInput.max = currentQty - 1;
      qtyInput.value = Math.floor(currentQty / 2);
      const locSel = document.getElementById('split-target-loc');
      locSel.innerHTML = '<option value="">— Select Storage Location —</option>' +
        state.locations.map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join('') +
        '<option value="__ADD_NEW__">+ Add new...</option>';
      document.getElementById('split-new-loc-wrap').classList.add('hidden');
      const _snl = document.getElementById('split-new-loc-input');
      if (_snl) _snl.value = '';
      document.getElementById('split-modal').classList.remove('hidden');
    }

    window.magbTryAutoMergeStandaloneZeffyDonation = function(obj, index, rowNum, prevDonation) {
      if (!obj || index < 0) return false;
      const donId = String(obj['Donation ID'] || '').trim();
      const isCanonical = /^DON-[A-Z0-9_-]+-(CASH|ZEFFY|APPEARANCE)$/i.test(donId) || /^DON-WEB-\d{4}-ZEFFY$/i.test(donId);
      if (isCanonical) return false;
      const method = String(obj['Donation Method'] || '').trim().toLowerCase();
      if (!method.includes('zeffy') && !method.includes('online')) return false;
      const evId = String(obj['Event ID'] || '').trim();
      const evName = String(obj['Associated Event'] || '').trim();
      if (!evId || !evName) return false;

      const canonicalId = 'DON-' + evId + '-ZEFFY';
      const oldIdx = state.donations.indexOf(obj);
      let rollup = (state.donations || []).find((d) => String(d['Donation ID'] || '').trim() === canonicalId);
      const dt = String(obj['Donation Date'] || TODAY_ISO).trim();
      if (!rollup) {
        rollup = {
          'Donation ID': canonicalId,
          'Donation Date': dt,
          'Donor Name': 'Event: ' + evName,
          'Associated Event': evName,
          'Event ID': evId,
          'Amount': '0.00',
          'Donation Method': 'Zeffy / Online',
          'Designation': 'General Fund',
          'zeffyIds': [],
          'Notes': `Synced from Zeffy (${evName})`
        };
        state.donations.unshift(rollup);
      }

      const extractTags = (rec) => {
        const set = new Set();
        if (rec && Array.isArray(rec.zeffyIds)) rec.zeffyIds.forEach((t) => { const v = String(t || '').trim(); if (v) set.add(v); });
        const n = String((rec && rec['Notes']) || '');
        const re = /\[zeffy:([^\]]+)\]/gi;
        let m;
        while ((m = re.exec(n)) !== null) { const v = String(m[1] || '').trim(); if (v) set.add(v); }
        return Array.from(set);
      };
      const cleanStr = (s) => String(s || '')
        .replace(/\bnull\s+null\s*[-–—]\s*null\b/gi, '')
        .replace(/\bnull\s+null\b/gi, '')
        .replace(/\s*[-–—]\s*null\b/gi, '')
        .replace(/^\s*null\s*$/i, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      const existingTags = extractTags(rollup);
      const existingSet = new Set(existingTags);
      const strayTags = extractTags(obj);
      const newTags = strayTags.filter((t) => !existingSet.has(t));
      const allDupes = strayTags.length > 0 && newTags.length === 0;

      const amt = parseFloat(String(obj['Amount'] || '0').replace(/[^0-9.-]/g, '')) || 0;
      if (!allDupes) {
        const prevAmt = parseFloat(String(rollup['Amount'] || '0').replace(/[^0-9.-]/g, '')) || 0;
        rollup['Amount'] = (Math.round((prevAmt + amt) * 100) / 100).toFixed(2);
        newTags.forEach((t) => { existingTags.push(t); existingSet.add(t); });
        rollup.zeffyIds = existingTags;
        const donor = cleanStr(obj['Donor Name']);
        let rNotes = cleanStr(rollup['Notes']);
        if (donor && !/^(unknown donor|zeffy supporter)$/i.test(donor) && !donor.startsWith('Event: ')) {
          const snippet = ` | ${dt}: ${donor} $${amt.toFixed(2)}`;
          if (!rNotes.includes(snippet.trim())) rNotes += snippet;
        }
        const tagSuffix = newTags.map((t) => `[zeffy:${t}]`).join(' ');
        if (tagSuffix) rNotes = `${rNotes} ${tagSuffix}`.trim();
        rollup['Notes'] = rNotes;
      }

      // Remove standalone doc from state & Firestore/Sheet
      const rmIdx = state.donations.indexOf(obj);
      if (rmIdx >= 0) state.donations.splice(rmIdx, 1);

      if (typeof saveState === 'function') saveState();
      if (typeof postSheetAction === 'function') {
        postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: rollup._row || null, rowObj: rollup });
        postSheetAction({ action: 'deleteRow', sheetName: 'Donations', rowIndex: rowNum || obj._row || null, rowObj: obj, idField: 'Donation ID', idValue: donId });
      }
      if (typeof magbSyncDonationChannelToEvent === 'function') {
        if (prevDonation && (prevDonation['Event ID'] || prevDonation['Associated Event'])) {
          const prevEvId = String(prevDonation['Event ID'] || '').trim();
          if (prevEvId && prevEvId !== evId) {
            magbSyncDonationChannelToEvent(prevDonation['Associated Event'], prevEvId, prevDonation['Donation Method']);
          }
        }
        magbSyncDonationChannelToEvent(evName, evId, 'Zeffy / Online');
      }
      return true;
    };

    window.magbTryAutoMergeStandaloneCashDonation = function(obj, index, rowNum, prevDonation) {
      if (!obj || index < 0) return false;
      const donId = String(obj['Donation ID'] || '').trim();
      const isCanonical = /^DON-[A-Z0-9_-]+-(CASH|ZEFFY|APPEARANCE)$/i.test(donId) || /^DON-WEB-\d{4}-ZEFFY$/i.test(donId);
      if (isCanonical) return false;
      const method = String(obj['Donation Method'] || '').trim().toLowerCase();
      // Strictly Cash only (leave Check separate)
      if (!(method === 'cash' || (method.includes('cash') && !method.includes('check')))) return false;
      const evId = String(obj['Event ID'] || '').trim();
      const evName = String(obj['Associated Event'] || '').trim();
      if (!evId || !evName) return false;

      const canonicalId = 'DON-' + evId + '-CASH';
      let rollup = (state.donations || []).find((d) => String(d['Donation ID'] || '').trim() === canonicalId);
      const dt = String(obj['Donation Date'] || TODAY_ISO).trim();
      if (!rollup) {
        rollup = {
          'Donation ID': canonicalId,
          'Donation Date': dt,
          'Donor Name': 'Event: ' + evName,
          'Associated Event': evName,
          'Event ID': evId,
          'Amount': '0.00',
          'Donation Method': 'Cash',
          'Designation': 'General Fund',
          'cashMergedCount': 0,
          'Notes': `Cash collected (${evName})`
        };
        state.donations.unshift(rollup);
      }

      const cleanStr = (s) => String(s || '')
        .replace(/\bnull\s+null\s*[-–—]\s*null\b/gi, '')
        .replace(/\bnull\s+null\b/gi, '')
        .replace(/\s*[-–—]\s*null\b/gi, '')
        .replace(/^\s*null\s*$/i, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      const amt = parseFloat(String(obj['Amount'] || '0').replace(/[^0-9.-]/g, '')) || 0;
      const prevAmt = parseFloat(String(rollup['Amount'] || '0').replace(/[^0-9.-]/g, '')) || 0;
      rollup['Amount'] = (Math.round((prevAmt + amt) * 100) / 100).toFixed(2);
      const prevCnt = Number(rollup.cashMergedCount || 0);
      const notePipes = (String(rollup['Notes'] || '').match(/\|/g) || []).length;
      rollup.cashMergedCount = Math.max(prevCnt, notePipes) + 1;

      const donor = cleanStr(obj['Donor Name']) || 'Cash Donor';
      const origNotes = cleanStr(obj['Notes']);
      const detailParts = [dt, donor + ' $' + amt.toFixed(2)];
      if (origNotes && origNotes.toLowerCase() !== donor.toLowerCase()) detailParts.push(origNotes);
      const snippet = ' | ' + detailParts.join(' ');
      let rNotes = cleanStr(rollup['Notes']);
      if (!rNotes.includes(snippet.trim())) {
        rNotes = (rNotes + snippet).trim();
      }
      rollup['Notes'] = rNotes;

      // Remove standalone doc from state
      const rmIdx = state.donations.indexOf(obj);
      if (rmIdx >= 0) state.donations.splice(rmIdx, 1);

      if (typeof saveState === 'function') saveState();
      if (typeof postSheetAction === 'function') {
        postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: rollup._row || null, rowObj: rollup });
        postSheetAction({ action: 'deleteRow', sheetName: 'Donations', rowIndex: rowNum || obj._row || null, rowObj: obj, idField: 'Donation ID', idValue: donId });
      }
      if (typeof magbSyncDonationChannelToEvent === 'function') {
        if (prevDonation && (prevDonation['Event ID'] || prevDonation['Associated Event'])) {
          const prevEvId = String(prevDonation['Event ID'] || '').trim();
          const prevEvName = String(prevDonation['Associated Event'] || '').trim();
          if ((prevEvId && prevEvId !== evId) || (!prevEvId && prevEvName && prevEvName.toLowerCase() !== evName.toLowerCase())) {
            magbSyncDonationChannelToEvent(prevEvName, prevEvId, 'Cash');
          }
        }
        magbSyncDonationChannelToEvent(evName, evId, 'Cash');
      }
      return true;
    };

    document.getElementById('record-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!modalCtx) return;
      const { bucket, index, rowNum } = modalCtx;
      const obj = index >= 0 ? { ...state[bucket][index] } : {};
      document.querySelectorAll('#record-fields [data-col]').forEach((el) => {
        if (bucket === 'events' && currentRole !== 'treasurer' && ['Total Cash', 'Digital Donations', 'Appearance Fee', 'Appearance Paid?'].includes(el.dataset.col)) {
          return;
        }
        if (el.type === 'checkbox') {
          obj[el.dataset.col] = el.checked ? 'Yes' : 'No';
          return;
        }
        let v = el.value.trim();
        if (el.dataset.col === 'Crew Needed' && v !== '') {
          const n = parseInt(v, 10);
          v = (!isNaN(n) && n >= 0) ? String(n) : '';
        }
        if (v === '__ADD_NEW__') {
          const typedNew = (el.parentElement?.querySelector('.add-new-wrap input')?.value || '').trim();
          if (typedNew) {
            v = typedNew;
            if (el.dataset.col === 'Storage Location' && !state.locations.includes(typedNew)) {
              state.locations.push(typedNew);
              postSheetAction({ action: 'upsertRow', sheetName: 'Storage Locations', rowIndex: null, rowObj: { 'Location ID': 'LOC-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(), 'Location Name': typedNew } });
              refreshDatalists();
            }
          } else {
            v = '';
          }
        }
        obj[el.dataset.col] = v;
      });
      const prevDonationForSync = (bucket === 'donations' && index >= 0 && state.donations[index]) ? { ...state.donations[index] } : null;
      if (index >= 0) {
        state[bucket][index] = obj;
      } else {
        state[bucket].unshift(obj);
      }
      if (bucket === 'donations') {
        if (!obj['Donation ID']) {
          const maxD = (state.donations || []).reduce((mx, r) => {
            const m = String(r['Donation ID'] || '').match(/(\d+)/);
            return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
          }, 0);
          obj['Donation ID'] = 'DON-' + String(maxD + 1).padStart(3, '0');
        }
        const evName = String(obj['Associated Event'] || '').trim();
        const matchedEv = (typeof magbFindEventForDonation === 'function') ? magbFindEventForDonation(evName, obj['Event ID']) : null;
        if (matchedEv) {
          obj['Event ID'] = String(matchedEv['Event ID'] || '').trim();
          obj['Associated Event'] = String(matchedEv['Event Name'] || evName).trim();
        } else {
          obj['Event ID'] = '';
          if (evName === 'General / Unassigned') obj['Associated Event'] = '';
        }
        if (index >= 0 && typeof window.magbTryAutoMergeStandaloneZeffyDonation === 'function') {
          if (window.magbTryAutoMergeStandaloneZeffyDonation(obj, index, rowNum, prevDonationForSync)) {
            refreshDatalists();
            document.getElementById('record-modal').classList.add('hidden');
            showToast(`Merged into ${obj['Associated Event']} Zeffy roll-up!`);
            render();
            return;
          }
        }
        if (index >= 0 && typeof window.magbTryAutoMergeStandaloneCashDonation === 'function') {
          if (window.magbTryAutoMergeStandaloneCashDonation(obj, index, rowNum, prevDonationForSync)) {
            refreshDatalists();
            document.getElementById('record-modal').classList.add('hidden');
            showToast(`Merged into ${obj['Associated Event']} Cash roll-up!`);
            render();
            return;
          }
        }
        if (typeof magbSyncDonationChannelToEvent === 'function') {
          if (prevDonationForSync) {
            const prevCh = magbDonationChannelForMethod(prevDonationForSync['Donation Method']);
            const curCh = magbDonationChannelForMethod(obj['Donation Method']);
            const prevKey = `${prevDonationForSync['Event ID'] || prevDonationForSync['Associated Event'] || ''}|${prevCh ? prevCh.channel : ''}`;
            const curKey = `${obj['Event ID'] || obj['Associated Event'] || ''}|${curCh ? curCh.channel : ''}`;
            if (prevKey !== curKey) {
              magbSyncDonationChannelToEvent(prevDonationForSync['Associated Event'], prevDonationForSync['Event ID'], prevDonationForSync['Donation Method']);
            }
          }
          magbSyncDonationChannelToEvent(obj['Associated Event'], obj['Event ID'], obj['Donation Method']);
        }
      }
      if (bucket === 'members' && index < 0) {
        if (!obj['Member ID']) {
          const maxM = (state.members || []).reduce((mx, r) => {
            const m = String(r['Member ID'] || '').match(/(\d+)/);
            return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
          }, 0);
          obj['Member ID'] = 'MEM-' + String(maxM + 1).padStart(3, '0');
        }
        if (!obj['Status']) obj['Status'] = 'Active';
      }
      if (bucket === 'polls') {
        if (!obj['Poll ID']) {
          const maxP = (state.polls || []).reduce((mx, r) => {
            const m = String(r['Poll ID'] || '').match(/(\d+)/);
            return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
          }, 0);
          obj['Poll ID'] = 'POLL-' + String(maxP + 1).padStart(3, '0');
        }
        if (!obj['Status']) obj['Status'] = 'Open';
        if (!obj['Created Date']) obj['Created Date'] = TODAY_ISO;
      }
      if (bucket === 'intake') {
        if (!obj['Intake ID']) {
          const maxI = (state.intake || []).reduce((mx, r) => {
            const m = String(r['Intake ID'] || '').match(/(\d+)/);
            return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
          }, 0);
          obj['Intake ID'] = 'INT-' + String(maxI + 1).padStart(3, '0');
        }
        if (obj['Event Date Start']) obj['Proposed Date'] = obj['Event Date Start'];
        if (!obj['Stage']) obj['Stage'] = 'New Request';
      }
      if (bucket === 'events') {
        if (!obj['Event ID']) {
          const maxE = (state.events || []).reduce((mx, r) => {
            const m = String(r['Event ID'] || '').match(/(\d+)/);
            return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
          }, 0);
          obj['Event ID'] = 'EVT-' + String(maxE + 1).padStart(3, '0');
        }
        const composedLoc = [obj['Street Address'], obj['City'], obj['State']].filter(Boolean).join(', ');
        if (composedLoc) obj['Location'] = composedLoc;
        if (obj['Start Date'] && obj['Start Date'].length >= 4) {
          const yr = obj['Start Date'].slice(0, 4);
          obj['Year'] = yr;
          eventYear = yr;
        }
        state.events.sort((a, b) => (normIsoDate(b['Start Date']) || '0000-00-00').localeCompare(normIsoDate(a['Start Date']) || '0000-00-00'));
        populateYearSelect();
      }
      saveState();
      refreshDatalists();
      const urlEl = document.querySelector('#record-fields [data-col="URL"]');
      const extraDocMeta = (bucket === 'docs' && urlEl && urlEl.dataset.docFileName) ? { docFileName: urlEl.dataset.docFileName, oldDocUrl: urlEl.dataset.oldDocUrl || '' } : {};
      const postOpts = bucket === 'docs' ? { awaitBackendResponse: true } : undefined;
      postSheetAction({ action: 'upsertRow', sheetName: SHEET_MAP[bucket], rowIndex: rowNum, rowObj: obj, ...extraDocMeta }, postOpts).then((res) => {
        if (res && res.row) { obj._row = res.row; saveState(); }
        if (bucket === 'docs' && res && res.ok !== false && res.driveMessage) {
          showToast(res.driveMessage, res.driveSynced === false);
        }
      });
      if (bucket === 'expenses') {
        const reimbChk = document.querySelector('#record-fields [data-exp-needs-reimb]');
        if (reimbChk) {
          obj['Needs Reimbursement'] = !!reimbChk.checked;
          if (reimbChk.checked && String(obj['Status'] || '').toLowerCase() !== 'reimbursed') {
            obj['Status'] = 'Needs Reimbursement';
          } else if (!reimbChk.checked && (index < 0 || !obj['Status'] || /^pending$/i.test(String(obj['Status']).trim()))) {
            obj['Status'] = 'Approved';
          }
        } else if (index < 0) {
          const isReimb = obj['Needs Reimbursement'] === true || /^(true|yes|1)$/i.test(String(obj['Needs Reimbursement'] || '').trim());
          obj['Needs Reimbursement'] = isReimb;
          if (isReimb) obj['Status'] = 'Needs Reimbursement';
          else if (!obj['Status'] || /^pending$/i.test(String(obj['Status']).trim())) obj['Status'] = 'Approved';
        }
      }
      if (bucket === 'expenses' && index < 0) {
        const subEmail = String(window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || '').trim().toLowerCase();
        if (subEmail && !obj['Submitter Email']) obj['Submitter Email'] = subEmail;
        if (!obj['Submitted By']) obj['Submitted By'] = subEmail || 'Executive';
        if (!obj['Status'] || /^pending$/i.test(String(obj['Status']).trim())) {
          obj['Status'] = obj['Needs Reimbursement'] ? 'Needs Reimbursement' : 'Approved';
        }
        if (!Array.isArray(state.myExpenses)) state.myExpenses = [];
        state.myExpenses.unshift({
          'Expense ID': obj['Expense ID'] || '',
          'Expense Date': obj['Expense Date'] || TODAY_ISO,
          'Vendor / Payee': obj['Vendor / Payee'] || 'Expense',
          'Amount': obj['Amount'] || '0.00',
          'Status': obj['Status'],
          'Needs Reimbursement': !!obj['Needs Reimbursement'],
          'Purpose / Event Description': obj['Purpose / Event Description'] || '',
          'Submitted By': obj['Submitted By'],
          'Submitter Email': obj['Submitter Email']
        });
        if (typeof window.magbAddMySubmissionLocal === 'function') window.magbAddMySubmissionLocal(state.myExpenses[0]);
      }
      if (bucket === 'expenses' && currentRole !== 'treasurer') {
        state.expenses = [];
      }
      document.getElementById('record-modal').classList.add('hidden');
      if (bucket === 'storageLocations') {
        state.storageLocations = (state.storageLocations || []).filter((x) => String(x['Location Name'] || '').trim() && String(x['Location Name'] || '').trim() !== '__ADD_NEW__');
        state.locations = Array.from(new Set(state.storageLocations.map((x) => String(x['Location Name'] || '').trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b));
        refreshDatalists();
        if (typeof renderStorageLocations === 'function') renderStorageLocations();
      }
      showToast((bucket === 'expenses' && currentRole !== 'treasurer') ? (obj['Needs Reimbursement'] ? 'Expense submitted — Needs Reimbursement!' : 'Expense logged as Approved!') : `Saved to ${SHEET_MAP[bucket]}!`);
      render();
    });

    document.getElementById('split-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!splitCtx) return;
      const { bucket, index, qtyKey, currentQty } = splitCtx;
      const moveQty = parseInt(document.getElementById('split-qty').value, 10);
      let targetLoc = document.getElementById('split-target-loc').value.trim();
      if (targetLoc === '__ADD_NEW__') {
        const newLocInp = document.getElementById('split-new-loc-input');
        const customLoc = (newLocInp?.value || '').trim();
        if (!customLoc) {
          showToast('Type the new storage location name before splitting.', true);
          newLocInp?.focus();
          return;
        }
        if (!state.locations.includes(customLoc)) {
          state.locations.push(customLoc);
          postSheetAction({ action: 'upsertRow', sheetName: 'Storage Locations', rowIndex: null, rowObj: { 'Location ID': 'LOC-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(), 'Location Name': customLoc } });
        }
        refreshDatalists();
        if (newLocInp) newLocInp.value = '';
        targetLoc = customLoc;
      }
      if (!moveQty || moveQty < 1 || moveQty >= currentQty || !targetLoc) {
        showToast('Enter a valid quantity less than the current stock.', true);
        return;
      }
      const orig = state[bucket][index];
      orig[qtyKey] = String(currentQty - moveQty);
      const splitCopy = { ...orig, [qtyKey]: String(moveQty), 'Storage Location': targetLoc };
      delete splitCopy._row;
      state[bucket].splice(index + 1, 0, splitCopy);

      saveState();
      postSheetAction({ action: 'upsertRow', sheetName: SHEET_MAP[bucket], rowIndex: orig._row, rowObj: orig });
      postSheetAction({ action: 'upsertRow', sheetName: SHEET_MAP[bucket], rowIndex: null, forceAppend: true, rowObj: splitCopy }).then((res) => {
        if (res && res.row) { splitCopy._row = res.row; saveState(); }
      });
      document.getElementById('split-modal').classList.add('hidden');
      showToast(`Split ${moveQty} to ${targetLoc}!`);
      render();
    });

    function updateSyncButtonVisibility() {
      const btn = document.getElementById('btn-open-sync');
      const refBtn = document.getElementById('btn-manual-refresh');
      if (syncUrl) {
        btn.classList.add('hidden');
        if (refBtn) refBtn.classList.remove('hidden');
      } else {
        btn.classList.remove('hidden');
        if (refBtn) refBtn.classList.add('hidden');
      }
    }
    function markSyncedNow() {
      const lbl = document.getElementById('sync-status-label');
      if (lbl) {
        const d = new Date();
        lbl.textContent = 'Synced ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }

    // Listeners
    document.querySelectorAll('.nav-tab').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));
    document.getElementById('filter-upcoming').addEventListener('click', () => {
      eventFilter = 'upcoming';
      document.getElementById('filter-upcoming').className = 'px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-800 text-white whitespace-nowrap';
      document.getElementById('filter-all').className = 'px-3 py-1.5 text-xs font-semibold rounded-md text-slate-400 hover:text-white whitespace-nowrap';
      renderEvents();
    });
    document.getElementById('filter-all').addEventListener('click', () => {
      eventFilter = 'all';
      document.getElementById('filter-all').className = 'px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-800 text-white whitespace-nowrap';
      document.getElementById('filter-upcoming').className = 'px-3 py-1.5 text-xs font-semibold rounded-md text-slate-400 hover:text-white whitespace-nowrap';
      renderEvents();
    });

    document.getElementById('event-year-select').addEventListener('change', (e) => { eventYear = e.target.value; renderEvents(); });
    document.getElementById('event-sort-select')?.addEventListener('change', renderEvents);
    document.getElementById('event-search').addEventListener('input', renderEvents);
    document.getElementById('merch-search').addEventListener('input', renderMerch);
    document.getElementById('props-search').addEventListener('input', renderProps);
    document.getElementById('props-cat-filter')?.addEventListener('change', renderProps);
    document.getElementById('props-loc-filter').addEventListener('change', renderProps);
    document.getElementById('props-cond-filter').addEventListener('change', renderProps);
    document.getElementById('btn-add-prop').addEventListener('click', () => openRecordModal('props', -1));
    document.getElementById('raffle-search').addEventListener('input', renderRaffles);
    document.getElementById('member-search').addEventListener('input', renderMembers);
    document.getElementById('member-search').addEventListener('search', renderMembers);
    document.getElementById('member-sort').addEventListener('change', renderMembers);
    document.getElementById('docs-search').addEventListener('input', renderDocs);

    document.getElementById('btn-add-event').addEventListener('click', () => openRecordModal('events', -1));

    // Dedicated Lean Add / Edit Meeting Modal (#52 UX refinement)
    // Specific People / Audience Invite Picker (#52)
    let _mtgSelectedEmails = new Set();
    function isMtgExecRecord(m) {
      if (!m || typeof m !== 'object') return false;
      const roleBlob = [m['Membership'], m['Operational Role'], m['Role'], m['Title'], m['Exec Role'], m['Permissions']].map((x) => String(x || '')).join(' ');
      return /\b(exec|executive|board|officer|president|vice president|vp|treasurer|secretary|admin|captain|director)\b/i.test(roleBlob);
    }
    function getMeetingInvitablePeople() {
      const mems = Array.isArray(state.members) ? state.members : [];
      return mems.filter((m) => {
        if (!m || typeof m !== 'object') return false;
        const em = String(m['Email Address'] || m.email || '').trim().toLowerCase();
        if (!em || !em.includes('@')) return false;
        const st = String(m['Status'] || '').trim().toLowerCase();
        if (/pending|applicant|recruit|inactive|declined|former|alumni|friend|family/i.test(st)) return false;
        const memType = String(m['Membership'] || m['Operational Role'] || '').trim().toLowerCase();
        if (/friend|family/i.test(memType)) return false;
        return true;
      }).map((m) => ({
        name: String(m['Full Name'] || m.name || '').trim() || String(m['Email Address'] || ''),
        email: String(m['Email Address'] || m.email || '').trim().toLowerCase(),
        isExec: isMtgExecRecord(m)
      })).sort((a, b) => (b.isExec - a.isExec) || a.name.localeCompare(b.name));
    }
    function renderMeetingInvitePicker() {
      const listEl = document.getElementById('mtg-invite-list');
      const cntEl = document.getElementById('mtg-invited-count');
      if (!listEl) return;
      const q = (document.getElementById('mtg-invite-search')?.value || '').trim().toLowerCase();
      const people = getMeetingInvitablePeople();
      if (cntEl) cntEl.textContent = `${_mtgSelectedEmails.size} selected`;
      const emCntEl = document.getElementById('mtg-email-count');
      if (emCntEl) emCntEl.textContent = `${_mtgSelectedEmails.size} recipient${_mtgSelectedEmails.size === 1 ? '' : 's'}`;
      const shown = q ? people.filter((p) => p.name.toLowerCase().includes(q) || p.email.includes(q)) : people;
      if (!shown.length) {
        listEl.innerHTML = '<span class="text-[11px] text-slate-500 italic">No matching active members.</span>';
        return;
      }
      listEl.innerHTML = shown.map((p) => {
        const checked = _mtgSelectedEmails.has(p.email);
        const cls = checked
          ? 'bg-fuchsia-500/25 text-fuchsia-100 border-fuchsia-400/70'
          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500';
        const tag = p.isExec ? ' <span class="text-[9px] font-black text-violet-300">EXEC</span>' : '';
        return `<button type="button" data-mtg-inv-email="${escapeHtml(p.email)}" class="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11px] font-semibold cursor-pointer ${cls}">${checked ? '✓ ' : ''}${escapeHtml(p.name)}${tag}</button>`;
      }).join('');
      listEl.querySelectorAll('[data-mtg-inv-email]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const em = btn.getAttribute('data-mtg-inv-email');
          if (!em) return;
          if (_mtgSelectedEmails.has(em)) _mtgSelectedEmails.delete(em);
          else _mtgSelectedEmails.add(em);
          const audEl = document.getElementById('mtg-audience');
          if (audEl) audEl.value = 'Specific People';
          renderMeetingInvitePicker();
        });
      });
    }
    function applyMeetingInviteShortcut(mode) {
      const people = getMeetingInvitablePeople();
      const audEl = document.getElementById('mtg-audience');
      if (mode === 'execs') {
        _mtgSelectedEmails = new Set(people.filter((p) => p.isExec).map((p) => p.email));
        if (audEl) audEl.value = 'Exec Only';
      } else if (mode === 'members') {
        _mtgSelectedEmails = new Set(people.map((p) => p.email));
        if (audEl) audEl.value = 'All Members';
      } else {
        _mtgSelectedEmails = new Set();
      }
      renderMeetingInvitePicker();
    }
    window.magbResolveMeetingRecipients = function magbResolveMeetingRecipients(evt) {
      const people = getMeetingInvitablePeople();
      const aud = String((evt && evt['Meeting Audience']) || 'Exec Only').trim();
      if (/^specific\s+people$/i.test(aud)) {
        const inv = String((evt && evt['Invited Emails']) || '').split(/[,;\n]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
        const byEm = new Map(people.map((p) => [p.email, p.name]));
        const uniq = [...new Set(inv.filter((e) => e.includes('@')))];
        return { emails: uniq, names: uniq.map((e) => byEm.get(e) || e), audience: 'Specific People' };
      }
      if (/^all\s+members$/i.test(aud)) {
        return { emails: people.map((p) => p.email), names: people.map((p) => p.name), audience: 'All Members' };
      }
      const execs = people.filter((p) => p.isExec);
      return { emails: execs.map((p) => p.email), names: execs.map((p) => p.name), audience: 'Exec Only' };
    };
    function getSelectedMeetingInvitePayload() {
      const people = getMeetingInvitablePeople();
      const byEm = new Map(people.map((p) => [p.email, p.name]));
      const emails = [..._mtgSelectedEmails].filter((e) => e && e.includes('@')).sort();
      const names = emails.map((e) => byEm.get(e) || e);
      return { emails, names, emailsStr: emails.join(', '), namesStr: names.join(', ') };
    }
    // Recurring meeting helpers (#52)
    function _nthLabel(n) {
      return ['', '1st', '2nd', '3rd', '4th', '5th'][n] || (n + 'th');
    }
    const _WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const _BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    function getMeetingNthInfo(dateStr) {
      const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return { nth: 1, weekday: 0, label: '1st Sunday', byDay: '1SU' };
      const y = parseInt(m[1], 10), mo = parseInt(m[2], 10) - 1, d = parseInt(m[3], 10);
      const dt = new Date(y, mo, d);
      const wd = dt.getDay();
      const nth = Math.floor((d - 1) / 7) + 1;
      const byDay = (nth >= 5 ? '-1' : String(nth)) + _BYDAY[wd];
      return { nth, weekday: wd, label: `${nth >= 5 ? 'Last' : _nthLabel(nth)} ${_WEEKDAYS[wd]}`, byDay };
    }
    function computeRecurringDates(startDateStr, repeatMode, occurrences) {
      const m = String(startDateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return startDateStr ? [startDateStr] : [];
      if (!repeatMode || repeatMode === 'none') return [startDateStr];
      const count = Math.max(2, Math.min(24, parseInt(occurrences, 10) || 6));
      const y0 = parseInt(m[1], 10), m0 = parseInt(m[2], 10) - 1, d0 = parseInt(m[3], 10);
      const pad = (n) => String(n).padStart(2, '0');
      const fmt = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
      const out = [];
      const nthInfo = getMeetingNthInfo(startDateStr);
      for (let i = 0; i < count; i++) {
        if (repeatMode === 'monthly_date') {
          const tYear = y0 + Math.floor((m0 + i) / 12);
          const tMonth = (m0 + i) % 12;
          const daysInMonth = new Date(tYear, tMonth + 1, 0).getDate();
          out.push(fmt(new Date(tYear, tMonth, Math.min(d0, daysInMonth))));
        } else if (repeatMode === 'monthly_nth') {
          const tYear = y0 + Math.floor((m0 + i) / 12);
          const tMonth = (m0 + i) % 12;
          const daysInMonth = new Date(tYear, tMonth + 1, 0).getDate();
          const firstWd = new Date(tYear, tMonth, 1).getDay();
          let targetDay = 1 + ((nthInfo.weekday - firstWd + 7) % 7) + (nthInfo.nth - 1) * 7;
          while (targetDay > daysInMonth) targetDay -= 7; // clamp 5th weekday safely to last in month
          out.push(fmt(new Date(tYear, tMonth, targetDay)));
        } else if (repeatMode === 'biweekly') {
          const dt = new Date(y0, m0, d0 + i * 14);
          out.push(fmt(dt));
        } else if (repeatMode === 'weekly') {
          const dt = new Date(y0, m0, d0 + i * 7);
          out.push(fmt(dt));
        }
      }
      return out;
    }
    function buildRecurrenceMeta(startDateStr, repeatMode, occurrences) {
      const n = Math.max(2, Math.min(24, parseInt(occurrences, 10) || 6));
      if (repeatMode === 'monthly_date') return { label: 'Monthly (same date)', rrule: `RRULE:FREQ=MONTHLY;COUNT=${n}`, short: 'monthly' };
      if (repeatMode === 'monthly_nth') {
        const info = getMeetingNthInfo(startDateStr);
        return { label: `Monthly (${info.label})`, rrule: `RRULE:FREQ=MONTHLY;BYDAY=${info.byDay};COUNT=${n}`, short: 'monthly' };
      }
      if (repeatMode === 'biweekly') return { label: 'Every 2 weeks', rrule: `RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=${n}`, short: 'bi-weekly' };
      if (repeatMode === 'weekly') return { label: 'Weekly', rrule: `RRULE:FREQ=WEEKLY;COUNT=${n}`, short: 'weekly' };
      return { label: '', rrule: '', short: '' };
    }
    function refreshMeetingRepeatUI() {
      const dVal = (document.getElementById('mtg-date')?.value || '').trim();
      const nthOpt = document.getElementById('mtg-repeat-nth-opt');
      if (nthOpt && dVal) {
        nthOpt.textContent = `Monthly — ${getMeetingNthInfo(dVal).label}`;
      }
      const mode = document.getElementById('mtg-repeat')?.value || 'none';
      const occWrap = document.getElementById('mtg-occurrences-wrap');
      const prev = document.getElementById('mtg-repeat-preview');
      if (occWrap) occWrap.classList.toggle('hidden', mode === 'none');
      if (prev) {
        if (mode === 'none') {
          prev.classList.add('hidden');
        } else {
          const occ = Math.max(2, Math.min(24, parseInt(document.getElementById('mtg-occurrences')?.value, 10) || 6));
          const meta = buildRecurrenceMeta(dVal, mode, occ);
          const dates = computeRecurringDates(dVal, mode, occ);
          prev.textContent = `Creates ${dates.length} ${meta.short} meetings sharing the same Meet link` + (dates.length ? ` (${dates[0]} → ${dates[dates.length - 1]})` : '');
          prev.classList.remove('hidden');
        }
      }
    }
    function splitMeetingDateTime(raw) {
      const s = String(raw || '').trim();
      const m = s.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/);
      if (m) return { date: m[1], time: m[2] || '' };
      return { date: '', time: '' };
    }
    window.openMeetingModal = function openMeetingModal(idx) {
      const modal = document.getElementById('meeting-modal');
      if (!modal) return;
      const isEdit = typeof idx === 'number' && idx >= 0 && state.events && state.events[idx];
      const rec = isEdit ? state.events[idx] : {};
      document.getElementById('meeting-modal-title').textContent = isEdit ? 'Edit Meeting' : 'Add Meeting';
      document.getElementById('mtg-edit-idx').value = isEdit ? String(idx) : '-1';
      document.getElementById('mtg-cal-event-id').value = String(rec['Calendar Event ID'] || '').trim();
      document.getElementById('mtg-title').value = String(rec['Event Name'] || '').trim();
      const sd = splitMeetingDateTime(rec['Start Date']);
      const ed = splitMeetingDateTime(rec['End Date']);
      document.getElementById('mtg-date').value = sd.date || new Date().toISOString().slice(0, 10);
      document.getElementById('mtg-start-time').value = sd.time || '19:00';
      document.getElementById('mtg-end-time').value = ed.time || '';
      const audVal = String(rec['Meeting Audience'] || 'Exec Only').trim();
      const normAud = /^all\s+members$/i.test(audVal) ? 'All Members' : (/^specific\s+people$/i.test(audVal) ? 'Specific People' : 'Exec Only');
      document.getElementById('mtg-audience').value = normAud;
      const savedEmails = String(rec['Invited Emails'] || '').split(/[,;\n]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
      _mtgSelectedEmails = new Set(savedEmails);
      if (!isEdit && _mtgSelectedEmails.size === 0) {
        const peopleInit = getMeetingInvitablePeople();
        _mtgSelectedEmails = new Set(normAud === 'All Members' ? peopleInit.map((p) => p.email) : peopleInit.filter((p) => p.isExec).map((p) => p.email));
      }
      const invSearch = document.getElementById('mtg-invite-search');
      if (invSearch) invSearch.value = '';
      const emChk = document.getElementById('mtg-email-invitees');
      if (emChk) emChk.checked = false;
      renderMeetingInvitePicker();
      const stVal = String(rec['Status'] || 'Scheduled').trim();
      const stEl = document.getElementById('mtg-status');
      stEl.value = ['Scheduled', 'Completed', 'Cancelled'].includes(stVal) ? stVal : 'Scheduled';
      document.getElementById('mtg-location').value = String(rec['Location'] || rec['Venue'] || '').trim();
      document.getElementById('mtg-meet-link').value = String(rec['Meet Link'] || '').trim();
      document.getElementById('mtg-agenda-url').value = String(rec['Agenda URL'] || '').trim();
      document.getElementById('mtg-notes').value = String(rec['Meeting Notes'] || '').trim();
      const stBox = document.getElementById('mtg-meet-status');
      if (stBox) { stBox.classList.add('hidden'); stBox.textContent = ''; }
      const repWrap = document.getElementById('mtg-repeat-wrap');
      const repSel = document.getElementById('mtg-repeat');
      const occInp = document.getElementById('mtg-occurrences');
      if (repWrap) repWrap.classList.toggle('hidden', isEdit);
      if (repSel) repSel.value = 'none';
      if (occInp) occInp.value = '6';
      refreshMeetingRepeatUI();
      modal.classList.remove('hidden');
      setTimeout(() => document.getElementById('mtg-title')?.focus(), 40);
    };
    function closeMeetingModal() {
      document.getElementById('meeting-modal')?.classList.add('hidden');
    }
    document.getElementById('btn-add-meeting')?.addEventListener('click', () => window.openMeetingModal(-1));
    document.getElementById('btn-close-meeting-modal')?.addEventListener('click', closeMeetingModal);
    document.getElementById('btn-cancel-meeting-modal')?.addEventListener('click', closeMeetingModal);
    document.getElementById('mtg-repeat')?.addEventListener('change', refreshMeetingRepeatUI);
    document.getElementById('mtg-occurrences')?.addEventListener('input', refreshMeetingRepeatUI);
    document.getElementById('mtg-date')?.addEventListener('change', refreshMeetingRepeatUI);
    document.getElementById('btn-mtg-inv-execs')?.addEventListener('click', () => applyMeetingInviteShortcut('execs'));
    document.getElementById('btn-mtg-inv-members')?.addEventListener('click', () => applyMeetingInviteShortcut('members'));
    document.getElementById('btn-mtg-inv-clear')?.addEventListener('click', () => applyMeetingInviteShortcut('clear'));
    document.getElementById('mtg-invite-search')?.addEventListener('input', renderMeetingInvitePicker);
    document.getElementById('mtg-audience')?.addEventListener('change', (e) => {
      const v = e.target.value;
      if (v === 'Exec Only') applyMeetingInviteShortcut('execs');
      else if (v === 'All Members') applyMeetingInviteShortcut('members');
      else renderMeetingInvitePicker();
    });
    document.getElementById('btn-mtg-auto-gen-meet')?.addEventListener('click', async () => {
      const btn = document.getElementById('btn-mtg-auto-gen-meet');
      const stBox = document.getElementById('mtg-meet-status');
      const linkInp = document.getElementById('mtg-meet-link');
      const titleVal = (document.getElementById('mtg-title')?.value || '').trim() || 'MAGB Meeting';
      const dVal = (document.getElementById('mtg-date')?.value || '').trim();
      const tStart = (document.getElementById('mtg-start-time')?.value || '').trim() || '19:00';
      const tEnd = (document.getElementById('mtg-end-time')?.value || '').trim();
      const startIso = dVal ? `${dVal}T${tStart}` : '';
      const endIso = (dVal && tEnd) ? `${dVal}T${tEnd}` : '';
      const audVal = (document.getElementById('mtg-audience')?.value || 'Exec Only').trim();
      const descVal = (document.getElementById('mtg-notes')?.value || '').trim();
      const orig = btn.textContent;
      btn.disabled = true; btn.textContent = '⏳ Creating...';
      if (stBox) stBox.classList.add('hidden');
      try {
        const res = await postSheetAction({
          action: 'createMeetingWithMeet',
          title: titleVal,
          startIso,
          endIso,
          audience: audVal,
          attendees: getSelectedMeetingInvitePayload().emails,
          description: descVal,
          recurrence: buildRecurrenceMeta(dVal, document.getElementById('mtg-repeat')?.value || 'none', document.getElementById('mtg-occurrences')?.value || 6).rrule
        });
        if (res && res.ok && res.meetLink) {
          linkInp.value = res.meetLink;
          if (res.calendarEventId) document.getElementById('mtg-cal-event-id').value = res.calendarEventId;
          stBox.className = 'mt-1 text-[11px] text-lime-300';
          stBox.textContent = '✓ Meet link generated! Click Save Meeting to persist.';
          stBox.classList.remove('hidden');
          if (typeof showToast === 'function') showToast('Google Meet link created!');
        } else {
          stBox.className = 'mt-1 text-[11px] text-amber-300';
          stBox.textContent = (res && res.message) || 'Could not auto-generate Meet link — paste one manually or enable Google Calendar API in Apps Script.';
          stBox.classList.remove('hidden');
        }
      } catch (err) {
        stBox.className = 'mt-1 text-[11px] text-rose-300';
        stBox.textContent = 'Error creating Meet link: ' + (err && err.message || err);
        stBox.classList.remove('hidden');
      } finally {
        btn.disabled = false; btn.textContent = orig;
      }
    });
    document.getElementById('meeting-modal-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = (document.getElementById('mtg-title')?.value || '').trim();
      const date = (document.getElementById('mtg-date')?.value || '').trim();
      const startTime = (document.getElementById('mtg-start-time')?.value || '').trim();
      if (!title || !date || !startTime) {
        if (typeof showToast === 'function') showToast('Please enter a Meeting Title, Date, and Start Time.', true);
        return;
      }
      const endTime = (document.getElementById('mtg-end-time')?.value || '').trim();
      const startStr = `${date} ${startTime}`;
      const endStr = endTime ? `${date} ${endTime}` : '';
      const idx = parseInt(document.getElementById('mtg-edit-idx').value, 10);
      const isEdit = !isNaN(idx) && idx >= 0 && state.events && state.events[idx];
      const existing = isEdit ? state.events[idx] : {};
      const selectedAudience = document.getElementById('mtg-audience').value || 'Exec Only';
      const selectedInvitePayload = getSelectedMeetingInvitePayload();
      if (/^specific\s+people$/i.test(selectedAudience) && !String(selectedInvitePayload.emailsStr || '').trim()) {
        if (typeof showToast === 'function') showToast('Please pick at least one person for a Specific People meeting.', true);
        return;
      }
      const rowObj = Object.assign({}, existing, {
        'Event ID': existing['Event ID'] || ('MTG-' + Date.now().toString(36).toUpperCase()),
        'Event Type': 'Meeting',
        'Event Name': title,
        'Start Date': startStr,
        'End Date': endStr,
        'Meeting Audience': selectedAudience,
        'Invited Emails': selectedInvitePayload.emailsStr,
        'Invited Names': selectedInvitePayload.namesStr,
        'Status': document.getElementById('mtg-status').value || 'Scheduled',
        'Location': (document.getElementById('mtg-location')?.value || '').trim(),
        'Meet Link': (document.getElementById('mtg-meet-link')?.value || '').trim(),
        'Agenda URL': (document.getElementById('mtg-agenda-url')?.value || '').trim(),
        'Meeting Notes': (document.getElementById('mtg-notes')?.value || '').trim(),
        'Calendar Event ID': (document.getElementById('mtg-cal-event-id')?.value || '').trim(),
        'Suggested Times': existing['Suggested Times'] || '[]'
      });
      // Preserve non-enumerable _docId if present on edit
      if (isEdit && existing._docId) {
        Object.defineProperty(rowObj, '_docId', { value: existing._docId, enumerable: false, configurable: true, writable: true });
      }
      if (!Array.isArray(state.events)) state.events = [];
      const repeatMode = (!isEdit && document.getElementById('mtg-repeat')?.value) || 'none';
      const occCount = Math.max(2, Math.min(24, parseInt(document.getElementById('mtg-occurrences')?.value, 10) || 6));
      if (!isEdit && repeatMode !== 'none') {
        const seriesId = 'SER-' + Date.now().toString(36).toUpperCase();
        const meta = buildRecurrenceMeta(date, repeatMode, occCount);
        const dates = computeRecurringDates(date, repeatMode, occCount);
        const createdObjs = dates.map((dStr, i) => Object.assign({}, rowObj, {
          'Event ID': 'MTG-' + Date.now().toString(36).toUpperCase() + '-' + String(i + 1).padStart(2, '0'),
          'Start Date': `${dStr} ${startTime}`,
          'End Date': endTime ? `${dStr} ${endTime}` : '',
          'Series ID': seriesId,
          'Recurrence': meta.label
        }));
        createdObjs.forEach((o) => state.events.push(o));
        closeMeetingModal();
        renderEvents();
        if (typeof window.magbV2RefreshHome === 'function') window.magbV2RefreshHome();
        const saveBtn = document.getElementById('btn-save-meeting-modal');
        if (saveBtn) saveBtn.disabled = true;
        try {
          for (const o of createdObjs) {
            await postSheetAction({ action: 'upsertRow', sheetName: 'Events', rowIndex: null, rowObj: o });
          }
          if (typeof showToast === 'function') showToast(`Created ${createdObjs.length} recurring meetings!`);
          if (document.getElementById('mtg-email-invitees')?.checked && createdObjs.length) {
            const firstObj = createdObjs[0];
            const recips = window.magbResolveMeetingRecipients(firstObj);
            if (recips.emails.length) {
              const eRes = await postSheetAction({
                action: 'sendMeetingInviteEmail',
                mode: 'invite',
                recipients: recips.emails,
                title: firstObj['Event Name'] + (firstObj['Recurrence'] ? ' (' + firstObj['Recurrence'] + ')' : ''),
                startDate: firstObj['Start Date'],
                audience: recips.audience,
                location: firstObj['Location'],
                meetLink: firstObj['Meet Link'],
                agendaUrl: firstObj['Agenda URL'],
                notes: firstObj['Meeting Notes']
              });
              if (typeof showToast === 'function') showToast(eRes && eRes.ok ? (eRes.message || 'Invites emailed!') : ((eRes && eRes.message) || 'Email failed.'), !(eRes && eRes.ok));
            }
          }
        } catch (err) {
          if (typeof showToast === 'function') showToast('Some occurrences failed to save: ' + (err && err.message || err), true);
        } finally {
          if (saveBtn) saveBtn.disabled = false;
        }
        return;
      }
      if (isEdit) state.events[idx] = rowObj;
      else state.events.push(rowObj);
      closeMeetingModal();
      renderEvents();
      if (typeof window.magbV2RefreshHome === 'function') window.magbV2RefreshHome();
      const saveBtn = document.getElementById('btn-save-meeting-modal');
      if (saveBtn) saveBtn.disabled = true;
      try {
        const res = await postSheetAction({ action: 'upsertRow', sheetName: 'Events', rowIndex: existing._row || null, rowObj });
        if (res && res.ok === false) {
          if (typeof showToast === 'function') showToast(res.error || 'Could not save meeting.', true);
        } else {
          if (typeof showToast === 'function') showToast(isEdit ? 'Meeting updated!' : 'Meeting added!');
          if (document.getElementById('mtg-email-invitees')?.checked) {
            const recips = window.magbResolveMeetingRecipients(rowObj);
            if (recips.emails.length) {
              const eRes = await postSheetAction({
                action: 'sendMeetingInviteEmail',
                mode: 'invite',
                recipients: recips.emails,
                title: rowObj['Event Name'],
                startDate: rowObj['Start Date'],
                audience: recips.audience,
                location: rowObj['Location'],
                meetLink: rowObj['Meet Link'],
                agendaUrl: rowObj['Agenda URL'],
                notes: rowObj['Meeting Notes']
              });
              if (typeof showToast === 'function') showToast(eRes && eRes.ok ? (eRes.message || 'Invites emailed!') : ((eRes && eRes.message) || 'Email failed.'), !(eRes && eRes.ok));
            }
          }
        }
      } catch (err) {
        if (typeof showToast === 'function') showToast('Save failed: ' + (err && err.message || err), true);
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    });
    document.getElementById('btn-add-merch').addEventListener('click', () => openRecordModal('inventory', -1));
    document.getElementById('btn-add-raffle').addEventListener('click', () => openRecordModal('raffles', -1));
    document.getElementById('btn-add-basket').addEventListener('click', () => openRecordModal('baskets', -1));
    document.getElementById('btn-add-auction').addEventListener('click', () => openRecordModal('auctions', -1));
    document.getElementById('auction-search').addEventListener('input', renderAuctions);
    document.querySelectorAll('[data-raffle-sub]').forEach((b) => b.addEventListener('click', () => switchRaffleSubTab(b.dataset.raffleSub)));
    document.querySelectorAll('[data-merch-sub]').forEach((b) => b.addEventListener('click', () => switchMerchSubTab(b.dataset.merchSub)));
    document.querySelectorAll('[data-income-pill]').forEach((b) => b.addEventListener('click', () => switchIncomePill(b.dataset.incomePill)));
    document.querySelectorAll('[data-mem-sub]').forEach((b) => b.addEventListener('click', () => switchMemberSubTab(b.dataset.memSub)));
    document.querySelectorAll('[data-inv-sub]').forEach((b) => b.addEventListener('click', () => switchInventorySubTab(b.dataset.invSub)));
    document.querySelectorAll('[data-sp-sub]').forEach((b) => b.addEventListener('click', () => switchSetsProjectsSubTab(b.dataset.spSub)));
    document.querySelectorAll('[data-fin-sub]').forEach((b) => b.addEventListener('click', () => switchFinanceSubTab(b.dataset.finSub)));
    document.getElementById('btn-close-basket').addEventListener('click', () => document.getElementById('basket-modal').classList.add('hidden'));
    document.getElementById('btn-cancel-basket').addEventListener('click', () => document.getElementById('basket-modal').classList.add('hidden'));
    document.getElementById('btn-add-expense').addEventListener('click', () => openRecordModal('expenses', -1));
    document.getElementById('btn-scan-expense')?.addEventListener('click', () => { openRecordModal('expenses', -1); document.querySelector('#record-fields [data-photo-file]')?.click(); });
    document.getElementById('btn-add-member').addEventListener('click', () => openRecordModal('members', -1));
    document.getElementById('btn-add-project').addEventListener('click', () => openRecordModal('projects', -1));
    document.getElementById('proj-search').addEventListener('input', renderProjects);
    document.getElementById('proj-hide-done').addEventListener('change', renderProjects);
    document.getElementById('proj-sort').addEventListener('change', renderProjects);
    document.getElementById('proj-funding-filter')?.addEventListener('change', renderProjects);
    document.getElementById('finance-year-select')?.addEventListener('change', () => {
      if (finSubTab === 'expenses') renderExpenses();
      else renderTreasury();
    });
    document.getElementById('member-year-select')?.addEventListener('change', () => renderMembers());


    document.getElementById('btn-scan-rockland-emails')?.addEventListener('click', async () => {
        if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
        showToast('Scanning Zeffy confirmation emails...');
        const res = await postSheetAction({ action: 'syncFinanceAlerts', daysBack: 30 });
        if (res && typeof res.addedDonations === 'number') {
          showToast(`Zeffy sync complete: +${res.addedDonations} donations, +${res.addedDues || 0} dues (${res.skipped || 0} skipped).`);
          syncFromSheet(true);
        } else {
          showToast('Zeffy email sync triggered — refreshing sheet...');
        }
      });
      document.getElementById('btn-install-rockland-trigger')?.addEventListener('click', async () => {
        if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
        const res = await postSheetAction({ action: 'installFinanceTrigger' });
        if (res && res.ok) {
          if (!state.financeSyncMeta) state.financeSyncMeta = {};
          state.financeSyncMeta.triggerActive = true;
          renderTreasury();
        }
        showToast((res && res.message) ? res.message : 'Hourly Rockland & Zeffy email auto-sync trigger enabled!');
      });
      document.getElementById('btn-save-bank-bal')?.addEventListener('click', () => {
      const val = parseFloat(document.getElementById('verified-bank-input')?.value || '');
      if (isNaN(val)) { showToast('Enter a valid bank balance amount'); return; }
      const asOf = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      state.verifiedBank = { balance: val, asOf };
      postSheetAction({ action: 'saveBankBalance', balance: val, asOf });
      playProtonPowerUp();
      renderTreasury();
      showToast(`Verified Rockland Trust balance updated (${fmtMoney(val)})`);
    });
    document.getElementById('proj-filter-all').addEventListener('click', () => {
      projFilter = 'all';
      document.getElementById('proj-filter-all').className = 'px-3 py-1.5 text-xs font-semibold bg-slate-800 text-white';
      document.getElementById('proj-filter-help').className = 'px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-pink-300';
      renderProjects();
    });
    document.getElementById('proj-filter-help').addEventListener('click', () => {
      projFilter = 'help';
      document.getElementById('proj-filter-help').className = 'px-3 py-1.5 text-xs font-semibold bg-pink-500/20 text-pink-300';
      document.getElementById('proj-filter-all').className = 'px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white';
      renderProjects();
    });
    document.getElementById('btn-add-doc').addEventListener('click', () => openRecordModal('docs', -1));

    document.getElementById('btn-close-photo-modal').addEventListener('click', () => document.getElementById('photo-modal').classList.add('hidden'));

    // === v1.7.69 AI ASSISTANT HANDLERS ===
    let aiOutputCtx = null;
    function setAiOutputLoader(active, label) {
      const txtEl = document.getElementById('ai-output-text');
      if (!txtEl || !txtEl.parentElement) return;
      let bar = document.getElementById('ai-output-loader-bar');
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'ai-output-loader-bar';
        bar.style.cssText = 'padding:10px 12px;margin-bottom:8px;border:1px solid var(--accent, #84cc16);background:rgba(15,23,42,0.85);text-align:center;font-size:12px;font-weight:800;color:#e2e8f0;letter-spacing:0.05em;text-transform:uppercase;';
        txtEl.parentElement.insertBefore(bar, txtEl);
      }
      if (active) {
        bar.innerHTML = `<div>✨ ${label || 'Gemini is analyzing'}<span class="v2-thinking-dots"><span></span><span></span><span></span></span></div><div class="v2-pke-bar"></div>`;
        bar.style.display = 'block';
      } else {
        bar.style.display = 'none';
      }
    }
    async function runAiOutputModal() {
      if (!aiOutputCtx) return;
      const txtEl = document.getElementById('ai-output-text');
      const modeBar = document.getElementById('ai-draft-mode-bar');
      txtEl.value = '';
      setAiOutputLoader(true, aiOutputCtx.type === 'eventDraft' ? 'Drafting post with Gemini' : 'Generating executive summary');
      if (aiOutputCtx.type === 'eventDraft') {
        modeBar.classList.remove('hidden');
        modeBar.querySelectorAll('[data-ai-mode]').forEach((b) => {
          const active = b.dataset.aiMode === aiOutputCtx.mode;
          b.className = active ? 'px-3 py-1 rounded-lg text-xs font-bold bg-lime-400 text-slate-950' : 'px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 border border-slate-700';
        });
        const evt = aiOutputCtx.evt;
        const title = evt['Event Name'] || '';
        const rsvpNames = (state.rsvps || []).filter((r) => String(r['Event Name'] || '').trim().toLowerCase() === title.trim().toLowerCase() && String(r['Response'] || '').toLowerCase() === 'yes').map((r) => r['Member Name']);
        const propNames = String(evt['Checklist'] || '').split('|').map((s) => s.split(':')[0].trim()).filter(Boolean);
        let res = null;
        let draftErr = '';
        try {
          res = await runAiActionWithTimeout({ action: 'aiDraftEventPost', mode: aiOutputCtx.mode, eventObj: evt, rsvpNames, propNames }, 25000);
        } catch (err) {
          draftErr = (err && err.message) ? err.message : 'Could not generate draft.';
        } finally {
          setAiOutputLoader(false);
        }
        txtEl.value = (res && res.ok) ? res.draft : ((res && res.message) ? res.message : (draftErr || 'Could not generate draft.'));
      } else if (aiOutputCtx.type === 'boardSummary') {
        modeBar.classList.add('hidden');
        let res = null;
        let sumErr = '';
        try {
          res = await runAiActionWithTimeout({ action: 'aiSummarizeBoardReport', kind: aiOutputCtx.kind, itemsSummary: aiOutputCtx.itemsSummary }, 25000);
        } catch (err) {
          sumErr = (err && err.message) ? err.message : 'Could not generate summary.';
        } finally {
          setAiOutputLoader(false);
        }
        const summaryText = (res && res.ok) ? res.summary : ((res && res.message) ? res.message : (sumErr || 'Could not generate summary.'));
        txtEl.value = summaryText;
        if (res && res.ok && aiOutputCtx.autoEmailTo) {
          const target = aiOutputCtx.autoEmailTo;
          aiOutputCtx.autoEmailTo = '';
          await emailAiOutputText(target);
        }
      }
    }
    async function emailAiOutputText(presetTo) {
      if (!syncUrl) { showToast('Sync URL not configured.', true); return; }
      const txt = (document.getElementById('ai-output-text')?.value || '').trim();
      if (!txt) { showToast('Generate the summary first before emailing.', true); return; }
      const fallbackEmail = (window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || 'david@maghostbusters.com').trim();
      const to = presetTo || await window.magbPrompt({ title: 'Email AI Report', message: 'Send AI report to email address:', defaultValue: fallbackEmail, placeholder: 'name@maghostbusters.com', confirmText: 'Send Email' });
      if (!to || !to.trim()) return;
      const rawTitle = (document.getElementById('ai-output-title')?.textContent || 'MAGB AI Report').replace(/^✨\s*/, '').trim();
      const escHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const htmlBody = `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:680px;color:#0f172a;line-height:1.55;">
        <h2 style="margin:0 0 8px 0;color:#0f172a;border-bottom:2px solid #84cc16;padding-bottom:6px;">${escHtml(rawTitle)}</h2>
        <div style="white-space:pre-wrap;font-size:14px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:14px;">${escHtml(txt)}</div>
        <p style="font-size:11px;color:#64748b;margin-top:12px;">Sent from the Massachusetts Ghostbusters Executive Portal.</p>
      </div>`;
      showToast('Sending AI report email...');
      try {
        const res = await fetch(syncUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            idToken: execIdToken || '',
            action: 'emailReport',
            reportType: (aiOutputCtx && aiOutputCtx.kind === 'finance') ? 'ai_finance' : 'ai_feedback',
            year: (document.getElementById('finance-year-select')?.value || CURRENT_YEAR),
            to: to.trim(),
            subject: rawTitle,
            textBody: rawTitle + '\n\n' + txt,
            htmlBody
          })
        });
        const j = await res.json();
        if (!j || !j.ok) throw new Error((j && j.error) || 'Email failed');
        showToast('AI report emailed to ' + to.trim() + '!');
      } catch (err) {
        showToast('Could not email report: ' + (err && err.message ? err.message : 'Error'), true);
      }
    }
    function openAiEventDraftModal(evt) {
      if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
      aiOutputCtx = { type: 'eventDraft', evt, mode: 'crew' };
      document.getElementById('ai-output-title').textContent = `✨ Draft Post — ${evt['Event Name'] || 'Event'}`;
      document.getElementById('ai-output-modal').classList.remove('hidden');
      runAiOutputModal();
    }
    async function openAiFeedbackSummaryModal(autoEmail) {
      if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
      const lines = (state.feedback || []).slice(0, 60).map((f) => `[${f.event}] (${f.author || 'Member'}): ${f.text}`);
      if (!lines.length) { showToast('No feedback comments yet to summarize.', true); return; }
      let autoEmailTo = '';
      if (autoEmail) {
        const def = (window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || 'david@maghostbusters.com').trim();
        const entered = await window.magbPrompt({ title: 'Email AI Feedback Summary', message: 'Generate & email AI Event Feedback Summary to:', defaultValue: def, placeholder: 'name@maghostbusters.com', confirmText: 'Generate & Email' });
        if (!entered || !entered.trim()) return;
        autoEmailTo = entered.trim();
      }
      aiOutputCtx = { type: 'boardSummary', kind: 'feedback', itemsSummary: lines.join('\n'), autoEmailTo };
      document.getElementById('ai-output-title').textContent = '✨ AI Event Feedback Board Summary';
      document.getElementById('ai-output-modal').classList.remove('hidden');
      runAiOutputModal();
    }
    window.magbRunAiFinanceSummary = async function(autoEmail) {
      if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
      let autoEmailTo = '';
      if (autoEmail) {
        const def = (window.currentUserEmail || localStorage.getItem('magb_exec_user_email') || 'david@maghostbusters.com').trim();
        const entered = await window.magbPrompt({ title: 'Email AI Financial Summary', message: 'Generate & email AI Board Financial Summary to:', defaultValue: def, placeholder: 'name@maghostbusters.com', confirmText: 'Generate & Email' });
        if (!entered || !entered.trim()) return;
        autoEmailTo = entered.trim();
      }
      const fy = typeof getFinanceYear === 'function' ? getFinanceYear() : (document.getElementById('finance-year-select')?.value || CURRENT_YEAR);
      const yrFilter = (d, yrField) => (typeof matchesFinanceYear === 'function' ? matchesFinanceYear(d, yrField) : true);
      const expTotal = (state.expenses || []).filter(r => yrFilter(r['Expense Date'])).reduce((s, r) => s + parseMoney(r['Amount']), 0);
      const depTotal = (state.deposits || []).filter(r => yrFilter(r['Date'])).reduce((s, r) => s + parseMoney(r['Amount']), 0);
      const donTotal = (state.donations || []).filter(r => yrFilter(r['Donation Date'])).reduce((s, r) => s + parseMoney(r['Amount']), 0);
      const disbTotal = (state.disbursements || []).filter(r => yrFilter(r['Date'])).reduce((s, r) => s + parseMoney(r['Amount']), 0);
      const duesRows = (state.dues || []).filter(r => yrFilter(r['Payment Date'], r['Dues Year']));
      const duesTotal = duesRows.reduce((s, r) => s + parseMoney(r['Amount']), 0);
      const bankBal = document.getElementById('stat-bank-verified')?.textContent || 'Not set';
      const lines = [
        `Finance Year Filter: ${fy}`,
        `Verified Bank Balance: ${bankBal}`,
        `Total Expenses (${fy}): ${fmtMoney(expTotal)}`,
        `Bank Deposits (${fy}): ${fmtMoney(depTotal)}`,
        `Direct Donations (${fy}): ${fmtMoney(donTotal)}`,
        `Charity Disbursements (${fy}): ${fmtMoney(disbTotal)}`,
        `Dues Collected (${fy}): ${fmtMoney(duesTotal)} (${duesRows.length} payments logged)`
      ];
      aiOutputCtx = { type: 'boardSummary', kind: 'finance', itemsSummary: lines.join('\n'), autoEmailTo };
      document.getElementById('ai-output-title').textContent = `✨ AI Finance Board Summary (${fy})`;
      document.getElementById('ai-output-modal').classList.remove('hidden');
      runAiOutputModal();
    };
    document.querySelectorAll('#ai-draft-mode-bar [data-ai-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!aiOutputCtx || aiOutputCtx.type !== 'eventDraft') return;
        aiOutputCtx.mode = btn.dataset.aiMode;
        runAiOutputModal();
      });
    });
    document.getElementById('btn-ai-regenerate')?.addEventListener('click', runAiOutputModal);
    document.getElementById('btn-ai-email')?.addEventListener('click', () => emailAiOutputText());
    document.getElementById('btn-ai-copy')?.addEventListener('click', async () => {
      const txt = document.getElementById('ai-output-text')?.value || '';
      if (!txt) return;
      try { await navigator.clipboard.writeText(txt); showToast('Copied to clipboard!'); } catch (e) { showToast('Select text and copy manually.', true); }
    });
    document.getElementById('btn-close-ai-output')?.addEventListener('click', () => document.getElementById('ai-output-modal').classList.add('hidden'));

    // Statement Scanner Modal
    let aiStmtDataUrl = '';
    let aiStmtParsed = [];
    let aiStmtEndBal = '';
    let aiStmtAsOf = '';
    document.getElementById('btn-open-ai-statement')?.addEventListener('click', () => {
      aiStmtDataUrl = ''; aiStmtParsed = []; aiStmtEndBal = ''; aiStmtAsOf = '';
      document.getElementById('ai-stmt-filename').textContent = '';
      document.getElementById('ai-stmt-paste').value = '';
      document.getElementById('ai-stmt-bal-note').textContent = '';
      document.getElementById('ai-stmt-results').classList.add('hidden');
      document.getElementById('btn-ai-stmt-import').classList.add('hidden');
      document.getElementById('ai-statement-modal').classList.remove('hidden');
    });
    ['btn-close-ai-stmt', 'btn-cancel-ai-stmt'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => document.getElementById('ai-statement-modal').classList.add('hidden'));
    });
    document.getElementById('btn-ai-stmt-upload')?.addEventListener('click', () => document.getElementById('ai-stmt-file')?.click());
    let aiStmtFileName = '';
    let aiStmtRawCsvText = '';
    let aiStmtFiles = [];
    function renderAiStmtFileQueue() {
      const lbl = document.getElementById('ai-stmt-filename');
      const clr = document.getElementById('btn-ai-stmt-clear-files');
      if (!lbl) return;
      if (!aiStmtFiles.length) {
        lbl.textContent = '';
        if (clr) clr.classList.add('hidden');
        return;
      }
      const names = aiStmtFiles.map((f) => f.name).join(', ');
      lbl.textContent = `${aiStmtFiles.length} file${aiStmtFiles.length === 1 ? '' : 's'} selected: ${names}`;
      if (clr) clr.classList.remove('hidden');
    }
    document.getElementById('btn-ai-stmt-clear-files')?.addEventListener('click', () => {
      aiStmtFiles = [];
      aiStmtDataUrl = '';
      aiStmtFileName = '';
      aiStmtRawCsvText = '';
      const inp = document.getElementById('ai-stmt-file');
      if (inp) inp.value = '';
      renderAiStmtFileQueue();
    });
    document.getElementById('ai-stmt-file')?.addEventListener('change', async (e) => {
      const list = Array.from((e.target && e.target.files) || []);
      if (!list.length) return;
      const loaded = [];
      for (const f of list) {
        const isCsv = /\.csv$/i.test(f.name || '') || /csv/i.test(f.type || '');
        const csvText = (isCsv && typeof f.text === 'function') ? await f.text() : '';
        const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => res(r.result); r.readAsDataURL(f); });
        loaded.push({ name: f.name || 'file', type: f.type || '', csvText, dataUrl });
      }
      aiStmtFiles = loaded;
      aiStmtFileName = loaded[0].name;
      aiStmtRawCsvText = loaded[0].csvText;
      aiStmtDataUrl = loaded[0].dataUrl;
      renderAiStmtFileQueue();
      const csvCnt = loaded.filter((x) => !!x.csvText).length;
      showToast(`Queued ${loaded.length} file${loaded.length === 1 ? '' : 's'}${csvCnt === loaded.length ? ' (instant local CSV)' : ''} — click ✨ Scan Statement`);
    });
    window.magbScanStatementAction = async function(opts) {
      const source = (opts && opts.source) || document.getElementById('ai-stmt-source')?.value || 'rockland';
      const rawText = (opts && opts.rawText !== undefined) ? String(opts.rawText) : (document.getElementById('ai-stmt-paste')?.value || '').trim();
      const dataUrl = (opts && opts.dataUrl !== undefined) ? String(opts.dataUrl) : aiStmtDataUrl;
      const csvText = (opts && opts.csvText !== undefined) ? String(opts.csvText) : aiStmtRawCsvText;
      const fileName = (opts && opts.fileName !== undefined) ? String(opts.fileName) : aiStmtFileName;
      const useAi = (opts && opts.useAi !== undefined) ? !!opts.useAi : (document.getElementById('ai-stmt-use-ai') ? !!document.getElementById('ai-stmt-use-ai').checked : true);
      const timeoutMs = (opts && opts.timeoutMs) || 45000;

      // 1. Always parse clean CSV files locally in <100ms (even if AI Parser is checked!)
      const isCsvUpload = Boolean(csvText) || /\.csv$/i.test(fileName || '') || /^data:(text\/csv|application\/vnd\.ms-excel)/i.test(dataUrl || '');
      const localCsvCandidate = csvText || (isCsvUpload && /^data:/i.test(dataUrl || '') ? (() => {
        try {
          const b64 = String(dataUrl).split(',')[1] || '';
          return b64 ? atob(b64) : '';
        } catch (_e) { return ''; }
      })() : '');

      if (localCsvCandidate && (isCsvUpload || !useAi)) {
        const parsed = (source === 'zeffy' && typeof window.magbParseZeffyCsvText === 'function')
          ? window.magbParseZeffyCsvText(localCsvCandidate)
          : window.magbParseGenericCsvText(localCsvCandidate, source);
        if (parsed && parsed.length > 0) {
          return { ok: true, localCsv: true, transactions: parsed };
        }
      }
      if (!useAi && rawText && !dataUrl) {
        const parsed = (source === 'zeffy' && typeof window.magbParseZeffyCsvText === 'function')
          ? window.magbParseZeffyCsvText(rawText)
          : window.magbParseGenericCsvText(rawText, source);
        if (parsed && parsed.length > 0) {
          return { ok: true, localCsv: true, transactions: parsed };
        }
      }

      // 2. Use Gemini AI for PDFs, scanned images, or unstructured text with a hard 25s timeout
      if (typeof syncUrl !== 'undefined' && !syncUrl) {
        return { ok: false, message: 'Connect Apps Script Sync first.' };
      }
      const controller = (typeof AbortController === 'function') ? new AbortController() : null;
      let timer = null;
      try {
        const aiPromise = postSheetAction({ action: 'aiParseStatement', source, dataUrl, rawText }, controller ? { signal: controller.signal } : undefined);
        const timeoutPromise = new Promise((_, reject) => {
          timer = setTimeout(() => {
            if (controller) { try { controller.abort(); } catch (_ae) {} }
            reject(new Error('AI scan timed out after 45s. Try uploading a CSV export or pasting text directly.'));
          }, timeoutMs);
        });
        const aiRes = await Promise.race([aiPromise, timeoutPromise]);
        return aiRes || { ok: false, message: 'No response from AI scanner.' };
      } catch (err) {
        return { ok: false, timedOut: true, message: (err && err.message) ? err.message : 'Statement scan failed.' };
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    window.magbScanMultipleStatementFiles = async function(filesList, opts) {
      const source = (opts && opts.source) || 'rockland';
      const useAi = (opts && opts.useAi !== undefined) ? !!opts.useAi : true;
      const timeoutMs = (opts && opts.timeoutMs) || 45000;
      const onProgress = (opts && typeof opts.onProgress === 'function') ? opts.onProgress : null;
      const files = Array.isArray(filesList) ? filesList : [];
      const seenKeys = new Set();
      const combined = [];
      const warnings = [];
      let dupesRemoved = 0;
      let endingBalance = '';
      let asOfDate = '';
      let allLocalCsv = files.length > 0;

      const normKey = (tx) => {
        const oid = String((tx && tx.orderId) || '').trim().toLowerCase();
        if (oid) return 'id:' + oid;
        const dt = String((tx && tx.date) || '').trim();
        const amt = (Math.round(Math.abs(parseFloat(String((tx && tx.amount) || '0').replace(/[^0-9.-]/g, '')) || 0) * 100) / 100).toFixed(2);
        const nm = String((tx && tx.name) || '').trim().toLowerCase().replace(/\s+/g, ' ');
        return `row:${dt}|${amt}|${nm}`;
      };

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        if (onProgress) onProgress(i + 1, files.length, f);
        let fileRes = null;
        try {
          fileRes = await window.magbScanStatementAction({
            source,
            rawText: f.rawText || '',
            dataUrl: f.dataUrl || '',
            csvText: f.csvText || '',
            fileName: f.name || '',
            useAi,
            timeoutMs
          });
        } catch (err) {
          fileRes = { ok: false, message: (err && err.message) ? err.message : 'Scan failed.' };
        }
        if (!fileRes || !fileRes.ok) {
          const errCode = String((fileRes && fileRes.error) || '').trim();
          const errMsg = String((fileRes && (fileRes.message || fileRes.error)) || 'Scan failed').trim();
          warnings.push(`${f.name || 'File ' + (i + 1)}: ${errMsg}`);
          allLocalCsv = false;
          if (fileRes && (fileRes.missingKey || errCode === 'UNAUTHORIZED' || errCode === 'TREASURER_ONLY')) {
            if (i + 1 < files.length) {
              warnings.push(`Stopped batch early (${files.length - i - 1} remaining file${files.length - i - 1 === 1 ? '' : 's'} skipped due to fatal error: ${errMsg}).`);
            }
            break;
          }
          continue;
        }
        if (!fileRes.localCsv) allLocalCsv = false;
        if (fileRes.endingBalance) {
          endingBalance = fileRes.endingBalance;
          asOfDate = fileRes.asOfDate || asOfDate;
        }
        const txs = Array.isArray(fileRes.transactions) ? fileRes.transactions : [];
        for (const tx of txs) {
          const k = normKey(tx);
          if (seenKeys.has(k)) {
            dupesRemoved++;
            continue;
          }
          seenKeys.add(k);
          combined.push(Object.assign({}, tx, { _sourceFile: f.name || '' }));
        }
      }

      return {
        ok: combined.length > 0 || warnings.length === 0,
        localCsv: allLocalCsv,
        transactions: combined,
        warnings,
        dupesRemoved,
        scannedCount: files.length,
        endingBalance,
        asOfDate
      };
    };

    document.getElementById('btn-ai-stmt-scan')?.addEventListener('click', async () => {
      const source = document.getElementById('ai-stmt-source').value;
      const rawText = document.getElementById('ai-stmt-paste').value.trim();
      const useAi = document.getElementById('ai-stmt-use-ai') ? !!document.getElementById('ai-stmt-use-ai').checked : true;
      const queued = aiStmtFiles.length
        ? aiStmtFiles.slice()
        : (rawText ? [{ name: 'Pasted Text', type: 'text/plain', csvText: '', rawText, dataUrl: '' }] : []);
      if (!queued.length) { showToast('Upload one or more files or paste text first.', true); return; }

      const btn = document.getElementById('btn-ai-stmt-scan');
      const orig = btn.textContent;
      btn.disabled = true;
      let res = null;
      try {
        res = await window.magbScanMultipleStatementFiles(queued, {
          source,
          useAi,
          timeoutMs: 45000,
          onProgress: (idx, total) => {
            btn.textContent = total > 1 ? `⏳ Scanning ${idx}/${total}...` : '⏳ Scanning...';
          }
        });
      } catch (scanErr) {
        res = { ok: false, transactions: [], warnings: [(scanErr && scanErr.message) ? scanErr.message : 'Statement scan failed.'] };
      } finally {
        btn.disabled = false;
        btn.textContent = orig;
      }

      const _allFailed = (!res || !res.ok) && (!res || !res.transactions || !res.transactions.length);
      if (_allFailed) {
        res = res || { ok: false, transactions: [], scannedCount: queued.length, warnings: ['Statement scan failed.'] };
        if (!Array.isArray(res.warnings) || !res.warnings.length) {
          res.warnings = [(res.message || res.error || 'Statement scan failed.')];
        }
      }

      aiStmtParsed = res.transactions || [];
      aiStmtEndBal = res.endingBalance || '';
      aiStmtAsOf = res.asOfDate || '';
      document.getElementById('ai-stmt-bal-note').textContent = aiStmtEndBal
        ? `Ending Balance: ${fmtMoney(aiStmtEndBal)}${aiStmtAsOf ? ' (' + aiStmtAsOf + ')' : ''}`
        : (res.localCsv ? `Parsed ${res.scannedCount} CSV file${res.scannedCount === 1 ? '' : 's'} instantly (local)` : '');

      const _reconciled = (typeof window.magbReconcileStatementRows === 'function')
        ? window.magbReconcileStatementRows(aiStmtParsed, source)
        : { annotated: aiStmtParsed.map((tx, i) => ({ tx, i, logged: false, badge: 'New', matchedEvent: null })), missingCount: aiStmtParsed.length, loggedCount: 0, coveredCount: 0 };
      const _annotated = _reconciled.annotated;
      const _newCnt = _reconciled.missingCount;
      const _loggedCnt = _reconciled.loggedCount;
      const listEl = document.getElementById('ai-stmt-list');
      const _warnBanner = (res.warnings && res.warnings.length)
        ? (_allFailed
            ? `<div class="p-3 mb-2 rounded-lg border border-red-400/50 bg-red-500/15 text-[11px] text-red-100 space-y-1"><p class="font-bold text-red-200">✕ Statement scan failed (${res.warnings.length} error${res.warnings.length === 1 ? '' : 's'}):</p><ul class="list-disc pl-4 space-y-0.5">${res.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul></div>`
            : `<div class="p-2 mb-2 rounded-lg border border-amber-400/40 bg-amber-500/10 text-[11px] text-amber-200"><strong>⚠ Some files had issues:</strong> ${res.warnings.map((w) => escapeHtml(w)).join(' • ')}</div>`)
        : '';
      const _dupeNote = res.dupesRemoved ? ` • <strong class="text-sky-300">${res.dupesRemoved} duplicate${res.dupesRemoved === 1 ? '' : 's'} skipped across files</strong>` : '';
      const _mirrorReplaceNotes = [];
      if (source === 'zeffy' && aiStmtParsed.length) {
        const _evSums = {};
        _annotated.forEach(({ tx, matchedEvent }) => {
          if (!matchedEvent || tx.type === 'dues') return;
          const eId = String(matchedEvent['Event ID'] || '').trim();
          if (!eId) return;
          const amt = parseFloat(String(tx.amount || 0).replace(/[^0-9.-]/g, '')) || 0;
          if (!_evSums[eId]) _evSums[eId] = { name: matchedEvent['Event Name'] || eId, sum: 0 };
          _evSums[eId].sum = Math.round((_evSums[eId].sum + amt) * 100) / 100;
        });
        Object.keys(_evSums).forEach((eId) => {
          const canId = 'DON-' + eId + '-ZEFFY';
          const existing = (state.donations || []).find((d) => String(d['Donation ID'] || '').trim() === canId);
          if (!existing) return;
          const hasTags = (Array.isArray(existing.zeffyIds) && existing.zeffyIds.length > 0) || /\[zeffy:/i.test(String(existing['Notes'] || ''));
          const curAmt = parseFloat(String(existing['Amount'] || 0).replace(/[^0-9.-]/g, '')) || 0;
          if (!hasTags && curAmt > 0) {
            _mirrorReplaceNotes.push(`${escapeHtml(_evSums[eId].name)}: replaces untagged mirror <strong>${fmtMoney(curAmt)}</strong> with Zeffy sum <strong>${fmtMoney(_evSums[eId].sum)}</strong>`);
          }
        });
      }
      const _mirrorBanner = _mirrorReplaceNotes.length
        ? `<div class="p-2 mb-2 rounded-lg border border-indigo-400/40 bg-indigo-500/15 text-[11px] text-indigo-100"><strong>↺ Untangling mirror totals:</strong> ${_mirrorReplaceNotes.join(' • ')}</div>`
        : '';
      const _summaryBanner = aiStmtParsed.length
        ? `<div class="p-2 mb-2 rounded-lg border border-sky-400/35 bg-sky-500/10 text-[11px] text-slate-200">Reconciled <strong>${aiStmtParsed.length}</strong> lines from <strong>${res.scannedCount}</strong> file${res.scannedCount === 1 ? '' : 's'}: <strong class="text-lime-300">${_newCnt} new (pre-checked)</strong> • <strong class="text-slate-400">${_loggedCnt} already logged / covered (unchecked)</strong>${_dupeNote}</div>${_mirrorBanner}`
        : '';
      listEl.innerHTML = _warnBanner + (aiStmtParsed.length ? (_summaryBanner + _annotated.map(({ tx, i, logged, badge, matchedEvent }) => {
        const badgeHtml = logged
          ? `<span class="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-slate-800 text-slate-300 border border-slate-700">✓ ${escapeHtml(badge || 'Already Covered')}</span>`
          : `<span class="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-sky-500/20 text-sky-300 border border-sky-400/40">● New</span>`;
        const srcTag = tx._sourceFile ? ` • <span class="text-slate-500">${escapeHtml(tx._sourceFile)}</span>` : '';
        const resolvedAlias = (typeof window.magbResolveMemberAlias === 'function') ? window.magbResolveMemberAlias(tx.name, tx.email) : null;
        const prefillName = resolvedAlias ? resolvedAlias.canonicalName : (tx.name || 'Transaction');
        const prefillAmt = (parseFloat(String(tx.amount || 0).replace(/[^0-9.-]/g, '')) || 0).toFixed(2);
        const prefillDate = String(tx.date || '').slice(0, 10);
        const prefillEvId = matchedEvent ? String(matchedEvent['Event ID'] || '').trim() : '';
        const prefillCat = String(tx.campaign || tx.category || '').trim();
        const evOptions = '<option value="">— No Associated Event —</option>' + (state.events || []).map((ev) => {
          const eid = String(ev['Event ID'] || '').trim();
          const enm = String(ev['Event Name'] || '').trim();
          if (!eid && !enm) return '';
          const sel = (eid && eid === prefillEvId) ? ' selected' : '';
          return `<option value="${escapeHtml(eid)}" data-ev-name="${escapeHtml(enm)}"${sel}>${escapeHtml(enm)}${eid ? ' (' + escapeHtml(eid) + ')' : ''}</option>`;
        }).join('');
        const baseCats = tx.type === 'expense'
          ? ['Supplies', 'Printing & Merch', 'Booth & Logistics', 'Travel / Parking', 'Food / Crew', 'Software & Web', 'Website / Domain (Recurring / Annual)', 'Prop Maintenance & Supplies', 'Booth Graphics', 'Bank / Platform Fees', 'Advertising', 'Gov / Filing Fees (Recurring)', 'Merchandise Purchase', 'Other']
          : tx.type === 'deposit'
            ? ['Zeffy / Website', 'Cash / Check Deposit', 'Etsy Merch / Payout', 'Merchant Return', 'Corporate Matching', 'Other']
            : tx.type === 'dues'
              ? ['Zeffy', 'Cash / Check', 'Dues']
              : ['General Fund', 'Zeffy / Online', 'Cash', 'Check', 'Corporate Matching', 'Etsy Merch / Payout', 'Silent Auction', 'Double Good Popcorn Fundraiser', 'Other'];
        if (prefillCat && !baseCats.includes(prefillCat)) baseCats.unshift(prefillCat);
        const catOptions = baseCats.map((c) => `<option value="${escapeHtml(c)}"${c === prefillCat ? ' selected' : ''}>${escapeHtml(c)}</option>`).join('');
        return `
        <div data-stmt-row="${i}" class="flex items-start gap-2.5 p-2.5 bg-slate-950 border ${logged ? 'border-slate-800/70 opacity-70' : 'border-lime-400/40'} rounded-lg text-xs">
          <input type="checkbox" data-stmt-idx="${i}" ${logged ? '' : 'checked'} class="mt-1 w-4 h-4 accent-lime-400 shrink-0" />
          <div class="flex-1 min-w-0 space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <div class="flex items-center gap-1.5 flex-1 min-w-[160px]">
                <input type="text" data-stmt-field="name" data-stmt-idx="${i}" value="${escapeHtml(prefillName)}" placeholder="Name / Donor / Vendor" class="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-bold text-white" />
                ${badgeHtml}
              </div>
              <div class="flex items-center gap-1">
                <span class="text-[11px] font-bold ${tx.type === 'expense' ? 'text-amber-300' : 'text-lime-300'}">${tx.type === 'expense' ? '-$' : '+$'}</span>
                <input type="number" step="0.01" data-stmt-field="amount" data-stmt-idx="${i}" value="${escapeHtml(prefillAmt)}" class="w-24 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs font-bold text-right ${tx.type === 'expense' ? 'text-amber-300' : 'text-lime-300'}" />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-1.5">
              <input type="date" data-stmt-field="date" data-stmt-idx="${i}" value="${escapeHtml(prefillDate)}" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200" />
              <select data-stmt-field="type" data-stmt-idx="${i}" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-sky-200 font-semibold">
                <option value="expense"${tx.type === 'expense' ? ' selected' : ''}>Expense</option>
                <option value="deposit"${tx.type === 'deposit' ? ' selected' : ''}>Bank Deposit</option>
                <option value="charity"${(tx.type === 'charity' || tx.type === 'disbursement') ? ' selected' : ''}>Charity Disbursement</option>
                <option value="donation"${(tx.type === 'donation' || !['expense','deposit','charity','disbursement','dues'].includes(tx.type)) ? ' selected' : ''}>Donation</option>
                <option value="dues"${tx.type === 'dues' ? ' selected' : ''}>Membership Dues</option>
              </select>
              <select data-stmt-field="category" data-stmt-idx="${i}" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200">${catOptions}</select>
              <select data-stmt-field="event" data-stmt-idx="${i}" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200">${evOptions}</select>
            </div>
            <p class="text-[10px] text-slate-500">${resolvedAlias ? `Alias → ${escapeHtml(resolvedAlias.canonicalName)}` : 'Editable before import'}${srcTag}</p>
          </div>
        </div>`;
      }).join('')) : (_allFailed ? '' : '<p class="text-xs text-slate-400 italic">No transactions detected.</p>'));
      document.getElementById('ai-stmt-results').classList.remove('hidden');
      document.getElementById('btn-ai-stmt-import').classList.toggle('hidden', aiStmtParsed.length === 0);
      if (res.warnings && res.warnings.length) showToast(`${res.warnings.length} file(s) had warnings — check banner.`, true);
    });
    document.getElementById('btn-ai-stmt-toggle-all')?.addEventListener('click', () => {
      const boxes = Array.from(document.querySelectorAll('#ai-stmt-list [data-stmt-idx]'));
      const allChecked = boxes.every((b) => b.checked);
      boxes.forEach((b) => { b.checked = !allChecked; });
    });
    document.getElementById('btn-ai-stmt-import')?.addEventListener('click', async () => {
      const boxes = Array.from(document.querySelectorAll('#ai-stmt-list [data-stmt-idx]:checked'));
      let imported = 0;
      const _replacedUntaggedMirrors = new Set();
      for (const b of boxes) {
        const rowIdx = Number(b.dataset.stmtIdx);
        const origTx = aiStmtParsed[rowIdx];
        if (!origTx) continue;
        const tx = Object.assign({}, origTx);
        const rowEl = document.querySelector(`#ai-stmt-list [data-stmt-row="${rowIdx}"]`);
        if (rowEl) {
          const typeSel = rowEl.querySelector('[data-stmt-field="type"]');
          if (typeSel && typeSel.value) tx.type = typeSel.value;
          const nameInp = rowEl.querySelector('[data-stmt-field="name"]');
          const amtInp = rowEl.querySelector('[data-stmt-field="amount"]');
          const dateInp = rowEl.querySelector('[data-stmt-field="date"]');
          const catSel = rowEl.querySelector('[data-stmt-field="category"]');
          const evSel = rowEl.querySelector('[data-stmt-field="event"]');
          if (nameInp && nameInp.value.trim()) tx.name = nameInp.value.trim();
          if (amtInp && amtInp.value !== '') tx.amount = amtInp.value;
          if (dateInp && dateInp.value) tx.date = dateInp.value;
          if (catSel && catSel.value) { tx.category = catSel.value; tx.campaign = catSel.value; }
          if (evSel) {
            const pickedEvId = String(evSel.value || '').trim();
            const pickedOpt = evSel.options && evSel.options[evSel.selectedIndex];
            const pickedEvName = pickedOpt ? String(pickedOpt.getAttribute('data-ev-name') || '').trim() : '';
            tx.eventId = pickedEvId;
            tx.event = pickedEvName;
          }
        }
        const _aliasRes = (typeof window.magbResolveMemberAlias === 'function') ? window.magbResolveMemberAlias(tx.name, tx.email) : null;
        if (_aliasRes) tx.name = _aliasRes.canonicalName;
        const amt = parseFloat(String(tx.amount || 0).replace(/[^0-9.-]/g, '')) || 0;
        if (amt <= 0) continue;
        const dt = tx.date || TODAY_ISO;
        if (tx.type === 'expense') {
          const row = { 'Expense ID': 'EXP-AI-' + Date.now().toString(36).toUpperCase() + '-' + imported + '-' + Math.random().toString(36).slice(2, 4).toUpperCase(), 'Expense Date': dt, 'Vendor / Payee': tx.name || 'Vendor', 'Category': tx.category || 'Other', 'Purpose / Event Description': tx.notes || 'Imported from statement', 'Amount': amt.toFixed(2), 'Payment Method': 'Rockland Trust **6440' };
          state.expenses.unshift(row);
          postSheetAction({ action: 'upsertRow', sheetName: 'Expenses', rowIndex: null, rowObj: row });
        } else if (tx.type === 'deposit') {
          const row = { 'Deposit ID': 'DEP-AI-' + Date.now().toString(36).toUpperCase() + '-' + imported + '-' + Math.random().toString(36).slice(2, 4).toUpperCase(), 'Date': dt, 'Year': dt.slice(0, 4), 'Source': tx.name || 'Deposit', 'Channel': tx.category || 'Other', 'Account': 'Rockland Trust **6440', 'Amount': amt.toFixed(2), 'Notes': tx.notes || 'Imported from statement' };
          state.deposits.unshift(row);
          postSheetAction({ action: 'upsertRow', sheetName: 'Bank Deposits', rowIndex: null, rowObj: row });
        } else if (tx.type === 'charity' || tx.type === 'disbursement') {
          const row = { 'Disbursement ID': 'DSB-AI-' + Date.now().toString(36).toUpperCase() + '-' + imported + '-' + Math.random().toString(36).slice(2, 4).toUpperCase(), 'Date': dt, 'Charity Recipient': tx.name || 'Charity', 'Associated Event': tx.event || '', 'Disbursement Method': tx.category || 'Rockland Trust **6440', 'Amount': amt.toFixed(2), 'Notes': tx.notes || 'Imported from statement' };
          state.disbursements = state.disbursements || [];
          state.disbursements.unshift(row);
          postSheetAction({ action: 'upsertRow', sheetName: 'Charity Disbursements', rowIndex: null, rowObj: row });
        } else if (tx.type === 'dues') {
          const row = { 'Dues ID': 'DUE-AI-' + Date.now().toString(36).toUpperCase() + '-' + imported + '-' + Math.random().toString(36).slice(2, 4).toUpperCase(), 'Member Name': tx.name || 'Zeffy Payer', 'Payer Email': tx.email || '', 'Dues Year': dt.slice(0, 4), 'Amount': amt.toFixed(2), 'Payment Date': dt, 'Payment Method': 'Zeffy', 'Match Status': 'Unmatched', 'Notes': tx.notes || 'Imported from Zeffy statement' };
          state.dues.unshift(row);
          postSheetAction({ action: 'upsertRow', sheetName: 'Membership Dues', rowIndex: null, rowObj: row });
        } else {
          const matchedEv = (typeof window.magbFindEventForZeffyCampaign === 'function')
            ? window.magbFindEventForZeffyCampaign(tx.event || tx.campaign || tx.category || '', tx.eventId || '')
            : ((typeof magbFindEventForDonation === 'function') ? magbFindEventForDonation(tx.event || tx.category || '', tx.eventId || '') : null);
          const evName = matchedEv ? String(matchedEv['Event Name'] || '').trim() : '';
          const evId = matchedEv ? String(matchedEv['Event ID'] || '').trim() : '';
          const zid = String(tx.orderId || '').trim();
          if (matchedEv && evId) {
            // Canonical event roll-up doc DON-<EVENT_ID>-ZEFFY (zero tiny $3/$5 duplicates!)
            const canonicalId = 'DON-' + evId + '-ZEFFY';
            let rollup = (state.donations || []).find((d) => String(d['Donation ID'] || '').trim() === canonicalId);
            if (!rollup) {
              rollup = {
                'Donation ID': canonicalId,
                'Donation Date': dt,
                'Donor Name': 'Event: ' + evName,
                'Associated Event': evName,
                'Event ID': evId,
                'Amount': '0.00',
                'Donation Method': 'Zeffy / Online',
                'Designation': 'General Fund',
                'zeffyIds': [],
                'Notes': `Synced from Zeffy (${evName})`
              };
              state.donations.unshift(rollup);
            }
            const zArr = Array.isArray(rollup.zeffyIds) ? rollup.zeffyIds.slice() : [];
            const rNotes = String(rollup['Notes'] || '');
            if (zid && (zArr.includes(zid) || rNotes.includes(`[zeffy:${zid}]`))) {
              continue; // already imported — zero double-counting!
            }
            const hasExistingTags = zArr.length > 0 || /\[zeffy:/i.test(rNotes);
            const rawPrevAmt = parseFloat(String(rollup['Amount'] || '0').replace(/[^0-9.-]/g, '')) || 0;
            let prevAmt = rawPrevAmt;
            if (!hasExistingTags && !_replacedUntaggedMirrors.has(canonicalId)) {
              // Untagged mirror card from Event backfill/save — replace instead of double-counting!
              prevAmt = 0;
              _replacedUntaggedMirrors.add(canonicalId);
            }
            rollup['Amount'] = (Math.round((prevAmt + amt) * 100) / 100).toFixed(2);
            if (zid) {
              zArr.push(zid);
              rollup.zeffyIds = zArr;
              rollup['Notes'] = `${rNotes} [zeffy:${zid}]`.trim();
            }
            postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: rollup._row || null, rowObj: rollup });
            if (typeof magbSyncDonationChannelToEvent === 'function') {
              magbSyncDonationChannelToEvent(evName, evId, 'Zeffy / Online');
            }
          } else if (typeof window.magbIsWebsiteDonationsCampaign === 'function' && window.magbIsWebsiteDonationsCampaign([tx.campaign, tx.category, tx.notes, tx.name].filter(Boolean).join(' '))) {
            // Year-scoped Website Donations roll-up doc DON-WEB-<YEAR>-ZEFFY
            const webYear = (dt && /^\d{4}/.test(dt)) ? dt.slice(0, 4) : String(new Date().getFullYear());
            const webCanonicalId = 'DON-WEB-' + webYear + '-ZEFFY';
            let webRollup = (state.donations || []).find((d) => String(d['Donation ID'] || '').trim() === webCanonicalId);
            if (!webRollup) {
              webRollup = {
                'Donation ID': webCanonicalId,
                'Donation Date': dt,
                'Donor Name': `Website Donations (${webYear})`,
                'Associated Event': grp.event || '',
                'Event ID': '',
                'Amount': '0.00',
                'Donation Method': 'Zeffy / Online',
                'Designation': 'General Fund',
                'zeffyIds': [],
                'Notes': `Synced from Zeffy Website Donations (${webYear})`
              };
              state.donations.unshift(webRollup);
            }
            const wzArr = Array.isArray(webRollup.zeffyIds) ? webRollup.zeffyIds.slice() : [];
            const wNotes = String(webRollup['Notes'] || '');
            if (zid && (wzArr.includes(zid) || wNotes.includes(`[zeffy:${zid}]`))) {
              continue;
            }
            const prevWebAmt = parseFloat(String(webRollup['Amount'] || '0').replace(/[^0-9.-]/g, '')) || 0;
            webRollup['Amount'] = (Math.round((prevWebAmt + amt) * 100) / 100).toFixed(2);
            const donorTxt = (tx.name && !/^unknown donor$/i.test(tx.name)) ? ` | ${dt}: ${tx.name} $${amt.toFixed(2)}` : '';
            let nextWebNotes = wNotes + donorTxt;
            if (zid) {
              wzArr.push(zid);
              webRollup.zeffyIds = wzArr;
              nextWebNotes = `${nextWebNotes} [zeffy:${zid}]`.trim();
            }
            webRollup['Notes'] = nextWebNotes;
            postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: webRollup._row || null, rowObj: webRollup });
          } else {
            const noteParts = [tx.notes || tx.campaign || tx.category || 'Imported from Zeffy statement'];
            if (zid) noteParts.push(`[zeffy:${zid}]`);
            const row = {
              'Donation ID': 'DON-AI-' + Date.now().toString(36).toUpperCase() + '-' + imported + '-' + Math.random().toString(36).slice(2, 4).toUpperCase(),
              'Donation Date': dt,
              'Donor Name': tx.name || 'Unknown Donor',
              'Associated Event': '',
              'Event ID': '',
              'Amount': amt.toFixed(2),
              'Donation Method': 'Zeffy / Online',
              'Designation': 'General Fund',
              'zeffyIds': zid ? [zid] : [],
              'Notes': noteParts.filter(Boolean).join(' • ')
            };
            state.donations.unshift(row);
            postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: null, rowObj: row });
          }
        }
        imported++;
      }
      if (aiStmtEndBal && document.getElementById('ai-stmt-source').value === 'rockland') {
        const balNum = parseFloat(aiStmtEndBal);
        if (!isNaN(balNum)) {
          state.verifiedBank = { balance: balNum, asOf: aiStmtAsOf || TODAY_ISO };
          postSheetAction({ action: 'saveBankBalance', balance: balNum, asOf: aiStmtAsOf || TODAY_ISO });
        }
      }
      saveState();
      render();
      document.getElementById('ai-statement-modal').classList.add('hidden');
      playProtonPowerUp();
      showToast(`Imported ${imported} statement transactions!`);
    });

    // Smart Zeffy Dues AI Matcher (v2.2.136: instant local exact match + alias + duesId + Email Address)
    window.magbRunSmartDuesMatch = async function(opts) {
      const skipAi = !!(opts && opts.skipAi);
      const unmatchedDues = (state.dues || []).filter((d) => String(d['Match Status'] || '').toLowerCase() === 'unmatched');
      if (!unmatchedDues.length) {
        if (typeof showToast === 'function') showToast('No unlinked Zeffy dues right now.');
        return { ok: true, exactMatches: 0, aliasMatches: 0, aiMatches: 0, duplicates: 0, notOnRoster: 0, selections: [] };
      }
      const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const allMembers = (state.members || []).filter((mem) => String(mem['Full Name'] || '').trim());
      const matchedRows = (state.dues || []).filter((r) => String(r['Match Status'] || '').toLowerCase() === 'matched');
      const selects = Array.from(document.querySelectorAll('#dues-unmatched-list select[data-dues-id]'));
      const findSelectByDuesId = (duesId) => selects.find((s) => s.getAttribute('data-dues-id') === String(duesId || '').trim());
      const applySelect = (duesId, fullName) => {
        const sel = findSelectByDuesId(duesId);
        if (!sel || !fullName) return false;
        const opt = Array.from(sel.options || []).find((o) => o.value === fullName);
        if (opt) { sel.value = opt.value; return true; }
        return false;
      };
      window.__magbDuesMatchSuggestions = window.__magbDuesMatchSuggestions || {};
      let exactMatches = 0, aliasMatches = 0, aiMatches = 0, duplicates = 0;
      const selections = [];
      const ambiguous = [];

      unmatchedDues.forEach((d) => {
        const dId = String(d['Dues ID'] || '').trim();
        const dNm = norm(d['Member Name']);
        const dEm = norm(d['Payer Email']);
        const dYr = String(d['Dues Year'] || '').trim();
        const aliasHit = (typeof window.magbResolveMemberAlias === 'function') ? window.magbResolveMemberAlias(d['Member Name'], d['Payer Email']) : null;
        let memHit = null;
        let how = '';
        if (aliasHit) {
          memHit = allMembers.find((mm) => String(mm['Member ID'] || '').trim() === aliasHit.canonicalMemberId || norm(mm['Full Name']) === norm(aliasHit.canonicalName));
          if (memHit) how = 'alias';
        }
        if (!memHit && dEm) {
          memHit = allMembers.find((mm) => {
            const e1 = norm(mm['Email Address']);
            const e2 = norm(mm['Email']);
            const e3 = norm(mm['Secondary Email']);
            return (e1 && e1 === dEm) || (e2 && e2 === dEm) || (e3 && e3 === dEm);
          });
          if (memHit) how = 'email';
        }
        if (!memHit && dNm) {
          memHit = allMembers.find((mm) => norm(mm['Full Name']) === dNm);
          if (memHit) how = 'name';
        }
        if (!memHit && dNm) {
          memHit = allMembers.find((mm) => {
            const rawAlias = String(mm['Legal / Dues Name (Alias)'] || mm['Legal Name'] || mm['Dues Alias'] || mm['Alias'] || '');
            if (!rawAlias.trim()) return false;
            return rawAlias.split(/[,;\n]+/).map(norm).filter(Boolean).includes(dNm);
          });
          if (memHit) how = 'alias';
        }
        const targetName = memHit ? String(memHit['Full Name'] || '').trim() : (aliasHit ? aliasHit.canonicalName : '');
        const isDup = matchedRows.some((md) => {
          const mYr = String(md['Dues Year'] || '').trim();
          if (mYr && dYr && mYr !== dYr) return false;
          const mNm = norm(md['Member Name']);
          const mEm = norm(md['Payer Email']);
          return (dEm && mEm && dEm === mEm) || (dNm && mNm && dNm === mNm) || (targetName && mNm === norm(targetName));
        });
        if (isDup) duplicates++;
        if (targetName) {
          window.__magbDuesMatchSuggestions[dId] = {
            memberName: targetName,
            memberId: memHit ? String(memHit['Member ID'] || '').trim() : (aliasHit ? aliasHit.canonicalMemberId : ''),
            isAlias: how === 'alias',
            isDup: !!isDup
          };
          applySelect(dId, targetName);
          if (how === 'alias') aliasMatches++; else exactMatches++;
          selections.push({ duesId: dId, matchedName: targetName, method: how || 'alias', isDuplicate: isDup });
        } else {
          ambiguous.push({ duesId: dId, payerName: d['Member Name'] || '', payerEmail: d['Payer Email'] || '', amount: d['Amount'] || '' });
        }
      });

      // Only call Gemini for rows that didn't match locally!
      let aiError = '';
      if (ambiguous.length && !skipAi && typeof syncUrl !== 'undefined' && syncUrl) {
        const memberRoster = allMembers.map((mem) => ({
          name: mem['Full Name'] || '',
          email: mem['Email Address'] || mem['Email'] || '',
          secondaryEmail: mem['Secondary Email'] || '',
          status: mem['Status'] || ''
        }));
        const res = await postSheetAction({ action: 'aiMatchZeffyDues', unmatchedRows: ambiguous, memberRoster });
        if (res && res.ok && Array.isArray(res.matches)) {
          res.matches.forEach((mt) => {
            if (!mt || !mt.suggestedMember) return;
            const dId = String(mt.duesId || '').trim();
            if (dId) {
              const memObj = allMembers.find((mm) => String(mm['Full Name'] || '').trim() === mt.suggestedMember);
              window.__magbDuesMatchSuggestions[dId] = {
                memberName: mt.suggestedMember,
                memberId: memObj ? String(memObj['Member ID'] || '').trim() : '',
                isAlias: false,
                isDup: false
              };
              if (applySelect(dId, mt.suggestedMember)) {
                aiMatches++;
                selections.push({ duesId: dId, matchedName: mt.suggestedMember, method: 'ai', isDuplicate: false });
              }
            } else if (mt.payerName) {
              const rowFallback = selects.find((s) => (s.closest('div')?.parentElement?.textContent || '').includes(mt.payerName));
              if (rowFallback) {
                const opt = Array.from(rowFallback.options || []).find((o) => o.value === mt.suggestedMember);
                if (opt) { rowFallback.value = opt.value; aiMatches++; }
              }
            }
          });
        } else if (res && !res.ok && res.message) {
          aiError = res.message;
        }
      }

      const matchedTotal = exactMatches + aliasMatches + aiMatches;
      const notOnRoster = Math.max(0, unmatchedDues.length - matchedTotal);
      const parts = [];
      parts.push(`${exactMatches} exact match${exactMatches === 1 ? '' : 'es'}`);
      if (aliasMatches) parts.push(`${aliasMatches} alias match${aliasMatches === 1 ? '' : 'es'}`);
      if (aiMatches) parts.push(`${aiMatches} AI match${aiMatches === 1 ? '' : 'es'}`);
      parts.push(`${duplicates} possible duplicate${duplicates === 1 ? '' : 's'}`);
      parts.push(`${notOnRoster} not on roster`);
      const summaryMsg = parts.join(' • ') + (aiError ? ` (AI skipped: ${aiError})` : '');
      window.__magbDuesMatchSummary = summaryMsg;
      const sumEl = document.getElementById('dues-ai-match-summary');
      if (sumEl) { sumEl.textContent = summaryMsg; sumEl.classList.remove('hidden'); }
      const safeBtn = document.getElementById('btn-link-all-safe-dues');
      if (safeBtn) {
        const safeCnt = unmatchedDues.filter((dd) => {
          const s = window.__magbDuesMatchSuggestions[String(dd['Dues ID'] || '').trim()];
          return s && s.memberName && !s.isDup;
        }).length;
        safeBtn.textContent = `✓ Link All Safe Matches (${safeCnt})`;
        safeBtn.classList.toggle('hidden', safeCnt === 0);
      }
      return { ok: true, exactMatches, aliasMatches, aiMatches, duplicates, notOnRoster, selections, message: summaryMsg };
    };


    // Batch-link all non-duplicate pre-selected matches (leaves possible duplicates untouched!)
    window.magbLinkAllSafeDuesMatches = function() {
      const sugMap = window.__magbDuesMatchSuggestions || {};
      const unmatched = (state.dues || []).filter((d) => String(d['Match Status'] || '').toLowerCase() === 'unmatched');
      let linked = 0, skippedDups = 0;
      unmatched.forEach((d) => {
        const dId = String(d['Dues ID'] || '').trim();
        const sug = sugMap[dId];
        if (!sug || !sug.memberName) return;
        if (sug.isDup) { skippedDups++; return; }
        d['Member Name'] = sug.memberName;
        d['Match Status'] = 'Matched';
        const mem = (state.members || []).find((mm) => String(mm['Full Name'] || '').trim() === sug.memberName);
        if (mem) {
          if (typeof toggleMemberDuesYear === 'function') {
            mem['Dues Paid'] = toggleMemberDuesYear(mem['Dues Paid'], d['Dues Year'] || (typeof CURRENT_YEAR !== 'undefined' ? CURRENT_YEAR : String(new Date().getFullYear())), true);
          }
          postSheetAction({ action: 'upsertRow', sheetName: 'Members', rowIndex: mem._row, rowObj: mem });
        }
        delete sugMap[dId];
        postSheetAction({ action: 'upsertRow', sheetName: 'Membership Dues', rowIndex: d._row || null, rowObj: d });
        linked++;
      });
      if (linked > 0) {
        if (typeof saveState === 'function') saveState();
        if (typeof playProtonPowerUp === 'function') playProtonPowerUp();
        window.__magbDuesMatchSummary = `Linked ${linked} safe match${linked === 1 ? '' : 'es'}` + (skippedDups ? ` • ${skippedDups} possible duplicate${skippedDups === 1 ? '' : 's'} left for review` : '');
        if (typeof renderTreasury === 'function') renderTreasury();
        if (typeof showToast === 'function') showToast(window.__magbDuesMatchSummary);
      }
      return { ok: true, linked, skippedDups };
    };

    document.getElementById('btn-ai-match-dues')?.addEventListener('click', async () => {
      const btn = document.getElementById('btn-ai-match-dues');
      const orig = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Matching...'; }
      const out = await window.magbRunSmartDuesMatch();
      if (btn) { btn.disabled = false; btn.textContent = orig; }
      playProtonPowerUp();
      showToast(out && out.message ? out.message : 'Matching complete.');
    });

        document.getElementById('btn-close-record').addEventListener('click', () => document.getElementById('record-modal').classList.add('hidden'));
    document.getElementById('btn-cancel-record').addEventListener('click', () => document.getElementById('record-modal').classList.add('hidden'));
    document.getElementById('split-target-loc').addEventListener('change', (e) => {
      const wrap = document.getElementById('split-new-loc-wrap');
      if (e.target.value === '__ADD_NEW__') {
        wrap.classList.remove('hidden');
        document.getElementById('split-new-loc-input').focus();
      } else {
        wrap.classList.add('hidden');
      }
    });
    document.getElementById('btn-add-split-loc').addEventListener('click', () => {
      const inp = document.getElementById('split-new-loc-input');
      const val = inp.value.trim();
      if (!val) return;
      if (!state.locations.includes(val)) {
        state.locations.push(val);
        postSheetAction({ action: 'upsertRow', sheetName: 'Storage Locations', rowIndex: null, rowObj: { 'Location ID': 'LOC-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(), 'Location Name': val } });
      }
      refreshDatalists();
      const sel = document.getElementById('split-target-loc');
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      sel.insertBefore(opt, sel.lastElementChild);
      sel.value = val;
      inp.value = '';
      document.getElementById('split-new-loc-wrap').classList.add('hidden');
      showToast(`Added "${val}" to Storage Locations!`);
    });

    document.getElementById('btn-close-split').addEventListener('click', () => document.getElementById('split-modal').classList.add('hidden'));
    document.getElementById('btn-cancel-split').addEventListener('click', () => document.getElementById('split-modal').classList.add('hidden'));

    const THEME_KEY = 'magb_theme_v1';
    const SFX_KEY = 'magb_v2_sfx';
    const GLITCH_KEY = 'magb_glitch_v1';
    try {
      const savedSfx = localStorage.getItem(SFX_KEY);
      sfxEnabled = savedSfx === '1';
      const savedGlitch = localStorage.getItem(GLITCH_KEY);
      if (savedGlitch !== null) glitchEnabled = savedGlitch === '1';
    } catch (e) {}

    function applyTheme(mode) {
      const norm = mode === 'hardcore' ? 'synthwave' : (mode === 'nostromo' ? 'default' : mode);
      const valid = ['default', 'synthwave', 'gb1984', 'gb1989', 'gb2016', 'rgb'];
      const m = valid.includes(norm) ? norm : 'default';
      document.body.classList.remove('light-mode', 'synthwave-hardcore-mode');
      document.body.classList.remove('nostromo-mode');
      document.body.classList.toggle('synthwave-mode', m === 'synthwave');
      document.body.classList.toggle('gb1984-mode', m === 'gb1984');
      document.body.classList.toggle('gb1989-mode', m === 'gb1989');
      document.body.classList.toggle('gb2016-mode', m === 'gb2016');
      document.body.classList.toggle('rgb-mode', m === 'rgb');
      const activeCls = 'px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-700 bg-lime-400 text-slate-950';
      const idleCls = 'px-2.5 py-1.5 text-xs font-bold rounded-lg border border-slate-700 bg-slate-800 text-slate-200';
      valid.forEach((k) => {
        const b = document.getElementById('btn-theme-' + k);
        if (b) b.className = m === k ? activeCls : idleCls;
      });
      try { localStorage.setItem(THEME_KEY, m); } catch (e) {}
    }

    function updateSfxButton() {
      const btn = document.getElementById('btn-toggle-sfx');
      if (!btn) return;
      btn.textContent = sfxEnabled ? 'ON' : 'OFF';
      btn.className = sfxEnabled
        ? 'px-3 py-1.5 text-xs pixel-font rounded-lg border border-slate-700 bg-lime-400 text-slate-950 font-bold'
        : 'px-3 py-1.5 text-xs pixel-font rounded-lg border border-slate-700 bg-slate-800 text-slate-300 font-bold';
    }

    function updateGlitchButton() {
      const btn = document.getElementById('btn-toggle-glitch');
      if (!btn) return;
      btn.textContent = glitchEnabled ? 'ON' : 'OFF';
      btn.className = glitchEnabled
        ? 'px-3 py-1.5 text-xs pixel-font rounded-lg border border-slate-700 bg-lime-400 text-slate-950 font-bold'
        : 'px-3 py-1.5 text-xs pixel-font rounded-lg border border-slate-700 bg-slate-800 text-slate-300 font-bold';
    }

    try { applyTheme(localStorage.getItem(THEME_KEY) || 'default'); } catch (e) { applyTheme('default'); }
    updateSfxButton();
    updateGlitchButton();

    window.magbOpenBackendSettings = function() {
      if (!isAppAdmin) return;
      const gemBox = document.getElementById('settings-gemini-box');
      const gemStat = document.getElementById('gemini-key-status');
      if (gemBox) gemBox.classList.toggle('hidden', !isAppAdmin);
      if (gemStat && state.financeSyncMeta && state.financeSyncMeta.hasGeminiKey) {
        gemStat.innerHTML = '<span class="text-emerald-300 font-semibold">✓ Gemini API key saved</span> — paste a new key anytime to replace it.';
      }
      updateSfxButton();
      updateGlitchButton();
      if (typeof renderNotificationSettings === 'function') renderNotificationSettings();
      document.getElementById('settings-modal')?.classList.remove('hidden');
    };
    document.getElementById('btn-open-guide').addEventListener('click', () => {
      document.getElementById('settings-modal').classList.add('hidden');
      document.getElementById('guide-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-guide').addEventListener('click', () => {
      document.getElementById('guide-modal').classList.add('hidden');
    });
    document.getElementById('settings-modal').addEventListener('click', (e) => { if (e.target && e.target.id === 'settings-modal') document.getElementById('settings-modal').classList.add('hidden'); });
    document.getElementById('btn-save-gemini-key')?.addEventListener('click', async () => {
      const inp = document.getElementById('gemini-api-key-input');
      const apiKey = (inp?.value || '').trim();
      if (!apiKey) { showToast('Paste your Gemini API key first.', true); return; }
      const res = await postSheetAction({ action: 'saveGeminiApiKey', apiKey });
      if (res && res.ok) {
        if (inp) inp.value = '';
        if (!state.financeSyncMeta) state.financeSyncMeta = {};
        state.financeSyncMeta.hasGeminiKey = true;
        const gemStat = document.getElementById('gemini-key-status');
        if (gemStat) gemStat.innerHTML = '<span class="text-emerald-300 font-semibold">✓ Gemini API key saved</span> — AI Receipt Scanner is ready!';
        playProtonPowerUp();
      }
      showToast((res && res.message) ? res.message : 'Gemini API key saved!');
    });
    document.getElementById('btn-close-settings').addEventListener('click', () => {
      document.getElementById('settings-modal').classList.add('hidden');
    });
    // Nostromo skin retired (thank you for your service, xenomorph!)
    const LANG_KEY = 'magb_lang_v1';
    const SUMERIAN_MAP = {
      'Events & RSVP': 'GOZER-GIG & ZUUL',
      'Event Comments': 'SHANDOR-SCRIBE',
      'Members': 'CLORTHO-CLAN',
      'Projects': 'TEMPLE-BUILDS',
      'Docs': 'CUNEIFORM-DOCS',
      'Merch': 'ECTO-WARES',
      'Raffles': 'GIFT-OF-GOZER',
      'Expenses': 'TRIBUTE-COSTS',
      'Treasury': 'GOZER-VAULT',
      'Settings': 'KEYMASTER',
      'Sync Setup': 'GATEKEEPER',
      'Upcoming': 'COMING-REIGN',
      'All Events': 'ALL-EPOCHS',
      'Quick Links:': 'PORTALS:',
      'MAGB Site': 'TEMPLE-SITE',
      'Donate': 'OFFERINGS',
      'Merch Store': 'RELIC-BAZAAR',
      'Save RSVP': 'SEAL-OATH',
      'Member Events, RSVPs & Dispatch Board': 'SUMERIAN TABLET OF ZUUL & DISPATCH',
      'Executive Operations & Containment Portal': 'GOZERIAN HIGH COUNCIL & CONTAINMENT',
      'Needs Help!': 'SUMMON-AID!',
      'Hide Completed': 'SEAL-PAST-AGES',
      '+ Add Project': '+ CARVE-TABLET',
      '+ New Event': '+ SUMMON-GIG',
      'Sort Entries': 'ORDER-CLAY',
      'Bank Deposits': 'UR-COFFERS',
      'Charity Disbursements': 'SACRED-TITHES',
      'Charities': 'TEMPLES'
    };
    const SUMER_SYL = ['DINGIR', 'ZUUL', 'GOZER', 'KUR', 'ENLIL', 'UR', 'GAL', 'NAM', 'SHANDOR', 'CLORTHO', 'KI', 'ME', 'GISH', 'NIBIRU'];
    function toFauxSumerian(txt) {
      const t = txt.trim();
      if (!t) return txt;
      if (SUMERIAN_MAP[t]) return SUMERIAN_MAP[t];
      return t.split(/\s+/).map((w, i) => {
        let h = i * 7;
        for (let c = 0; c < w.length; c++) h = (h * 31 + w.charCodeAt(c)) >>> 0;
        return SUMER_SYL[h % SUMER_SYL.length] + '-' + SUMER_SYL[(h >>> 3) % SUMER_SYL.length];
      }).join(' ');
    }

    let currentLang = 'en';
    function applyLanguage(lang) {
      currentLang = lang === 'sumerian' ? 'sumerian' : 'en';
      const enBtn = document.getElementById('btn-lang-en');
      const sumBtn = document.getElementById('btn-lang-sumerian');
      if (enBtn && sumBtn) {
        enBtn.className = currentLang === 'en'
          ? 'px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-700 bg-lime-400 text-slate-950'
          : 'px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-700 bg-slate-800 text-slate-200';
        sumBtn.className = currentLang === 'sumerian'
          ? 'px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-700 bg-lime-400 text-slate-950'
          : 'px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-700 bg-slate-800 text-slate-200';
      }
      const targets = document.querySelectorAll('h2, h3, h4, .nav-tab, header p, #btn-open-sync, #btn-open-settings span, #filter-upcoming, #filter-all, label, button[type="submit"]');
      targets.forEach((el) => {
        if (el.closest('[data-no-sumerian="1"]') || el.closest('pre')) return;
        const textNodes = Array.from(el.childNodes).filter((n) => n.nodeType === 3 && n.nodeValue.trim());
        if (!textNodes.length) return;
        if (!el.dataset.origEn) el.dataset.origEn = textNodes.map((n) => n.nodeValue).join(' ').trim();
        const targetText = currentLang === 'sumerian' ? toFauxSumerian(el.dataset.origEn) : el.dataset.origEn;
        textNodes[0].nodeValue = targetText;
        for (let i = 1; i < textNodes.length; i++) textNodes[i].nodeValue = '';
      });
      try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    }

    try { if (localStorage.getItem(LANG_KEY) === 'sumerian') applyLanguage('sumerian'); } catch (e) {}
    document.getElementById('btn-open-sync').addEventListener('click', () => {
      document.getElementById('sync-url-input').value = syncUrl;
      document.getElementById('sync-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-sync').addEventListener('click', () => document.getElementById('sync-modal').classList.add('hidden'));
    document.getElementById('btn-save-sync').addEventListener('click', () => {
      const val = document.getElementById('sync-url-input').value.trim();
      if (!val.startsWith('https://script.google.com/')) {
        showToast('Please enter a valid https://script.google.com/... URL.', true);
        return;
      }
      syncUrl = val;
      try { localStorage.setItem(EXEC_SYNC_KEY, val); } catch (e) {}
      document.getElementById('sync-modal').classList.add('hidden');
      updateSyncButtonVisibility();
      syncFromSheet(true);
    });
    document.getElementById('btn-add-deposit').addEventListener('click', () => openRecordModal('deposits', -1));
    document.getElementById('btn-add-donation').addEventListener('click', () => openRecordModal('donations', -1));
    document.getElementById('btn-add-disbursement').addEventListener('click', () => openRecordModal('disbursements', -1));
    document.getElementById('btn-add-charity').addEventListener('click', () => openRecordModal('charities', -1));
    document.getElementById('charities-search').addEventListener('input', renderTreasury);
    document.getElementById('treasury-sort').addEventListener('change', renderTreasury);


    let checklistEventIdx = -1;
    let checklistWorkingItems = [];

    function parseEventChecklist(raw) {
      const s = String(raw || '').trim();
      if (!s || s === 'NONE') return [];
      return s.split('|').filter(Boolean).map((entry) => {
        const [name, done, cat] = entry.split(':');
        return { name: (name || '').trim(), packed: done === '1', category: (cat || 'Props').trim() };
      }).filter((x) => x.name);
    }

    function renderChecklistModalItems() {
      const container = document.getElementById('checklist-items-container');
      container.innerHTML = '';
      checklistWorkingItems.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'bg-slate-950 border border-slate-800 px-3 py-2 flex items-center justify-between gap-3';
        row.innerHTML = `
          <label class="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
            <input type="checkbox" data-chk-include="${idx}" ${item.selected ? 'checked' : ''} class="w-4 h-4 accent-lime-400 shrink-0" />
            <div class="min-w-0">
              <p class="text-xs font-bold text-white truncate">${escapeHtml(item.name)}</p>
              <p class="text-[11px] text-slate-400 truncate">${escapeHtml(item.category)}${item.location ? ' • ' + escapeHtml(item.location) : ''}${item.condition ? ' • ' + escapeHtml(item.condition) : ''}</p>
            </div>
          </label>
          <label class="flex items-center gap-1.5 text-[11px] font-semibold shrink-0 cursor-pointer ${item.selected ? 'text-lime-300' : 'text-slate-500'}">
            <input type="checkbox" data-chk-packed="${idx}" ${item.packed ? 'checked' : ''} ${!item.selected ? 'disabled' : ''} class="w-3.5 h-3.5 accent-sky-400" />
            <span>Packed</span>
          </label>
        `;
        row.querySelector('[data-chk-include]').addEventListener('change', (e) => {
          checklistWorkingItems[idx].selected = e.target.checked;
          if (!e.target.checked) checklistWorkingItems[idx].packed = false;
          renderChecklistModalItems();
        });
        row.querySelector('[data-chk-packed]').addEventListener('change', (e) => {
          checklistWorkingItems[idx].packed = e.target.checked;
        });
        container.appendChild(row);
      });
    }

    function openChecklistModal(eventIdx) {
      const evt = state.events[eventIdx];
      if (!evt) return;
      checklistEventIdx = eventIdx;
      document.getElementById('checklist-modal-subtitle').textContent = `${evt['Event Name'] || 'Event'} (${formatDate(evt['Start Date'])})`;
      const existing = parseEventChecklist(evt['Checklist']);
      const existingMap = new Map(existing.map((x) => [x.name.toLowerCase(), x]));

      checklistWorkingItems = (state.props || []).map((p) => {
        const name = (p['Equipment / Prop Name'] || '').trim();
        const match = existingMap.get(name.toLowerCase());
        if (match) existingMap.delete(name.toLowerCase());
        return {
          name,
          category: (p['Category'] || 'Props').trim(),
          location: (p['Storage Location'] || '').trim(),
          condition: (p['Operational Condition'] || '').trim(),
          selected: !!match,
          packed: match ? match.packed : false
        };
      });
      existingMap.forEach((extra) => {
        checklistWorkingItems.push({
          name: extra.name,
          category: extra.category || 'Custom',
          location: 'Custom Item',
          condition: '',
          selected: true,
          packed: extra.packed
        });
      });

      renderChecklistModalItems();
      document.getElementById('checklist-modal').classList.remove('hidden');
    }

    document.getElementById('btn-close-checklist').addEventListener('click', () => document.getElementById('checklist-modal').classList.add('hidden'));
    document.getElementById('btn-cancel-checklist').addEventListener('click', () => document.getElementById('checklist-modal').classList.add('hidden'));
    document.getElementById('btn-add-custom-checklist').addEventListener('click', () => {
      const inp = document.getElementById('checklist-custom-input');
      const val = inp.value.trim();
      if (!val) return;
      checklistWorkingItems.push({ name: val, category: 'Custom', location: 'Custom Item', condition: '', selected: true, packed: false });
      inp.value = '';
      renderChecklistModalItems();
    });
    document.getElementById('btn-save-checklist').addEventListener('click', () => {
      if (checklistEventIdx < 0) return;
      const evt = state.events[checklistEventIdx];
      const chosen = checklistWorkingItems.filter((x) => x.selected);
      const serialized = chosen.length
        ? chosen.map((x) => `${x.name}:${x.packed ? '1' : '0'}:${x.category}`).join('|')
        : 'NONE';
      evt['Checklist'] = serialized;
      saveState();

      postSheetAction({ action: 'upsertRow', sheetName: 'Events', rowIndex: evt._row || null, rowObj: evt });
      document.getElementById('checklist-modal').classList.add('hidden');
      showToast(`Saved set piece checklist for "${evt['Event Name'] || 'Event'}"!`);
      renderEvents();
    });

    // --- Google Cloud OAuth Sign-In Gate (GitHub Pages) & Role Permissions ---
    const DEFAULT_OAUTH_CLIENT_ID = '255247102438-n55cva4lpf0stisui8nts23dun6h5jj6.apps.googleusercontent.com';
    const OAUTH_CID_KEY = 'magb_exec_oauth_client_id_v1';
    const OAUTH_TOK_KEY = 'magb_exec_id_token_v1';
    const OAUTH_EXP_KEY = 'magb_exec_token_exp_v1';
    let execOAuthClientId = (() => {
      try { return localStorage.getItem(OAUTH_CID_KEY) || DEFAULT_OAUTH_CLIENT_ID; } catch (e) { return DEFAULT_OAUTH_CLIENT_ID; }
    })();
    let execIdToken = (() => {
      try { return localStorage.getItem(OAUTH_TOK_KEY) || sessionStorage.getItem(OAUTH_TOK_KEY) || ''; } catch (e) { return ''; }
    })();
    let execTokenExp = (() => {
      try { return Number(localStorage.getItem(OAUTH_EXP_KEY) || sessionStorage.getItem(OAUTH_EXP_KEY) || 0) || 0; } catch (e) { return 0; }
    })();
    function saveExecToken(tok, expMs) {
      execIdToken = tok || '';
      execTokenExp = Number(expMs) || 0;
      try {
        if (execIdToken) {
          localStorage.setItem(OAUTH_TOK_KEY, execIdToken);
          sessionStorage.setItem(OAUTH_TOK_KEY, execIdToken);
          if (execTokenExp) {
            localStorage.setItem(OAUTH_EXP_KEY, String(execTokenExp));
            sessionStorage.setItem(OAUTH_EXP_KEY, String(execTokenExp));
          } else {
            localStorage.removeItem(OAUTH_EXP_KEY);
            sessionStorage.removeItem(OAUTH_EXP_KEY);
          }
        } else {
          localStorage.removeItem(OAUTH_TOK_KEY);
          sessionStorage.removeItem(OAUTH_TOK_KEY);
          localStorage.removeItem(OAUTH_EXP_KEY);
          sessionStorage.removeItem(OAUTH_EXP_KEY);
        }
      } catch (e) {}
    }

    applyRolePermissions();
    refreshDatalists();
    populateYearSelect();
    updateSyncButtonVisibility();
    render();
    if (syncUrl) {
      if (isAppsScriptHost() || (execIdToken && !isExecTokenExpired(execIdToken))) {
        if (!isAppsScriptHost() && Array.isArray(state.events) && state.events.length > 0 && typeof hideExecLoginGate === 'function') {
          hideExecLoginGate();
          const authBadgeBoot = document.getElementById('exec-auth-badge');
          const bootEmail = typeof getSignedInExecEmail === 'function' ? getSignedInExecEmail() : '';
          if (bootEmail && ADMIN_EMAILS_UI.includes(bootEmail.trim().toLowerCase())) {
            isAppAdmin = true;
            applyExecRolePermissions();
          }
          if (authBadgeBoot && bootEmail) {
            authBadgeBoot.textContent = (isAppAdmin ? '👑 ' : currentRole === 'treasurer' ? '💰 ' : '🔒 ') + bootEmail;
            authBadgeBoot.classList.remove('hidden');
          }
          const lblBoot = document.getElementById('sync-status-label');
          if (lblBoot) lblBoot.textContent = 'Updating...';
        }
        syncFromSheet(false);
      }
      setInterval(() => {
        if (Date.now() - (window.__lastLocalWriteAt || 0) < 8000) return;
        if (navigator.onLine && (isAppsScriptHost() || (execIdToken && !isExecTokenExpired(execIdToken)))) {
          syncFromSheet(false);
        }
      }, 60000);
    }
  


    (function autoSelectCurrentYear() {
      const curYr = String(new Date().getFullYear());
      ['member-year-select', 'finance-year-select', 'event-year-select'].forEach((id) => {
        const sel = document.getElementById(id);
        if (!sel) return;
        if (!Array.from(sel.options).some((o) => o.value === curYr)) {
          const opt = document.createElement('option');
          opt.value = curYr;
          opt.textContent = 'Year: ' + curYr;
          const allOpt = Array.from(sel.options).find((o) => o.value === 'ALL');
          if (allOpt) sel.insertBefore(opt, allOpt);
          else sel.appendChild(opt);
        }
        sel.value = curYr;
      });
    })();

    // --- Etsy Orders CSV & AI Monthly Report Importer ---
    let etsyPendingUpdates = [];
    let etsyPendingOrders = [];
    let etsyAiDataUrl = '';
    const ETSY_IMPORTED_KEY = 'magb_etsy_imported_orders';

    function getKnownEtsyOrderIds() {
      const ids = new Set();
      try {
        const saved = JSON.parse(localStorage.getItem(ETSY_IMPORTED_KEY) || '[]');
        if (Array.isArray(saved)) saved.forEach((id) => { if (id) ids.add(String(id).trim()); });
      } catch (e) {}
      (state.donations || []).forEach((d) => {
        const txt = String(d['Notes'] || '') + ' ' + String(d['Donor / Source'] || '');
        const matches = txt.match(/Etsy\s*#(\d{6,})/ig) || [];
        matches.forEach((m) => {
          const num = m.replace(/[^0-9]/g, '');
          if (num) ids.add(num);
        });
      });
      return ids;
    }

    function saveKnownEtsyOrderIds(newIds) {
      if (!newIds.length) return;
      const cur = getKnownEtsyOrderIds();
      newIds.forEach((id) => { if (id) cur.add(String(id).trim()); });
      try { localStorage.setItem(ETSY_IMPORTED_KEY, JSON.stringify(Array.from(cur).slice(-500))); } catch (e) {}
    }

    function parseEtsyCsvText(text) {
      const lines = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim());
      if (lines.length < 2) return [];
      const parseLine = (line) => {
        const out = [];
        let cur = '', inQ = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === '"') {
            if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
            else inQ = !inQ;
          } else if (ch === ',' && !inQ) {
            out.push(cur.trim()); cur = '';
          } else cur += ch;
        }
        out.push(cur.trim());
        return out;
      };
      const hdrs = parseLine(lines[0]).map((h) => h.toLowerCase());
      const iTitle = hdrs.findIndex((h) => h.includes('item name') || h === 'title' || h.includes('listing'));
      const iQty = hdrs.findIndex((h) => h === 'quantity' || h.includes('qty'));
      const iVar = hdrs.findIndex((h) => h.includes('variation'));
      const iSku = hdrs.findIndex((h) => h === 'sku');
      const iOrder = hdrs.findIndex((h) => h.includes('order id') || h === 'order' || h.includes('receipt'));
      const iDate = hdrs.findIndex((h) => h.includes('sale date') || h === 'date');
      const iPrice = hdrs.findIndex((h) => h === 'item total' || h === 'price' || h.includes('order total'));
      const iBuyer = hdrs.findIndex((h) => h.includes('buyer') || h.includes('ship name'));
      if (iTitle < 0) return [];
      const rows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = parseLine(lines[i]);
        const title = cols[iTitle] || '';
        const qty = Math.max(1, parseInt(cols[iQty >= 0 ? iQty : -1] || '1', 10) || 1);
        const variation = iVar >= 0 ? (cols[iVar] || '') : '';
        const sku = iSku >= 0 ? (cols[iSku] || '') : '';
        const orderId = iOrder >= 0 ? String(cols[iOrder] || '').replace(/[^0-9]/g, '') : '';
        const date = iDate >= 0 ? (cols[iDate] || '') : '';
        const price = iPrice >= 0 ? String(cols[iPrice] || '').replace(/[^0-9.]/g, '') : '';
        const buyer = iBuyer >= 0 ? (cols[iBuyer] || '') : '';
        if (title) rows.push({ orderId, date, title, qty, variation, sku, price, buyer });
      }
      return rows;
    }

    function matchEtsyItemToInventory(row) {
      const inv = state.inventory || [];
      const tLow = ((row.title || '') + ' ' + (row.variation || '')).toLowerCase();
      if (tLow.includes('giclee') || tLow.includes('all nighter') || tLow.includes('cute little spud') || tLow.includes('teepublic')) {
        return { pod: true, targets: [] };
      }
      const findBest = (keywords) => {
        const etsyMatches = inv.filter((it) => {
          const loc = String(it['Storage Location'] || '').toLowerCase();
          const name = String(it['Item Name'] || '').toLowerCase();
          return loc.includes('etsy') && keywords.every((k) => name.includes(k));
        });
        if (etsyMatches.length) return etsyMatches[0];
        const anyMatches = inv.filter((it) => keywords.every((k) => String(it['Item Name'] || '').toLowerCase().includes(k)));
        return anyMatches[0] || null;
      };
      if (tLow.includes('fan pack')) {
        const targets = [
          findBest(['lanyard']),
          findBest(['patch']),
          tLow.includes('coffee') ? findBest(['bustin', 'enamel']) : findBest(['enamel']),
          findBest(['button']),
          findBest(['sticker'])
        ].filter(Boolean);
        return { pod: false, bundle: true, targets };
      }
      if (row.sku) {
        const bySku = inv.find((it) => String(it['Item SKU'] || '').trim().toLowerCase() === String(row.sku).trim().toLowerCase());
        if (bySku) return { pod: false, targets: [bySku] };
      }
      let target = null;
      if (tLow.includes('lanyard')) target = findBest(['lanyard']);
      else if (tLow.includes('enamel') && tLow.includes('coffee')) target = findBest(['bustin', 'enamel']);
      else if (tLow.includes('enamel')) target = findBest(['enamel']);
      else if (tLow.includes('metal button')) target = findBest(['metal', 'button']);
      else if (tLow.includes('plastic button')) target = findBest(['plastic', 'button']);
      else if (tLow.includes('button')) target = findBest(['button']);
      else if (tLow.includes('wristband') || tLow.includes('band')) target = findBest(['band']);
      else if (tLow.includes('sticker')) target = findBest(['sticker']);
      else if (tLow.includes('patch')) target = findBest(['patch']);
      return { pod: false, targets: target ? [target] : [] };
    }

    function previewEtsyRows(rows) {
      const listEl = document.getElementById('etsy-preview-list');
      const sumEl = document.getElementById('etsy-preview-summary');
      const applyBtn = document.getElementById('btn-apply-etsy-import');
      listEl.innerHTML = '';
      etsyPendingUpdates = [];
      etsyPendingOrders = [];
      if (!rows || !rows.length) {
        sumEl.textContent = 'No valid Etsy order rows found.';
        applyBtn.disabled = true;
        return;
      }
      const knownIds = getKnownEtsyOrderIds();
      const deductMap = new Map();
      let podCount = 0, unmatched = 0, dupCount = 0;
      rows.forEach((r) => {
        const oid = String(r.orderId || '').replace(/[^0-9]/g, '');
        if (oid && knownIds.has(oid)) {
          dupCount++;
          listEl.innerHTML += `<div class="bg-slate-950/60 border border-slate-800 rounded px-3 py-1.5 text-slate-400 flex items-center justify-between gap-2"><span>Duplicate skipped: <strong>#${escapeHtml(oid)}</strong> — ${escapeHtml(r.title)}</span><span class="px-1.5 py-0.5 text-[10px] bg-slate-800 rounded">Already Imported</span></div>`;
          return;
        }
        etsyPendingOrders.push({ ...r, orderId: oid });
        const m = matchEtsyItemToInventory(r);
        if (m.pod) { podCount++; return; }
        if (!m.targets.length) {
          unmatched++;
          listEl.innerHTML += `<div class="bg-amber-950/30 border border-amber-500/30 rounded px-3 py-1.5 text-amber-300">Unmatched: ${escapeHtml(r.title)} (qty ${r.qty}${oid ? ` • #${escapeHtml(oid)}` : ''})</div>`;
          return;
        }
        m.targets.forEach((it) => {
          const cur = deductMap.get(it) || 0;
          deductMap.set(it, cur + (parseInt(r.qty, 10) || 1));
        });
      });
      deductMap.forEach((deductQty, it) => {
        const oldQ = parseInt(it['Quantity in Stock'] || '0', 10) || 0;
        const newQ = Math.max(0, oldQ - deductQty);
        etsyPendingUpdates.push({ item: it, deductQty, oldQ, newQ });
        listEl.innerHTML += `<div class="bg-slate-950 border border-slate-800 rounded px-3 py-1.5 flex items-center justify-between gap-2"><span class="text-white font-semibold">${escapeHtml(it['Item Name'])} <span class="text-slate-400 font-normal">(${escapeHtml(it['Storage Location'] || '')})</span></span><span class="text-lime-300 font-bold">${oldQ} → ${newQ} (-${deductQty})</span></div>`;
      });
      if (etsyPendingOrders.length) {
        const evOpts = '<option value="">— No Associated Event —</option>' + (state.events || []).map((ev) => `<option value="${escapeHtml(String(ev['Event Name'] || '').trim())}">${escapeHtml(String(ev['Event Name'] || '').trim())}</option>`).join('');
        listEl.innerHTML += `<div class="mt-2 pt-2 border-t border-slate-800 space-y-1.5"><p class="text-[10px] font-bold uppercase text-sky-300">Editable Etsy Orders (${etsyPendingOrders.length})</p>` +
          etsyPendingOrders.map((o, oIdx) => `
            <div data-etsy-order-idx="${oIdx}" class="grid grid-cols-1 sm:grid-cols-4 gap-1.5 bg-slate-950 border border-slate-800 rounded p-2 text-[11px]">
              <input type="text" data-etsy-field="buyer" value="${escapeHtml(o.buyer || '')}" placeholder="Buyer / Donor" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white" />
              <input type="number" step="0.01" data-etsy-field="price" value="${escapeHtml((parseFloat(o.price || '0') || 0).toFixed(2))}" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-lime-300 font-bold text-right" />
              <input type="date" data-etsy-field="date" value="${escapeHtml(String(o.date || '').slice(0, 10))}" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200" />
              <select data-etsy-field="event" class="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-slate-200">${evOpts}</select>
            </div>`).join('') + `</div>`;
      }
      sumEl.textContent = `${etsyPendingUpdates.length} SKU(s) to update • ${dupCount} duplicate(s) skipped • ${podCount} POD • ${unmatched} unmatched`;
      applyBtn.disabled = etsyPendingUpdates.length === 0 && etsyPendingOrders.length === 0;
    }

    function previewEtsyImport() {
      const txt = document.getElementById('etsy-csv-paste').value;
      previewEtsyRows(parseEtsyCsvText(txt));
    }

    async function runAiEtsyParse() {
      if (!syncUrl) { showToast('Connect Apps Script Sync first.', true); return; }
      const rawText = document.getElementById('etsy-csv-paste').value.trim();
      if (!etsyAiDataUrl && !rawText) { showToast('Upload a PDF/CSV/image or paste Etsy report text first.', true); return; }
      const btn = document.getElementById('btn-ai-parse-etsy');
      const prevTxt = btn.textContent;
      btn.disabled = true;
      btn.textContent = '✨ Parsing with Gemini...';
      let res = null;
      let etsyErr = '';
      try {
        res = await runAiActionWithTimeout({ action: 'aiParseStatement', source: 'etsy', dataUrl: etsyAiDataUrl, rawText }, 25000);
      } catch (err) {
        etsyErr = (err && err.message) ? err.message : 'AI Etsy parse failed.';
      } finally {
        btn.disabled = false;
        btn.textContent = prevTxt;
      }
      if (!res || !res.ok) { showToast((res && res.message) || etsyErr || 'AI Etsy parse failed.', true); return; }
      const orders = (res.orders || []).map((o) => ({
        orderId: String(o.orderId || '').replace(/[^0-9]/g, ''),
        date: String(o.date || '').trim(),
        title: String(o.title || '').trim(),
        variation: String(o.variation || '').trim(),
        sku: String(o.sku || '').trim(),
        qty: Math.max(1, parseInt(o.qty || '1', 10) || 1),
        price: String(o.price || '').replace(/[^0-9.]/g, ''),
        buyer: String(o.buyer || '').trim()
      })).filter((o) => o.title);
      previewEtsyRows(orders);
      showToast(`Gemini parsed ${orders.length} Etsy item row(s)!`);
    }

    document.getElementById('etsy-sales-search')?.addEventListener('input', () => renderTreasury());
    document.getElementById('btn-open-etsy-import')?.addEventListener('click', () => {
      etsyAiDataUrl = '';
      etsyPendingUpdates = [];
      etsyPendingOrders = [];
      document.getElementById('etsy-csv-paste').value = '';
      document.getElementById('etsy-csv-file').value = '';
      document.getElementById('etsy-file-label').textContent = 'or paste Etsy CSV / email / report text below:';
      document.getElementById('etsy-preview-list').innerHTML = '';
      document.getElementById('etsy-preview-summary').textContent = '';
      document.getElementById('btn-apply-etsy-import').disabled = true;
      document.getElementById('etsy-import-modal').classList.remove('hidden');
    });
    ['btn-close-etsy-import', 'btn-cancel-etsy-import'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => document.getElementById('etsy-import-modal').classList.add('hidden'));
    });
    document.getElementById('btn-choose-etsy-csv')?.addEventListener('click', () => document.getElementById('etsy-csv-file').click());
    document.getElementById('etsy-csv-file')?.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      document.getElementById('etsy-file-label').textContent = `Loaded: ${f.name}`;
      const isTextCsv = f.type.startsWith('text/') || /\.(csv|txt)$/i.test(f.name);
      if (isTextCsv) {
        etsyAiDataUrl = '';
        const r = new FileReader();
        r.onload = () => {
          document.getElementById('etsy-csv-paste').value = r.result;
          if (/\.csv$/i.test(f.name)) previewEtsyImport();
          else runAiEtsyParse();
        };
        r.readAsText(f);
      } else {
        const r = new FileReader();
        r.onload = () => { etsyAiDataUrl = r.result; runAiEtsyParse(); };
        r.readAsDataURL(f);
      }
    });
    document.getElementById('btn-preview-etsy-csv')?.addEventListener('click', previewEtsyImport);
    document.getElementById('btn-ai-parse-etsy')?.addEventListener('click', runAiEtsyParse);
    document.getElementById('btn-apply-etsy-import')?.addEventListener('click', async () => {
      if (!etsyPendingUpdates.length && !etsyPendingOrders.length) return;
      for (const u of etsyPendingUpdates) {
        u.item['Quantity in Stock'] = String(u.newQ);
        await postSheetAction({ action: 'upsertRow', sheetName: 'Inventory', rowIndex: u.item._row || null, rowObj: u.item });
      }
      const logDonations = document.getElementById('etsy-log-donations-chk')?.checked;
      let loggedDon = 0;
      const newOrderIds = [];
      if (etsyPendingOrders.length) {
        const orderMap = new Map();
        etsyPendingOrders.forEach((o, oIdx) => {
          const erow = document.querySelector(`#etsy-preview-list [data-etsy-order-idx="${oIdx}"]`);
          if (erow) {
            const bInp = erow.querySelector('[data-etsy-field="buyer"]');
            const pInp = erow.querySelector('[data-etsy-field="price"]');
            const dInp = erow.querySelector('[data-etsy-field="date"]');
            const eSel = erow.querySelector('[data-etsy-field="event"]');
            if (bInp) o.buyer = bInp.value.trim();
            if (pInp && pInp.value !== '') o.price = pInp.value;
            if (dInp && dInp.value) o.date = dInp.value;
            if (eSel) o.event = String(eSel.value || '').trim();
          }
          if (o.orderId) newOrderIds.push(o.orderId);
          if (!logDonations) return;
          const amt = parseFloat(o.price || '0') || 0;
          if (amt <= 0) return;
          const key = o.orderId || `${o.date}|${o.buyer}|${o.title}`;
          if (!orderMap.has(key)) orderMap.set(key, { orderId: o.orderId, date: o.date, buyer: o.buyer, event: o.event || '', total: 0, items: [] });
          const grp = orderMap.get(key);
          grp.total += amt;
          grp.items.push(`${o.qty}x ${o.title}`);
        });
        let maxDon = (state.donations || []).reduce((mx, r) => {
          const m = String(r['Donation ID'] || '').match(/(\d+)/);
          return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
        }, 0);
        for (const grp of orderMap.values()) {
          maxDon++;
          const obj = {
            'Donation ID': 'DON-' + String(maxDon).padStart(3, '0'),
            'Donation Date': grp.date || new Date().toISOString().slice(0, 10),
            'Donor Name': grp.buyer ? `Etsy — ${grp.buyer}` : 'Etsy Store (MAGhostbusters)',
            'Donation Method': 'Etsy Merch / Payout',
            'Amount': grp.total.toFixed(2),
            'Associated Event': '',
            'Notes': `${grp.orderId ? `Etsy #${grp.orderId} — ` : ''}${grp.items.join(', ')}`
          };
          state.donations.unshift(obj);
          await postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: null, rowObj: obj });
          loggedDon++;
        }
        saveKnownEtsyOrderIds(newOrderIds);
      }
      saveState();
      renderMerch();
      if (loggedDon) renderTreasury();
      document.getElementById('etsy-import-modal').classList.add('hidden');
      showToast(`Updated ${etsyPendingUpdates.length} SKU(s)${loggedDon ? ` & logged ${loggedDon} Etsy sale(s)` : ''}!`);
    });

    function getSignedInExecName() {
      try {
        let em = String(window.currentUserEmail || '').trim().toLowerCase();
        let jwtName = '';
        if (!em && execIdToken && String(execIdToken).includes('.')) {
          const b64 = String(execIdToken).split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
          const payload = JSON.parse(atob(b64));
          em = String(payload.email || '').trim().toLowerCase();
          jwtName = String(payload.name || '').trim();
        }
        if (!em) {
          const b = document.getElementById('exec-auth-badge');
          const hit = b && b.textContent ? b.textContent.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) : null;
          if (hit) em = hit[0].toLowerCase().trim();
        }
        if (!em) {
          try { em = String(localStorage.getItem('magb_exec_user_email') || '').trim().toLowerCase(); } catch (_e) {}
        }
        if (em) {
          const list = Array.isArray(state.members) ? state.members : [];
          const byEmail = (m) => {
            const p1 = String(m['Email Address'] || '').trim().toLowerCase();
            const p2 = String(m['Secondary Email'] || '').trim().toLowerCase();
            return p1 === em || p2 === em;
          };
          const activeMatch = list.find((m) => String(m['Status'] || '').trim().toLowerCase() === 'active' && byEmail(m));
          const anyMatch = activeMatch || list.find(byEmail);
          if (anyMatch && anyMatch['Full Name']) return String(anyMatch['Full Name']).trim();
          if (jwtName) return jwtName;
          return em.split('@')[0];
        }
      } catch (e) {}
      return 'Executive';
    }

    function parsePollOptionsData(p) {
      try {
        const raw = String(p['Options'] || '').trim();
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.choices)) {
            return { choices: parsed.choices.map((c) => String(c || '').trim()).filter(Boolean), votes: parsed.votes && typeof parsed.votes === 'object' ? parsed.votes : {} };
          }
        }
      } catch (e) {}
      return { choices: [], votes: {} };
    }

    let pollModalIdx = -1;
    function setPollBuilderType(t) {
      const isMc = t === 'Multiple Choice';
      document.getElementById('poll-type-input').value = isMc ? 'Multiple Choice' : 'Yes / No';
      document.getElementById('poll-choices-wrap').classList.toggle('hidden', !isMc);
      document.querySelectorAll('[data-poll-type-btn]').forEach((btn) => {
        const active = btn.dataset.pollTypeBtn === (isMc ? 'Multiple Choice' : 'Yes / No');
        btn.className = active
          ? 'px-3 py-2 rounded-lg border text-xs font-bold bg-lime-400 text-slate-950 border-lime-400'
          : 'px-3 py-2 rounded-lg border text-xs font-semibold bg-slate-950 text-slate-300 border-slate-700 hover:border-lime-400';
      });
    }
    document.querySelectorAll('[data-poll-type-btn]').forEach((btn) => {
      btn.addEventListener('click', () => setPollBuilderType(btn.dataset.pollTypeBtn));
    });
    function openPollModal(idx) {
      pollModalIdx = idx;
      const isEdit = idx >= 0 && state.polls[idx];
      const p = isEdit ? state.polls[idx] : {};
      document.getElementById('poll-modal-title').textContent = isEdit ? 'Edit Executive Poll' : 'New Executive Poll';
      document.getElementById('poll-q-input').value = p['Question'] || '';
      const pType = String(p['Poll Type'] || '').trim() === 'Multiple Choice' ? 'Multiple Choice' : 'Yes / No';
      setPollBuilderType(pType);
      const optData = parsePollOptionsData(p);
      document.getElementById('poll-choices-input').value = optData.choices.join('\n');
      document.getElementById('poll-allow-custom-input').checked = isEdit ? (String(p['Allow Custom'] || 'Yes').toLowerCase() !== 'no') : true;
      document.getElementById('poll-share-members-input').checked = isEdit && ['yes', 'true'].includes(String(p['Share with Members'] || '').trim().toLowerCase());
      document.getElementById('poll-status-input').value = String(p['Status'] || 'Open').trim() === 'Closed' ? 'Closed' : 'Open';
      document.getElementById('poll-notes-input').value = p['Notes'] || '';
      document.getElementById('poll-modal').classList.remove('hidden');
    }
    document.getElementById('btn-close-poll-modal')?.addEventListener('click', () => document.getElementById('poll-modal').classList.add('hidden'));
    document.getElementById('btn-cancel-poll-modal')?.addEventListener('click', () => document.getElementById('poll-modal').classList.add('hidden'));
    document.getElementById('poll-builder-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('poll-q-input').value.trim();
      if (!q) return;
      const pType = document.getElementById('poll-type-input').value === 'Multiple Choice' ? 'Multiple Choice' : 'Yes / No';
      const status = document.getElementById('poll-status-input').value || 'Open';
      const notes = document.getElementById('poll-notes-input').value.trim();
      const allowCustom = document.getElementById('poll-allow-custom-input').checked ? 'Yes' : 'No';
      const rawChoices = document.getElementById('poll-choices-input').value.split('\n').map((x) => x.trim()).filter(Boolean);
      const isEdit = pollModalIdx >= 0 && state.polls[pollModalIdx];
      let obj = isEdit ? { ...state.polls[pollModalIdx] } : { 'Created Date': TODAY_ISO, 'Yea': '', 'Nay': '' };
      if (!obj['Poll ID']) {
        const maxP = (state.polls || []).reduce((mx, r) => {
          const m = String(r['Poll ID'] || '').match(/(\d+)/);
          return m ? Math.max(mx, parseInt(m[1], 10)) : mx;
        }, 0);
        obj['Poll ID'] = 'POLL-' + String(maxP + 1).padStart(3, '0');
      }
      obj['Question'] = q;
      obj['Poll Type'] = pType;
      obj['Allow Custom'] = pType === 'Multiple Choice' ? allowCustom : 'No';
      obj['Share with Members'] = document.getElementById('poll-share-members-input').checked ? 'Yes' : 'No';
      obj['Status'] = status;
      obj['Notes'] = notes;
      if (pType === 'Multiple Choice') {
        const prev = isEdit ? parsePollOptionsData(obj) : { choices: [], votes: {} };
        const mergedChoices = Array.from(new Set(rawChoices));
        const keptVotes = {};
        Object.keys(prev.votes || {}).forEach((voter) => {
          if (mergedChoices.includes(prev.votes[voter])) keptVotes[voter] = prev.votes[voter];
        });
        obj['Options'] = JSON.stringify({ choices: mergedChoices, votes: keptVotes });
      }
      if (isEdit) state.polls[pollModalIdx] = obj;
      else state.polls.unshift(obj);
      saveState();
      postSheetAction({ action: 'upsertRow', sheetName: 'Polls', rowIndex: obj._row || null, rowObj: obj }).then((res) => {
        if (res && res.row) { obj._row = res.row; saveState(); }
      });
      document.getElementById('poll-modal').classList.add('hidden');
      renderPolls();
      showToast(isEdit ? 'Poll updated!' : 'Poll created!');
    });

    function renderPolls() {
      const allPolls = state.polls || [];
      const openCount = allPolls.filter((p) => String(p['Status'] || 'Open').trim().toLowerCase() !== 'closed').length;
      const badge = document.getElementById('nav-polls-badge');
      if (badge) {
        badge.textContent = String(openCount);
        badge.classList.toggle('hidden', openCount === 0);
      }
      const listEl = document.getElementById('polls-list');
      if (!listEl) return;
      const mode = document.getElementById('polls-status-filter')?.value || 'open';
      const rows = [...(mode === 'open'
        ? allPolls.filter((p) => String(p['Status'] || 'Open').trim().toLowerCase() !== 'closed')
        : allPolls)].sort((a, b) => {
        const ca = String(a['Status'] || 'Open').trim().toLowerCase() === 'closed' ? 1 : 0;
        const cb = String(b['Status'] || 'Open').trim().toLowerCase() === 'closed' ? 1 : 0;
        if (ca !== cb) return ca - cb;
        const dCmp = String(b['Created Date'] || '').localeCompare(String(a['Created Date'] || ''));
        if (dCmp !== 0) return dCmp;
        const rDiff = (Number(b._row) || 0) - (Number(a._row) || 0);
        if (rDiff !== 0) return rDiff;
        return allPolls.indexOf(b) - allPolls.indexOf(a);
      });
      listEl.innerHTML = '';
      if (!rows.length) {
        listEl.innerHTML = '<div class="md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 text-xs text-slate-400">No polls found for this filter. Click <strong>+ New Poll</strong> to create a Yes/No or Multiple Choice executive poll.</div>';
        return;
      }
      const execVoter = getSignedInExecName();
      const execNames = (state.members || [])
        .filter((m) => String(m['Status'] || '').toLowerCase() === 'active' && /exec|admin|founder|captain|treasurer|president|secretary/i.test(m['Operational Role'] || m['Membership'] || ''))
        .map((m) => String(m['Full Name'] || '').trim())
        .filter(Boolean);

      const parseNames = (raw) => String(raw || '').split(',').map((x) => x.trim()).filter(Boolean);

      rows.forEach((p) => {
        const idx = allPolls.indexOf(p);
        const isClosed = String(p['Status'] || 'Open').trim().toLowerCase() === 'closed';
        const isMc = String(p['Poll Type'] || '').trim() === 'Multiple Choice';
        const allowCustom = isMc && String(p['Allow Custom'] || 'Yes').trim().toLowerCase() !== 'no';
        const isShared = ['yes', 'true'].includes(String(p['Share with Members'] || '').trim().toLowerCase());
        const targetVoterPool = isShared
          ? (state.members || []).filter((m) => String(m['Status'] || '').toLowerCase() === 'active' && !/family|friend/i.test(m['Membership'] || m['Operational Role'] || '')).map((m) => String(m['Full Name'] || '').trim()).filter(Boolean)
          : execNames;

        const _pollNickGroups = [
          ['david', 'dave'], ['michael', 'mike'], ['stephanie', 'steph'], ['brieanna', 'brie'],
          ['daniel', 'dan', 'danny'], ['christopher', 'chris'], ['matthew', 'matt'], ['nicholas', 'nick'],
          ['joseph', 'joe'], ['robert', 'rob', 'bob'], ['william', 'will', 'bill'], ['james', 'jim', 'jimmy'],
          ['thomas', 'tom', 'tommy'], ['benjamin', 'ben'], ['alexander', 'alex'], ['patrick', 'pat'],
          ['anthony', 'tony'], ['samuel', 'sam'], ['edward', 'ed'], ['andrew', 'andy'],
          ['gregory', 'greg'], ['joshua', 'josh'], ['jeffrey', 'jeff'], ['jonathan', 'jon']
        ];
        const _pollNamesMatch = (a, b) => {
          const sa = String(a || '').trim().toLowerCase().replace(/\s+/g, ' ');
          const sb = String(b || '').trim().toLowerCase().replace(/\s+/g, ' ');
          if (!sa || !sb) return false;
          if (sa === sb) return true;
          const pa = sa.split(' ');
          const pb = sb.split(' ');
          if (pa.length >= 2 && pb.length >= 2 && pa[pa.length - 1] === pb[pb.length - 1]) {
            const fa = pa[0], fb = pb[0];
            if (fa === fb) return true;
            if (fa.length >= 3 && fb.length >= 3 && fa.slice(0, 3) === fb.slice(0, 3)) return true;
            if (_pollNickGroups.some((g) => g.includes(fa) && g.includes(fb))) return true;
          }
          return false;
        };
        const card = document.createElement('article');
        card.className = 'bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3';

        let voteBodyHtml = '';
        if (isMc) {
          const optData = parsePollOptionsData(p);
          const votesMap = optData.votes || {};
          const totalVotes = Object.keys(votesMap).length;
          const myChoice = votesMap[execVoter] || '';
          const votedNames = Object.keys(votesMap);
          const pending = targetVoterPool.filter((n) => !votedNames.some((vn) => _pollNamesMatch(vn, n)));

          voteBodyHtml = `
            <div class="space-y-2">
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span>Voting as <strong class="text-lime-300">${escapeHtml(execVoter)}</strong></span>
                <span>${totalVotes} voted${targetVoterPool.length ? ` • ${pending.length} pending` : ''}</span>
              </div>
              <div class="space-y-1.5">
                ${optData.choices.length ? optData.choices.map((ch) => {
                  const voters = Object.keys(votesMap).filter((v) => votesMap[v] === ch);
                  const pct = totalVotes > 0 ? Math.round((voters.length / totalVotes) * 100) : 0;
                  const isMine = myChoice === ch;
                  return `
                    <button type="button" data-mc-choice="${escapeHtml(ch)}" ${isClosed ? 'disabled' : ''} class="w-full text-left rounded-lg border p-2 transition-colors ${isMine ? 'bg-lime-400/15 border-lime-400 text-white' : 'bg-slate-950 border-slate-800 hover:border-sky-400 text-slate-200'} ${isClosed ? 'opacity-75 cursor-default' : 'cursor-pointer'}">
                      <div class="flex items-center justify-between text-xs font-semibold">
                        <span>${isMine ? '✓ ' : ''}${escapeHtml(ch)}</span>
                        <span class="${isMine ? 'text-lime-300' : 'text-slate-400'}">${voters.length} (${pct}%)</span>
                      </div>
                      <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                        <div class="h-full ${isMine ? 'bg-lime-400' : 'bg-sky-400'}" style="width:${pct}%"></div>
                      </div>
                      ${voters.length ? `<div class="flex flex-wrap gap-1 mt-1.5">${voters.map((vn) => `<span class="px-1.5 py-0.5 text-[10px] bg-slate-900 text-slate-300 border border-slate-700 rounded">${escapeHtml(vn)}</span>`).join('')}</div>` : ''}
                    </button>
                  `;
                }).join('') : '<p class="text-xs text-slate-500 italic">No options added yet.</p>'}
              </div>
              ${(!isClosed && allowCustom) ? `
                <form data-custom-opt-form class="flex gap-2 pt-1">
                  <input type="text" placeholder="Add your own option..." class="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-lime-400" />
                  <button type="submit" class="px-3 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold shrink-0">+ Add &amp; Vote</button>
                </form>
              ` : ''}
              ${!isClosed ? `<button type="button" data-mc-choice="Skipped" class="w-full px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors ${myChoice === 'Skipped' ? 'bg-slate-600 text-white border-slate-400' : 'bg-slate-950 hover:border-slate-500 text-slate-300 border-slate-700'}">⏭ Skip / Pass${myChoice === 'Skipped' ? ' ✓' : ''}</button>` : ''}
              ${(!isClosed && pending.length) ? `<details class="text-[11px] text-slate-400 pt-1"><summary class="cursor-pointer hover:text-amber-300 font-semibold">${isShared ? 'Members' : 'Execs'} Not Yet Voted (${pending.length})</summary><div class="flex flex-wrap gap-1 mt-1.5">${pending.map((n) => `<span class="px-1.5 py-0.5 bg-slate-950 text-slate-400 border border-slate-800 rounded">${escapeHtml(n)}</span>`).join('')}</div></details>` : ''}
            </div>
          `;
        } else {
          const yeas = parseNames(p['Yea']);
          const nays = parseNames(p['Nay']);
          const abstains = parseNames(p['Abstain']);
          const votedNames = [...yeas, ...nays, ...abstains];
          const pending = targetVoterPool.filter((n) => !votedNames.some((vn) => _pollNamesMatch(vn, n)));
          const total = yeas.length + nays.length;
          const yeaPct = total > 0 ? Math.round((yeas.length / total) * 100) : 0;
          const myYea = yeas.some((n) => n.toLowerCase() === execVoter.toLowerCase());
          const myNay = nays.some((n) => n.toLowerCase() === execVoter.toLowerCase());
          const myAbstain = abstains.some((n) => n.toLowerCase() === execVoter.toLowerCase());

          voteBodyHtml = `
            <div class="space-y-2">
              <div class="flex items-center justify-between text-[11px] text-slate-400">
                <span>Voting as <strong class="text-lime-300">${escapeHtml(execVoter)}</strong></span>
                <span>${total} voted${abstains.length ? ` • ${abstains.length} skipped` : ''}${targetVoterPool.length ? ` • ${pending.length} pending` : ''}</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <button type="button" data-yn-vote="Yea" ${isClosed ? 'disabled' : ''} class="px-2 py-2 rounded-lg border text-xs font-bold transition-colors ${myYea ? 'bg-lime-400 text-slate-950 border-lime-400' : 'bg-slate-950 hover:border-lime-400 text-lime-300 border-slate-700'} ${isClosed ? 'opacity-75 cursor-default' : ''}">👍 Yes (${yeas.length})</button>
                <button type="button" data-yn-vote="Nay" ${isClosed ? 'disabled' : ''} class="px-2 py-2 rounded-lg border text-xs font-bold transition-colors ${myNay ? 'bg-red-500 text-white border-red-400' : 'bg-slate-950 hover:border-red-400 text-red-300 border-slate-700'} ${isClosed ? 'opacity-75 cursor-default' : ''}">👎 No (${nays.length})</button>
                <button type="button" data-yn-vote="Abstain" ${isClosed ? 'disabled' : ''} class="px-2 py-2 rounded-lg border text-xs font-bold transition-colors ${myAbstain ? 'bg-slate-600 text-white border-slate-400' : 'bg-slate-950 hover:border-slate-500 text-slate-300 border-slate-700'} ${isClosed ? 'opacity-75 cursor-default' : ''}">⏭ Skip / Pass</button>
              </div>
              <div class="w-full h-2 bg-red-950/60 rounded-full overflow-hidden border border-slate-800">
                <div class="h-full bg-lime-400" style="width:${yeaPct}%"></div>
              </div>
              <div class="space-y-1.5 text-[11px]">
                ${yeas.length ? `<div class="flex flex-wrap gap-1"><span class="text-lime-300 font-semibold mr-1">Yes:</span>${yeas.map((n) => `<span class="px-1.5 py-0.5 bg-lime-400/15 text-lime-200 border border-lime-400/30 rounded">${escapeHtml(n)}</span>`).join('')}</div>` : ''}
                ${nays.length ? `<div class="flex flex-wrap gap-1"><span class="text-red-300 font-semibold mr-1">No:</span>${nays.map((n) => `<span class="px-1.5 py-0.5 bg-red-500/15 text-red-200 border border-red-500/30 rounded">${escapeHtml(n)}</span>`).join('')}</div>` : ''}
                ${abstains.length ? `<div class="flex flex-wrap gap-1"><span class="text-slate-400 font-semibold mr-1">Skipped:</span>${abstains.map((n) => `<span class="px-1.5 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded">${escapeHtml(n)}</span>`).join('')}</div>` : ''}
                ${(!isClosed && pending.length) ? `<details class="text-slate-400 pt-1"><summary class="cursor-pointer hover:text-amber-300 font-semibold">${isShared ? 'Members' : 'Execs'} Not Yet Voted (${pending.length})</summary><div class="flex flex-wrap gap-1 mt-1.5">${pending.map((n) => `<span class="px-1.5 py-0.5 bg-slate-950 text-slate-400 border border-slate-800 rounded">${escapeHtml(n)}</span>`).join('')}</div></details>` : ''}
              </div>
            </div>
          `;
        }

        card.innerHTML = `
          <div class="space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="space-y-0.5">
                <p class="text-sm font-bold text-white">${escapeHtml(p['Question'] || 'Untitled Poll')}</p>
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-slate-800 text-sky-300 border border-slate-700 rounded">${isMc ? (allowCustom ? 'Multiple Choice + Write-ins' : 'Multiple Choice') : 'Yes / No'}</span>
                  <span class="inline-block px-1.5 py-0.5 text-[10px] font-semibold border rounded ${isShared ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40' : 'bg-slate-800 text-amber-300 border-slate-700'}">${isShared ? '🌐 Shared w/ Members' : '🔒 Execs Only'}</span>
                </div>
              </div>
              <span class="px-2 py-0.5 text-[10px] font-bold border rounded shrink-0 ${isClosed ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-lime-400/15 text-lime-300 border-lime-400/40'}">${isClosed ? 'Closed' : 'Open'}</span>
            </div>
            ${p['Notes'] ? `<p class="text-xs text-slate-400">${escapeHtml(p['Notes'])}</p>` : ''}
            ${voteBodyHtml}
          </div>
          <div class="space-y-2 pt-2 border-t border-slate-800/80">
            ${p['Created Date'] ? `<span class="block text-[11px] text-slate-500">${escapeHtml(p['Created Date'])}</span>` : ''}
            ${(!isClosed && pending.length) ? `<button type="button" data-action="copy-pending" class="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-[11px] font-bold cursor-pointer">📣 Nudge Unanswered (${pending.length})</button>` : ''}
            <div class="grid grid-cols-4 gap-1.5">
              <button type="button" data-action="toggle-share" class="merch-action-btn bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700">${isShared ? 'Unshare' : 'Share'}</button>
              <button type="button" data-action="toggle-poll" class="merch-action-btn bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700">${isClosed ? 'Reopen' : 'End Poll'}</button>
              <button type="button" data-action="edit" class="merch-action-btn bg-slate-800 hover:bg-slate-700 text-lime-300 border border-slate-700">Edit</button>
              <button type="button" data-action="delete" class="merch-action-btn bg-slate-800 hover:bg-red-950 text-red-400 border border-slate-700">Delete</button>
            </div>
          </div>
        `;

        const copyPendBtn = card.querySelector('[data-action="copy-pending"]');
        if (copyPendBtn) copyPendBtn.addEventListener('click', () => {
          if (typeof window.magbCopyUnanswered === 'function') window.magbCopyUnanswered(pending, p['Question'] || 'poll');
        });
        card.querySelectorAll('[data-yn-vote]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (isClosed) return;
            const side = btn.dataset.ynVote;
            let yeas = parseNames(p['Yea']).filter((n) => n.toLowerCase() !== execVoter.toLowerCase());
            let nays = parseNames(p['Nay']).filter((n) => n.toLowerCase() !== execVoter.toLowerCase());
            let abstains = parseNames(p['Abstain']).filter((n) => n.toLowerCase() !== execVoter.toLowerCase());
            const wasYea = parseNames(p['Yea']).some((n) => n.toLowerCase() === execVoter.toLowerCase());
            const wasNay = parseNames(p['Nay']).some((n) => n.toLowerCase() === execVoter.toLowerCase());
            const wasAbs = parseNames(p['Abstain']).some((n) => n.toLowerCase() === execVoter.toLowerCase());
            if (side === 'Yea' && !wasYea) yeas.push(execVoter);
            if (side === 'Nay' && !wasNay) nays.push(execVoter);
            if (side === 'Abstain' && !wasAbs) abstains.push(execVoter);
            p['Yea'] = yeas.join(', ');
            p['Nay'] = nays.join(', ');
            p['Abstain'] = abstains.join(', ');
            saveState();
            postSheetAction({ action: 'upsertRow', sheetName: 'Polls', rowIndex: p._row || null, rowObj: p }).then((res) => { if (res && res.row) { p._row = res.row; saveState(); } });
            renderPolls();
            if (typeof window.magbV2Refresh === 'function') window.magbV2Refresh();
          });
        });

        card.querySelectorAll('[data-mc-choice]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (isClosed) return;
            const choice = btn.dataset.mcChoice;
            const optData = parsePollOptionsData(p);
            if (optData.votes[execVoter] === choice) delete optData.votes[execVoter];
            else optData.votes[execVoter] = choice;
            p['Options'] = JSON.stringify(optData);
            saveState();
            postSheetAction({ action: 'upsertRow', sheetName: 'Polls', rowIndex: p._row || null, rowObj: p }).then((res) => { if (res && res.row) { p._row = res.row; saveState(); } });
            renderPolls();
          });
        });

        const customForm = card.querySelector('[data-custom-opt-form]');
        if (customForm) {
          customForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (isClosed) return;
            const inp = customForm.querySelector('input');
            const newChoice = (inp.value || '').trim();
            if (!newChoice) return;
            const optData = parsePollOptionsData(p);
            if (!optData.choices.some((c) => c.toLowerCase() === newChoice.toLowerCase())) {
              optData.choices.push(newChoice);
            }
            const exact = optData.choices.find((c) => c.toLowerCase() === newChoice.toLowerCase()) || newChoice;
            optData.votes[execVoter] = exact;
            p['Options'] = JSON.stringify(optData);
            saveState();
            postSheetAction({ action: 'upsertRow', sheetName: 'Polls', rowIndex: p._row || null, rowObj: p }).then((res) => { if (res && res.row) { p._row = res.row; saveState(); } });
            renderPolls();
            showToast(`Added "${exact}" and recorded your vote!`);
          });
        }

        card.querySelector('[data-action="toggle-share"]').addEventListener('click', () => {
          p['Share with Members'] = isShared ? 'No' : 'Yes';
          saveState();
          postSheetAction({ action: 'upsertRow', sheetName: 'Polls', rowIndex: p._row || null, rowObj: p }).then((res) => { if (res && res.row) { p._row = res.row; saveState(); } });
          renderPolls();
          showToast(isShared ? 'Poll set to Executives Only.' : 'Poll shared to Member App!');
        });
        card.querySelector('[data-action="toggle-poll"]').addEventListener('click', () => {
          const applyToggle = () => {
            p['Status'] = isClosed ? 'Open' : 'Closed';
            saveState();
            postSheetAction({ action: 'upsertRow', sheetName: 'Polls', rowIndex: p._row || null, rowObj: p }).then((res) => { if (res && res.row) { p._row = res.row; saveState(); } });
            renderPolls();
            showToast(isClosed ? 'Poll reopened for voting.' : 'Poll ended and locked.');
          };
          if (!isClosed) {
            requestConfirm({
              title: 'End Poll?',
              message: `Are you sure you want to end "${p['Question'] || 'this poll'}"? Voting will be locked until reopened.`,
              confirmLabel: 'Yes, End Poll',
              tone: 'warning',
              onConfirm: applyToggle
            });
          } else {
            applyToggle();
          }
        });
        card.querySelector('[data-action="edit"]').addEventListener('click', () => openPollModal(idx));
        card.querySelector('[data-action="delete"]').addEventListener('click', () => requestDelete('polls', idx, p['Question'] || 'Poll'));
        listEl.appendChild(card);
      });
    }

    document.getElementById('btn-add-poll')?.addEventListener('click', () => openPollModal(-1));
    document.getElementById('polls-status-filter')?.addEventListener('change', renderPolls);


    function applyExecRolePermissions() {
      const isTreas = currentRole === 'treasurer' || isAppAdmin;
      document.querySelector('[data-tab="finance"]')?.classList.toggle('hidden', !isTreas);
      document.getElementById('btn-open-settings')?.classList.toggle('hidden', !isAppAdmin);
      if (!isAppAdmin) document.getElementById('settings-modal')?.classList.add('hidden');
      if (!isTreas && currentTab === 'finance') switchTab('events');
    }

    function showExecLoginGate(errMsg = '') {
      if (isAppsScriptHost()) return;
      const gate = document.getElementById('exec-login-gate');
      const errEl = document.getElementById('exec-login-error');
      if (!gate) return;
      gate.classList.remove('hidden');
      if (errEl) {
        errEl.textContent = errMsg;
        errEl.classList.toggle('hidden', !errMsg);
      }
      renderGoogleSignInButton();
    }

    function hideExecLoginGate() {
      document.getElementById('exec-login-gate')?.classList.add('hidden');
      document.getElementById('exec-login-status')?.classList.add('hidden');
      document.getElementById('g_id_signin_wrap')?.classList.remove('hidden');
      if (!isAppsScriptHost() && execIdToken) {
        document.getElementById('btn-exec-signout')?.classList.remove('hidden');
        document.getElementById('btn-header-scan-expense')?.classList.remove('hidden');
      }
    }

    function renderGoogleSignInButton() {
      const wrap = document.getElementById('g_id_signin_wrap');
      if (!wrap) return;
      if (!execOAuthClientId) {
        wrap.innerHTML = '<p class="text-xs text-amber-300 font-semibold">OAuth Client ID required for external hosting.</p>';
        return;
      }
      if (typeof google === 'undefined' || !google.accounts || !google.accounts.id) {
        wrap.innerHTML = '<p class="text-xs text-slate-400">Loading Google Sign-In...</p>';
        setTimeout(renderGoogleSignInButton, 400);
        return;
      }
      wrap.innerHTML = '';
      google.accounts.id.initialize({
        client_id: execOAuthClientId,
        callback: (resp) => {
          if (resp && resp.credential) {
            document.getElementById('exec-login-error')?.classList.add('hidden');
            let greetEmail = '';
            try {
              const parts = String(resp.credential).split('.');
              if (parts.length >= 2) {
                const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
                if (payload && payload.email) greetEmail = payload.email;
              }
            } catch (e) {}
            const emailLow = String(greetEmail || '').trim().toLowerCase();
            const isDomainOk = emailLow.endsWith('@maghostbusters.com');
            if (!isDomainOk) {
              saveExecToken('', 0);
              const errEl = document.getElementById('exec-login-error');
              if (errEl) {
                errEl.textContent = `Unauthorized account: ${greetEmail || 'unknown'}. Please sign in with an @maghostbusters.com account.`;
                errEl.classList.remove('hidden');
              }
              document.getElementById('exec-login-status')?.classList.add('hidden');
              document.getElementById('g_id_signin_wrap')?.classList.remove('hidden');
              return;
            }
            saveExecToken(resp.credential, 0);
            const stEl = document.getElementById('exec-login-status');
            if (stEl) {
              stEl.textContent = greetEmail ? `Signed in as ${greetEmail} — loading dashboard...` : 'Signed in — loading dashboard...';
              stEl.classList.remove('hidden');
            }
            document.getElementById('g_id_signin_wrap')?.classList.add('hidden');
            if (isDomainOk) {
              window.currentUserEmail = emailLow;
              try { localStorage.setItem('magb_exec_user_email', emailLow); } catch (_e) {}
              const syncLbl = document.getElementById('sync-status-label');
              if (syncLbl) syncLbl.textContent = 'Syncing...';
              try {
                const cachedSnap = (typeof loadExecOfflineSnapshot === 'function') ? loadExecOfflineSnapshot() : null;
                if (cachedSnap && typeof applyExecOfflineSnapshot === 'function' && applyExecOfflineSnapshot(cachedSnap)) {
                  hideExecLoginGate();
                } else {
                  const authBadge = document.getElementById('exec-auth-badge');
                  if (authBadge) {
                    authBadge.textContent = '🔒 ' + emailLow;
                    authBadge.classList.remove('hidden');
                  }
                }
              } catch (_snapErr) {}
              // Bridge Google JWT into Firebase Auth immediately for fast Firestore parallel load
              try {
                if (window.magbAuth && typeof firebase !== 'undefined' && firebase.auth && firebase.auth.GoogleAuthProvider) {
                  const fbCred = firebase.auth.GoogleAuthProvider.credential(resp.credential);
                  window.magbAuth.signInWithCredential(fbCred).catch((fbErr) => console.warn('Firebase Auth bridge failed:', fbErr));
                }
              } catch (_fbBridgeErr) {}
            }
            // Run offline queue flush and Sheet sync in parallel (syncFromSheet still enforces UNAUTHORIZED lockout)
            flushExecOfflineQueue().catch(() => {});
            syncFromSheet(false);
          }
        }
      });
      google.accounts.id.renderButton(wrap, { theme: 'filled_black', size: 'large', width: 280, text: 'signin_with' });
    }


    function isExecTokenExpired(tok) {
      if (!tok) return true;
      const s = String(tok);
      if (s.startsWith('execsess_')) {
        if (!execTokenExp) return false;
        return Date.now() >= (execTokenExp - 30000);
      }
      try {
        const parts = s.split('.');
        if (parts.length < 2) return false;
        const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(b64));
        if (payload && payload.exp) {
          return (Date.now() / 1000) >= (Number(payload.exp) - 60);
        }
      } catch (e) {}
      return false;
    }

    async function updateOfflineBanner() {
      const b = document.getElementById('offline-banner');
      if (!b) return;
      const q = (await magbIdbGet('exec_queue_v1')) || [];
      if (!navigator.onLine) {
        b.textContent = q.length
          ? `📡 Offline — viewing cached data (${q.length} pending sync).`
          : '📡 Offline — viewing cached data. Changes will queue until reconnected.';
        b.classList.remove('hidden');
      } else if (q.length) {
        b.textContent = `🔄 Reconnected — ${q.length} offline change${q.length === 1 ? '' : 's'} waiting to sync.`;
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    }
    window.addEventListener('online', async () => {
      await updateOfflineBanner();
      if (isAppsScriptHost() || (execIdToken && !isExecTokenExpired(execIdToken))) {
        await flushExecOfflineQueue();
        syncFromSheet(false);
      } else {
        const q = (await magbIdbGet('exec_queue_v1')) || [];
        if (q.length) showExecLoginGate(`Reconnected — sign in to sync ${q.length} offline change${q.length === 1 ? '' : 's'}.`);
      }
    });
    window.addEventListener('offline', updateOfflineBanner);
    updateOfflineBanner();

    function applyExecOfflineSnapshot(snap) {
      if (!snap || !snap.data) return false;
      const p = snap.data;
      if (p.verifiedBank && typeof p.verifiedBank.balance === 'number' && !isNaN(p.verifiedBank.balance)) state.verifiedBank = p.verifiedBank;
      if (p.pipelineTemplates) state.pipelineTemplates = p.pipelineTemplates;
      if (p.appConfig && typeof p.appConfig === 'object') state.appConfig = p.appConfig;
      if (p.userEmail) {
        window.currentUserEmail = String(p.userEmail).trim().toLowerCase();
        try { localStorage.setItem('magb_exec_user_email', window.currentUserEmail); } catch (_e) {}
      }
      isAppAdmin = (p.isAdmin === true) || ADMIN_EMAILS_UI.includes(String(p.userEmail || '').trim().toLowerCase());
      serverRole = (p.role === 'treasurer') ? 'treasurer' : 'exec';
      currentRole = serverRole;
      applyExecRolePermissions();
      if (Array.isArray(p.events)) state.events = p.events;
      if (Array.isArray(p.intake)) state.intake = p.intake;
      if (Array.isArray(p.vendors)) state.vendors = p.vendors;
      if (Array.isArray(p.dues)) state.dues = p.dues;
      if (Array.isArray(p.invoices)) state.invoices = p.invoices;
      if (Array.isArray(p.inventory)) state.inventory = p.inventory;
      if (Array.isArray(p.raffles)) state.raffles = p.raffles;
      if (Array.isArray(p.props)) state.props = p.props;
      if (Array.isArray(p.projects)) state.projects = p.projects;
      if (Array.isArray(p.docs)) state.docs = p.docs;
      if (Array.isArray(p.expenses)) state.expenses = p.expenses;
      if (Array.isArray(p.deposits)) state.deposits = p.deposits;
      if (Array.isArray(p.donations)) state.donations = p.donations;
      if (Array.isArray(p.disbursements)) state.disbursements = p.disbursements;
      if (Array.isArray(p.charities)) state.charities = p.charities;
      if (Array.isArray(p.polls)) state.polls = p.polls;
      if (Array.isArray(p.tasks)) state.tasks = p.tasks;
      if (Array.isArray(p.alerts)) state.alerts = p.alerts;
      if (Array.isArray(p.pendingUpdates)) state.pendingUpdates = p.pendingUpdates;
      if (Array.isArray(p.members)) state.members = p.members;
      if (Array.isArray(p.feedback)) state.feedback = p.feedback;
      if (Array.isArray(p.baskets)) state.baskets = p.baskets;
      if (Array.isArray(p.auctions)) state.auctions = p.auctions;
      if (Array.isArray(p.storageLocations)) {
        state.storageLocations = p.storageLocations.filter((x) => String(x['Location Name'] || '').trim() && String(x['Location Name'] || '').trim() !== '__ADD_NEW__');
        const sheetLocs = state.storageLocations.map((x) => String(x['Location Name'] || '').trim()).filter(Boolean);
        if (sheetLocs.length) state.locations = Array.from(new Set(sheetLocs)).sort((a, b) => a.localeCompare(b));
      }
      const authBadge = document.getElementById('exec-auth-badge');
      if (authBadge && p.userEmail) {
        const icon = !navigator.onLine ? '📡 ' : (isAppAdmin ? '👑 ' : serverRole === 'treasurer' ? '💰 ' : '🔒 ');
        authBadge.textContent = icon + p.userEmail;
        authBadge.classList.remove('hidden');
      }
      hideExecLoginGate();
      applyExecRolePermissions();
      refreshDatalists();
      populateYearSelect();
      render();
      return true;
    }

    function doExecSignOut() {
      const oldTok = execIdToken;
      if (oldTok && oldTok.startsWith('execsess_') && syncUrl && navigator.onLine) {
        try {
          fetch(syncUrl + (syncUrl.includes('?') ? '&' : '?') + 'mode=json&action=signOut&idToken=' + encodeURIComponent(oldTok)).catch(() => {});
        } catch (e) {}
      }
      saveExecToken('', 0);
      currentRole = 'exec';
      serverRole = null;
      isAppAdmin = false;
      window.currentUserEmail = '';
      window.isCurrentUserAdmin = false;
      window.isCurrentUserTreasurer = false;
      try {
        if (window.magbAuth && typeof window.magbAuth.signOut === 'function') {
          window.magbAuth.signOut().catch(() => {});
        } else if (typeof firebase !== 'undefined' && firebase.auth && typeof firebase.auth().signOut === 'function') {
          firebase.auth().signOut().catch(() => {});
        }
      } catch (e) {}
      try {
        localStorage.removeItem(EXEC_STORAGE_KEY);
        localStorage.removeItem('magb_verified_bank_v1');
        localStorage.removeItem('magb_exec_user_email');
        localStorage.removeItem('magb_exec_rsvp_as');
        localStorage.removeItem('magb_v2_active_tile');
        localStorage.removeItem('magb_v2_active_subtab');
        localStorage.removeItem('magb_exec_read_alerts_v1');
      } catch (e) {}
      magbIdbDel('exec_snapshot_v1');
      magbIdbDel('exec_queue_v1');
      state = loadState();
      applyExecRolePermissions();
      render();
      if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
        google.accounts.id.disableAutoSelect();
      }
      document.getElementById('btn-exec-signout')?.classList.add('hidden');
      document.getElementById('btn-header-scan-expense')?.classList.add('hidden');
      document.getElementById('settings-modal')?.classList.add('hidden');
      showExecLoginGate('');
    }
    document.getElementById('btn-exec-signout')?.addEventListener('click', doExecSignOut);

    if (!isAppsScriptHost() && (!execIdToken || isExecTokenExpired(execIdToken))) {
      if (execIdToken && isExecTokenExpired(execIdToken)) {
        saveExecToken('', 0);
      }
      if (!navigator.onLine) {
        magbIdbGet('exec_snapshot_v1').then((snap) => {
          if (!applyExecOfflineSnapshot(snap)) showExecLoginGate('Offline and no cached session found — connect to sign in.');
        });
      } else {
        showExecLoginGate('');
      }
    } else {
      // v2.0.12: Instant local boot (~30ms) from last IndexedDB snapshot while Firestore/Sheet syncs in background
      magbIdbGet('exec_snapshot_v1').then((snap) => {
        if (snap && snap.data && !window.__magbExecLiveHydrated) {
          applyExecOfflineSnapshot(snap);
        }
      }).catch(() => {});
    }

    if ('serviceWorker' in navigator && !isAppsScriptHost()) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }





    // Shared donation type options (base list + user-added custom types + any custom types used in state.donations)
    function getDonationMethodOptions() {
      const base = ['Cash', 'Zeffy / Online', 'Appearance Fee', 'Etsy', 'Check', 'Corporate Matching', 'Other'];
      const seen = new Set(base.map((x) => x.toLowerCase()));
      const out = [...base];
      const custom = (state.dropdowns && Array.isArray(state.dropdowns.customDonationMethods)) ? state.dropdowns.customDonationMethods : [];
      custom.forEach((m) => {
        const s = String(m || '').trim();
        if (!s || s === '__ADD_NEW__' || s.toLowerCase() === 'square / digital' || seen.has(s.toLowerCase())) return;
        seen.add(s.toLowerCase());
        out.push(s);
      });
      (state.donations || []).forEach((d) => {
        const s = String((d && d['Donation Method']) || '').trim();
        if (!s || s === '__ADD_NEW__' || s.toLowerCase() === 'square / digital' || seen.has(s.toLowerCase())) return;
        seen.add(s.toLowerCase());
        out.push(s);
      });
      return out;
    }

    // Quick Modal: Log Donation (Cash / Check vs Online / Zeffy)
    let qdChannel = 'cash';
    const setQdChannel = (ch) => {
      qdChannel = ch === 'zeffy' ? 'zeffy' : 'cash';
      const cBtn = document.getElementById('qd-tab-cash');
      const zBtn = document.getElementById('qd-tab-zeffy');
      if (cBtn && zBtn) {
        if (qdChannel === 'cash') {
          cBtn.className = 'py-2 rounded-lg text-xs font-bold border border-lime-400 bg-lime-400 text-slate-950';
          zBtn.className = 'py-2 rounded-lg text-xs font-bold border border-slate-700 bg-slate-950 text-slate-300';
        } else {
          zBtn.className = 'py-2 rounded-lg text-xs font-bold border border-sky-400 bg-sky-400 text-slate-950';
          cBtn.className = 'py-2 rounded-lg text-xs font-bold border border-slate-700 bg-slate-950 text-slate-300';
        }
      }
      const mSel = document.getElementById('qd-method');
      if (mSel) {
        const qdOpts = getDonationMethodOptions();
        mSel.innerHTML = qdOpts.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('')
          + '<option value="__ADD_NEW__">+ Add new...</option>';
        mSel.value = qdChannel === 'zeffy' ? 'Zeffy / Online' : 'Cash';
      }
      const addWrap = document.getElementById('qd-method-add-wrap');
      const addInput = document.getElementById('qd-method-new-input');
      if (addWrap) addWrap.classList.add('hidden');
      if (addInput) addInput.value = '';
    };
    const commitQdNewMethod = () => {
      const mSel = document.getElementById('qd-method');
      const addWrap = document.getElementById('qd-method-add-wrap');
      const addInput = document.getElementById('qd-method-new-input');
      const newVal = String((addInput && addInput.value) || '').trim();
      if (!newVal || !mSel) return '';
      if (!state.dropdowns || typeof state.dropdowns !== 'object') state.dropdowns = {};
      if (!Array.isArray(state.dropdowns.donationMethods)) state.dropdowns.donationMethods = [];
      if (!state.dropdowns.donationMethods.includes(newVal)) state.dropdowns.donationMethods.push(newVal);
      if (!Array.isArray(state.dropdowns.customDonationMethods)) state.dropdowns.customDonationMethods = [];
      if (!state.dropdowns.customDonationMethods.includes(newVal)) state.dropdowns.customDonationMethods.push(newVal);
      saveState();
      refreshDatalists();
      const exists = Array.from(mSel.options).find((o) => o.value.toLowerCase() === newVal.toLowerCase() && o.value !== '__ADD_NEW__');
      if (!exists) {
        const newOpt = document.createElement('option');
        newOpt.value = newVal;
        newOpt.textContent = newVal;
        mSel.insertBefore(newOpt, mSel.lastElementChild);
        mSel.value = newVal;
      } else {
        mSel.value = exists.value;
      }
      if (addInput) addInput.value = '';
      if (addWrap) addWrap.classList.add('hidden');
      return mSel.value;
    };
    document.getElementById('qd-method')?.addEventListener('change', (e) => {
      const addWrap = document.getElementById('qd-method-add-wrap');
      const addInput = document.getElementById('qd-method-new-input');
      if (e.target.value === '__ADD_NEW__') {
        if (addWrap) addWrap.classList.remove('hidden');
        if (addInput) addInput.focus();
      } else if (addWrap) {
        addWrap.classList.add('hidden');
      }
    });
    document.getElementById('qd-method-add-btn')?.addEventListener('click', commitQdNewMethod);
    document.getElementById('qd-method-new-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); commitQdNewMethod(); }
    });
    document.getElementById('qd-tab-cash')?.addEventListener('click', () => setQdChannel('cash'));
    document.getElementById('qd-tab-zeffy')?.addEventListener('click', () => setQdChannel('zeffy'));

    document.getElementById('btn-log-donation-v2')?.addEventListener('click', () => {
      setQdChannel('cash');
      const sel = document.getElementById('qd-event');
      if (sel) {
        const seen = new Set();
        const evOpts = (state.events || []).filter((e) => {
          const n = String(e['Event Name'] || '').trim();
          const id = String(e['Event ID'] || '').trim();
          if (!n) return false;
          const k = id || n.toLowerCase();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        sel.innerHTML = '<option value="">(None / General)</option>'
          + evOpts.map((e) => {
              const n = String(e['Event Name'] || '').trim();
              const id = String(e['Event ID'] || '').trim();
              return `<option value="${escapeHtml(n)}" data-event-id="${escapeHtml(id)}">${escapeHtml(n)}${id ? ' (' + escapeHtml(id) + ')' : ''}</option>`;
            }).join('');
      }
      if (document.getElementById('qd-date')) document.getElementById('qd-date').value = new Date().toISOString().slice(0, 10);
      if (document.getElementById('qd-amount')) document.getElementById('qd-amount').value = '';
      if (document.getElementById('qd-donor')) document.getElementById('qd-donor').value = '';
      if (document.getElementById('qd-notes')) document.getElementById('qd-notes').value = '';
      document.getElementById('quick-donation-modal')?.classList.remove('hidden');
    });
    ['btn-close-qd', 'btn-cancel-qd'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => document.getElementById('quick-donation-modal')?.classList.add('hidden'));
    });
    document.getElementById('btn-save-qd')?.addEventListener('click', () => {
      const amt = parseFloat(document.getElementById('qd-amount')?.value || '0') || 0;
      const dt = (document.getElementById('qd-date')?.value || new Date().toISOString().slice(0, 10)).trim();
      let method = (document.getElementById('qd-method')?.value || (qdChannel === 'zeffy' ? 'Zeffy / Online' : 'Cash')).trim();
      if (method === '__ADD_NEW__') {
        const added = commitQdNewMethod();
        if (!added) { showToast('Enter a new donation type and tap Add.', true); return; }
        method = added;
      }
      const evSel = document.getElementById('qd-event');
      const evName = (evSel?.value || '').trim();
      const selOpt = evSel && evSel.selectedOptions && evSel.selectedOptions[0];
      const evId = (selOpt && selOpt.dataset && selOpt.dataset.eventId ? selOpt.dataset.eventId : '').trim();
      const donorInput = (document.getElementById('qd-donor')?.value || '').trim();
      const notes = (document.getElementById('qd-notes')?.value || '').trim();
      if (amt <= 0) { showToast('Enter a donation amount.', true); return; }
      const donorName = donorInput || (evName ? `${evName} (${method})` : `${method} Donation`);
      const rec = {
        'Donation ID': 'DON-' + Date.now().toString().slice(-5),
        'Donation Date': dt,
        'Donor Name': donorName,
        'Amount': amt.toFixed(2),
        'Donation Method': method,
        'Associated Event': evName,
        'Event ID': evId,
        'Designation': evName ? 'General Fund' : 'General Fund',
        'Notes': notes
      };
      state.donations.unshift(rec);
      saveState();
      postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: null, rowObj: rec });
      if (evName && typeof magbSyncDonationChannelToEvent === 'function') {
        magbSyncDonationChannelToEvent(evName, evId, method);
      }
      if (typeof playProtonPowerUp === 'function') playProtonPowerUp();
      document.getElementById('quick-donation-modal')?.classList.add('hidden');
      renderTreasury();
      showToast(`Logged ${fmtMoney(amt)} (${method})`);
    });

    // Inline "+ Add New Charity" directly inside Disbursement modal (zero extra navigation!)
    document.getElementById('btn-add-disbursement')?.addEventListener('click', () => {
      setTimeout(() => {
        const fields = document.getElementById('record-fields');
        if (!fields || fields.querySelector('#inline-add-charity-wrap')) return;
        const chInput = fields.querySelector('[data-col="Charity Recipient"]');
        if (!chInput || !chInput.parentElement) return;
        const wrap = document.createElement('div');
        wrap.id = 'inline-add-charity-wrap';
        wrap.className = 'mt-1.5';
        wrap.innerHTML = `
          <button type="button" id="btn-toggle-inline-charity" class="text-[11px] font-bold text-sky-300 hover:text-lime-300 underline">+ Add New Charity</button>
          <div id="inline-charity-form" class="hidden mt-2 p-2.5 rounded-lg bg-slate-950 border border-sky-400/40 space-y-2">
            <p class="text-[11px] font-bold text-lime-300">Quick-Add Charity</p>
            <input id="ic-name" type="text" placeholder="Charity Name (required)" class="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
            <div class="grid grid-cols-2 gap-2">
              <input id="ic-loc" type="text" placeholder="City / State (optional)" class="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
              <select id="ic-method" class="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white">
                <option value="Check">Check</option>
                <option value="Online / Portal">Online / Portal</option>
                <option value="ACH / Wire">ACH / Wire</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" id="ic-cancel" class="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[11px]">Cancel</button>
              <button type="button" id="ic-save" class="px-3 py-1 rounded bg-lime-400 text-slate-950 font-bold text-[11px]">Save &amp; Select</button>
            </div>
          </div>
        `;
        chInput.parentElement.appendChild(wrap);
        wrap.querySelector('#btn-toggle-inline-charity').addEventListener('click', () => {
          wrap.querySelector('#inline-charity-form').classList.toggle('hidden');
        });
        wrap.querySelector('#ic-cancel').addEventListener('click', () => {
          wrap.querySelector('#inline-charity-form').classList.add('hidden');
        });
        wrap.querySelector('#ic-save').addEventListener('click', () => {
          const nm = (wrap.querySelector('#ic-name').value || '').trim();
          if (!nm) { showToast('Enter a charity name.', true); return; }
          const loc = (wrap.querySelector('#ic-loc').value || '').trim();
          const meth = (wrap.querySelector('#ic-method').value || 'Check').trim();
          const newCh = {
            'Charity Name': nm,
            'Legal Status': '501(c)(3)',
            'Primary Contact': '',
            'Contact Email': '',
            'Website': '',
            'Location': loc,
            'Default Disbursement Method': meth,
            'Notes': 'Added from Disbursement form',
            'SONY Approved': 'Pending'
          };
          if (!Array.isArray(state.charities)) state.charities = [];
          state.charities.push(newCh);
          saveState();
          postSheetAction({ action: 'upsertRow', sheetName: 'Charities', rowIndex: null, rowObj: newCh });
          if (chInput.tagName === 'SELECT') {
            const opt = document.createElement('option');
            opt.value = nm;
            opt.textContent = nm;
            chInput.appendChild(opt);
          }
          chInput.value = nm;
          wrap.querySelector('#inline-charity-form').classList.add('hidden');
          showToast(`Added "${nm}" to Charities and selected it!`);
        });
      }, 30);
    });


    // === v2.2.136 UNIFIED BULK IMPORTERS: STATEMENT OPENER, DUPLICATE RECONCILER & MANUAL ETSY LOG ===
    window.magbOpenStatementImporter = function(source) {
      const src = source === 'zeffy' ? 'zeffy' : 'rockland';
      const sel = document.getElementById('ai-stmt-source');
      if (sel) sel.value = src;
      const modal = document.getElementById('ai-statement-modal');
      const titleEl = modal ? modal.querySelector('h3') : null;
      if (titleEl) {
        titleEl.textContent = src === 'zeffy'
          ? '📥 Import Zeffy CSV / PDF / AI Statement'
          : '📄 Rockland Trust Bank Statement Reconciler (PDF / AI)';
      }
      aiStmtDataUrl = '';
      aiStmtFileName = '';
      aiStmtRawCsvText = '';
      aiStmtFiles = [];
      aiStmtParsed = [];
      if (typeof renderAiStmtFileQueue === 'function') renderAiStmtFileQueue();
      aiStmtEndBal = '';
      aiStmtAsOf = '';
      if (document.getElementById('ai-stmt-filename')) document.getElementById('ai-stmt-filename').textContent = '';
      if (document.getElementById('ai-stmt-paste')) document.getElementById('ai-stmt-paste').value = '';
      if (document.getElementById('ai-stmt-bal-note')) document.getElementById('ai-stmt-bal-note').textContent = '';
      if (document.getElementById('ai-stmt-list')) document.getElementById('ai-stmt-list').innerHTML = '';
      if (document.getElementById('ai-stmt-results')) document.getElementById('ai-stmt-results').classList.add('hidden');
      if (document.getElementById('btn-ai-stmt-import')) document.getElementById('btn-ai-stmt-import').classList.add('hidden');
      if (document.getElementById('ai-stmt-use-ai')) document.getElementById('ai-stmt-use-ai').checked = true;
      modal?.classList.remove('hidden');
    };

    // === v2.2.136 RFC-4180 CSV PARSER, ZEFFY HEADER MAPPER & EVENT ROLL-UP RECONCILER ===
    window.magbParseCsvRfc4180 = function(text) {
      const s = String(text || '').replace(/^\uFEFF/, '');
      const rows = [];
      let row = [];
      let field = '';
      let inQuotes = false;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (inQuotes) {
          if (ch === '"') {
            if (s[i + 1] === '"') { field += '"'; i++; }
            else { inQuotes = false; }
          } else {
            field += ch;
          }
        } else {
          if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            row.push(field);
            field = '';
          } else if (ch === '\r') {
            if (s[i + 1] === '\n') i++;
            row.push(field);
            field = '';
            if (row.some((c) => c.trim() !== '')) rows.push(row);
            row = [];
          } else if (ch === '\n') {
            row.push(field);
            field = '';
            if (row.some((c) => c.trim() !== '')) rows.push(row);
            row = [];
          } else {
            field += ch;
          }
        }
      }
      row.push(field);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      return rows;
    };

    window.magbNormalizeDateIso = function(raw) {
      const s = String(raw || '').trim();
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
      const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
      if (m) {
        const yr = m[3].length === 2 ? ('20' + m[3]) : m[3];
        return `${yr}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
      }
      return s || TODAY_ISO;
    };

    window.magbParseZeffyCsvText = function(text) {
      const rows = window.magbParseCsvRfc4180(text);
      if (rows.length < 2) return [];
      const hdr = rows[0].map((h) => String(h || '').trim().toLowerCase());
      const findCol = (preds) => hdr.findIndex((h) => preds.some((p) => p(h)));
      const cId = findCol([(h) => h === 'id', (h) => h.includes('transaction id'), (h) => h.includes('order id')]);
      const cAmt = findCol([(h) => h === 'amount', (h) => h.includes('total amount'), (h) => h.includes('amount')]);
      const cType = findCol([(h) => h === 'type']);
      const cCat = findCol([(h) => h === 'category']);
      const cFirst = findCol([(h) => h === 'first name', (h) => h.includes('first')]);
      const cLast = findCol([(h) => h === 'last name', (h) => h.includes('last')]);
      const cEmail = findCol([(h) => h === 'email', (h) => h.includes('email')]);
      const cDate = findCol([(h) => h.startsWith('creation date'), (h) => h.includes('date')]);
      const cCamp = findCol([(h) => h === 'campaign', (h) => h.includes('campaign'), (h) => h.includes('form')]);
      const cDesc = findCol([(h) => h === 'description', (h) => h.includes('note')]);

      if (cAmt === -1) return [];
      const out = [];
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        const get = (idx) => (idx >= 0 && idx < r.length ? String(r[idx] || '').trim() : '');
        const rawAmt = get(cAmt).replace(/[$,\s]/g, '');
        const amt = parseFloat(rawAmt);
        if (!isFinite(amt) || amt <= 0) continue;
        const typeStr = get(cType).toLowerCase();
        const catStr = get(cCat);
        const campStr = get(cCamp);
        const descStr = get(cDesc);
        if (typeStr.includes('payout') || typeStr.includes('transfer')) continue;
        const cleanVal = (v) => { const s = String(v || '').trim(); return (!s || /^null$/i.test(s)) ? '' : s; };
        const cleanNotesVal = (v) => String(v || '')
          .replace(/\bnull\s+null\s*[-–—]\s*null\b/gi, '')
          .replace(/\bnull\s+null\b/gi, '')
          .replace(/\s*[-–—]\s*null\b/gi, '')
          .replace(/^\s*null\s*$/i, '')
          .replace(/\s{2,}/g, ' ')
          .trim();
        const nameJoined = [cleanVal(get(cFirst)), cleanVal(get(cLast))].filter(Boolean).join(' ').trim();
        const emailClean = cleanVal(get(cEmail));
        const isDues = /membership|annual dues|\bdues\b/i.test(`${catStr} ${campStr} ${descStr}`);
        out.push({
          type: isDues ? 'dues' : 'donation',
          date: window.magbNormalizeDateIso(get(cDate)),
          name: nameJoined || 'Unknown Donor',
          email: emailClean,
          orderId: get(cId),
          campaign: campStr || catStr || 'Zeffy',
          event: campStr,
          amount: amt.toFixed(2),
          category: campStr || catStr || 'Zeffy',
          notes: cleanNotesVal(descStr || campStr || catStr) || 'Imported from Zeffy CSV'
        });
      }
      return out;
    };

    window.magbParseGenericCsvText = function(text, source) {
      const rows = window.magbParseCsvRfc4180(text);
      if (rows.length < 2) return [];
      const out = [];
      for (let i = 1; i < rows.length; i++) {
        const cols = rows[i].map((c) => String(c || '').trim());
        if (cols.length < 3) continue;
        const numRaw = cols.find((c) => /^-?\$?[\d,]+(\.\d{1,2})?$/.test(c)) || '0';
        const amtNum = parseFloat(numRaw.replace(/[^0-9.-]/g, '')) || 0;
        if (!amtNum) continue;
        const dtCol = cols.find((c) => /\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}/.test(c)) || TODAY_ISO;
        const txtJoined = cols.join(' ');
        const inferredType = source === 'zeffy'
          ? (/membership|dues/i.test(txtJoined) ? 'dues' : 'donation')
          : (amtNum < 0 ? 'expense' : 'deposit');
        out.push({
          type: inferredType,
          date: window.magbNormalizeDateIso(dtCol),
          name: cols[1] || cols[0] || 'Transaction',
          email: cols.find((c) => c.includes('@')) || '',
          amount: Math.abs(amtNum).toFixed(2),
          category: cols[2] || 'Other',
          notes: 'Parsed locally from CSV'
        });
      }
      return out;
    };

    window.magbZeffyTokens = function(s) {
      const stop = new Set(['the','and','for','with','from','event','donations','donation','ticket','tickets','shop','magb','ghostbusters','massachusetts','annual','fundraiser','at','in','of','to']);
      return String(s || '').toLowerCase()
        .replace(/20\d\d/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .split(/\s+/)
        .filter((t) => t && t.length >= 2 && !stop.has(t));
    };

    window.magbZeffyCompact = function(s) {
      return String(s || '').toLowerCase().replace(/\[zeffy:[^\]]+\]/gi, ' ').replace(/20\d\d/g, '').replace(/[^a-z0-9]+/g, '');
    };

    window.magbIsWebsiteDonationsCampaign = function(str) {
      const norm = String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      return Boolean(norm && norm.includes('website donation'));
    };

    window.magbFindEventForZeffyCampaign = function(campaignOrEvent, eventId) {
      const idStr = String(eventId || '').trim();
      if (idStr) {
        const byId = (state.events || []).find((ev) => String(ev['Event ID'] || '').trim() === idStr);
        if (byId) return byId;
      }
      const c = String(campaignOrEvent || '').trim().toLowerCase();
      if (!c || c.includes('website') || c.includes('dues') || c.includes('membership') || c.includes('general')) return null;
      const cCompact = window.magbZeffyCompact(c);
      const cTokens = window.magbZeffyTokens(c);
      if (!cTokens.length && !cCompact) return null;
      if (cCompact && (cCompact.includes('hanscomicon') || cCompact.includes('hansconcon'))) {
        const aliasEv = (state.events || []).find((ev) => String(ev['Event ID'] || '').trim().toUpperCase() === 'EVT-014');
        if (aliasEv) return aliasEv;
      }
      let best = null;
      let bestScore = 0;
      (state.events || []).forEach((ev) => {
        const evName = String(ev['Event Name'] || '').trim();
        if (!evName) return;
        if (evName.toLowerCase() === c) { best = ev; bestScore = 999; return; }
        const eCompact = window.magbZeffyCompact(evName);
        if (cCompact && cCompact.length >= 5 && eCompact && eCompact.length >= 5) {
          if (eCompact === cCompact) {
            if (900 > bestScore) { bestScore = 900; best = ev; }
            return;
          }
          if (eCompact.includes(cCompact) || cCompact.includes(eCompact)) {
            const cScore = 100 + Math.min(cCompact.length, eCompact.length);
            if (cScore > bestScore) { bestScore = cScore; best = ev; }
            return;
          }
          const eFirstTwo = window.magbZeffyTokens(evName).slice(0, 2).join('');
          if (eFirstTwo.length >= 6 && cCompact.includes(eFirstTwo)) {
            const fScore = 90 + eFirstTwo.length;
            if (fScore > bestScore) { bestScore = fScore; best = ev; }
            return;
          }
        }
        const eSet = new Set(window.magbZeffyTokens(evName));
        let hits = 0;
        let strongHit = false;
        cTokens.forEach((t) => {
          if (eSet.has(t)) {
            hits++;
            if (t.length >= 6) strongHit = true;
          }
        });
        const score = (hits >= 2 || (hits === 1 && strongHit)) ? hits : 0;
        if (score > bestScore) { bestScore = score; best = ev; }
      });
      return best;
    };

    window.magbReconcileStatementRows = function(txList, source) {
      const _pAmt = (v) => Math.abs(parseFloat(String(v || 0).replace(/[^0-9.-]/g, '')) || 0);
      const _pDay = (s) => { const t = Date.parse(String(s || '').trim()); return isNaN(t) ? null : t; };
      const _allKnownZeffyIds = new Set();
      const _collectIds = (r) => {
        if (!r) return;
        if (Array.isArray(r.zeffyIds)) r.zeffyIds.forEach((id) => { const k = String(id || '').trim().toLowerCase(); if (k) _allKnownZeffyIds.add(k); });
        ['Zeffy ID', 'Zeffy Payment ID', 'orderId'].forEach((col) => {
          const v = String(r[col] || '').trim().toLowerCase();
          if (v) _allKnownZeffyIds.add(v);
        });
        const n = String(r['Notes'] || '');
        const matches = n.match(/\[zeffy:([^\]]+)\]/gi) || [];
        matches.forEach((m) => {
          const id = m.replace(/^\[zeffy:|\]$/gi, '').trim().toLowerCase();
          if (id) _allKnownZeffyIds.add(id);
        });
      };
      (state.donations || []).forEach(_collectIds);
      (state.dues || []).forEach(_collectIds);

      const _existingPool = [
        ...(state.deposits || []).map((r) => ({ dt: _pDay(r['Date']), amt: _pAmt(r['Amount']), id: String(r['Deposit ID'] || ''), notes: String(r['Notes'] || '').toLowerCase() })),
        ...(state.expenses || []).map((r) => ({ dt: _pDay(r['Expense Date'] || r['Date']), amt: _pAmt(r['Amount']), id: String(r['Expense ID'] || ''), notes: String(r['Purpose / Event Description'] || r['Notes'] || '').toLowerCase() })),
        ...(state.donations || []).map((r) => ({ dt: _pDay(r['Donation Date'] || r['Date']), amt: _pAmt(r['Amount']), id: String(r['Donation ID'] || ''), notes: String(r['Notes'] || '').toLowerCase() })),
        ...(state.dues || []).map((r) => ({ dt: _pDay(r['Payment Date'] || r['Date']), amt: _pAmt(r['Amount']), id: String(r['Zeffy Payment ID'] || r['Zeffy ID'] || r['Dues ID'] || ''), notes: String(r['Notes'] || '').toLowerCase() })),
        ...(state.disbursements || []).map((r) => ({ dt: _pDay(r['Date']), amt: _pAmt(r['Amount']), id: String(r['Disbursement ID'] || ''), notes: String(r['Notes'] || '').toLowerCase() }))
      ];

      // Pre-match events & sum CSV totals per matched Event for roll-up coverage check
      const preMatched = (txList || []).map((tx) => (source === 'zeffy' && tx && tx.type !== 'dues')
        ? window.magbFindEventForZeffyCampaign(tx.event || tx.campaign || tx.category || '', tx.eventId || '')
        : null);
      const csvEventSums = {};
      (txList || []).forEach((tx, idx) => {
        const ev = preMatched[idx];
        if (!ev) return;
        const evId = String(ev['Event ID'] || '').trim();
        if (!evId) return;
        csvEventSums[evId] = Math.round(((csvEventSums[evId] || 0) + _pAmt(tx && tx.amount)) * 100) / 100;
      });

      let missingCount = 0;
      let loggedCount = 0;
      let coveredCount = 0;
      const annotated = (txList || []).map((tx, i) => {
        const amt = _pAmt(tx && tx.amount);
        const dt = _pDay(tx && tx.date);
        const oid = String((tx && tx.orderId) || '').trim().toLowerCase();
        const matchedEvent = preMatched[i];
        let logged = false;
        let badge = 'New';

        if (oid && _allKnownZeffyIds.has(oid)) {
          logged = true;
          badge = 'Already Logged';
        } else if (matchedEvent) {
          const evId = String(matchedEvent['Event ID'] || '').trim();
          const evDigital = _pAmt(matchedEvent['Digital Donations'] || matchedEvent['Zeffy Donations'] || 0);
          const csvSum = csvEventSums[evId] || 0;
          if (evDigital > 0 && Math.abs(evDigital - csvSum) <= 0.02) {
            logged = true;
            badge = 'Covered by Event';
            coveredCount++;
          }
        }
        if (!logged && amt > 0) {
          const hit = _existingPool.some((ex) => {
            if (oid && (ex.id.toLowerCase() === oid || ex.notes.includes(oid))) return true;
            return Math.abs(ex.amt - amt) <= 0.02 && (dt === null || ex.dt === null || Math.abs(ex.dt - dt) <= 4 * 86400000);
          });
          if (hit) {
            logged = true;
            badge = 'Already Logged';
          }
        }
        if (logged) loggedCount++; else missingCount++;
        return { tx, i, logged, badge, matchedEvent };
      });
      return { annotated, missingCount, loggedCount, coveredCount };
    };

    window.magbOpenManualEtsyModal = function() {
      const sel = document.getElementById('me-item');
      if (sel) {
        const items = (state.inventory || []).map((it, idx) => ({
          idx,
          name: String(it['Item Name'] || it['Name'] || it['Item'] || '').trim(),
          sku: String(it['Item SKU'] || it['SKU'] || '').trim(),
          qty: it['Quantity'] !== undefined ? it['Quantity'] : (it['Qty'] !== undefined ? it['Qty'] : it['Stock'])
        })).filter((x) => x.name);
        sel.innerHTML = '<option value="">(None — cash/payout only)</option>'
          + items.map((x) => `<option value="${x.idx}">${escapeHtml(x.name)}${x.sku ? ' (' + escapeHtml(x.sku) + ')' : ''}${x.qty !== undefined && x.qty !== '' ? ' — ' + escapeHtml(String(x.qty)) + ' in stock' : ''}</option>`).join('');
      }
      if (document.getElementById('me-date')) document.getElementById('me-date').value = new Date().toISOString().slice(0, 10);
      if (document.getElementById('me-amount')) document.getElementById('me-amount').value = '';
      if (document.getElementById('me-buyer')) document.getElementById('me-buyer').value = '';
      if (document.getElementById('me-qty')) document.getElementById('me-qty').value = '1';
      if (document.getElementById('me-deduct-stock')) document.getElementById('me-deduct-stock').checked = true;
      if (document.getElementById('me-notes')) document.getElementById('me-notes').value = '';
      document.getElementById('manual-etsy-modal')?.classList.remove('hidden');
    };

    window.magbLogManualEtsySale = function(payload) {
      const amt = parseFloat(String((payload && payload.amount) || '0').replace(/[^0-9.-]/g, '')) || 0;
      if (amt <= 0) return { ok: false, reason: 'invalid_amount' };
      const dt = String((payload && payload.date) || new Date().toISOString().slice(0, 10)).trim();
      const buyer = String((payload && payload.buyer) || '').trim();
      const notesIn = String((payload && payload.notes) || '').trim();
      const qty = Math.max(1, parseInt(String((payload && payload.qty) || '1'), 10) || 1);
      const itemIdx = (payload && payload.itemIdx !== '' && payload.itemIdx !== null && payload.itemIdx !== undefined) ? Number(payload.itemIdx) : -1;
      const deductStock = !!(payload && payload.deductStock);

      let itemName = '';
      let stockDeducted = false;
      let invUpdated = null;
      if (itemIdx >= 0 && state.inventory && state.inventory[itemIdx]) {
        const inv = state.inventory[itemIdx];
        itemName = String(inv['Item Name'] || inv['Name'] || inv['Item'] || '').trim();
        if (deductStock) {
          const qtyKey = inv['Quantity'] !== undefined ? 'Quantity' : (inv['Qty'] !== undefined ? 'Qty' : (inv['Stock'] !== undefined ? 'Stock' : 'Quantity'));
          const curQty = parseInt(String(inv[qtyKey] || '0').replace(/[^0-9-]/g, ''), 10) || 0;
          inv[qtyKey] = String(Math.max(0, curQty - qty));
          stockDeducted = true;
          invUpdated = inv;
          if (typeof postSheetAction === 'function') {
            postSheetAction({ action: 'upsertRow', sheetName: 'Inventory', rowIndex: inv._row || null, rowObj: inv });
          }
        }
      }

      const noteParts = [];
      if (itemName) noteParts.push(`${qty}x ${itemName}${stockDeducted ? ' (stock deducted)' : ''}`);
      if (notesIn) noteParts.push(notesIn);
      const rec = {
        'Donation ID': 'DON-ETSY-' + Date.now().toString(36).toUpperCase(),
        'Donation Date': dt,
        'Donor Name': buyer || 'Etsy Sale',
        'Associated Event': '',
        'Event ID': '',
        'Amount': amt.toFixed(2),
        'Donation Method': 'Etsy',
        'Designation': 'General Fund',
        'Notes': noteParts.join(' • ') || 'Manual Etsy sale'
      };
      if (!Array.isArray(state.donations)) state.donations = [];
      state.donations.unshift(rec);
      if (typeof saveState === 'function') saveState();
      if (typeof postSheetAction === 'function') {
        postSheetAction({ action: 'upsertRow', sheetName: 'Donations', rowIndex: null, rowObj: rec });
      }
      return { ok: true, donation: rec, stockDeducted, invUpdated };
    };

    ['btn-close-me', 'btn-cancel-me'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => document.getElementById('manual-etsy-modal')?.classList.add('hidden'));
    });
    document.getElementById('btn-save-me')?.addEventListener('click', () => {
      const res = window.magbLogManualEtsySale({
        amount: document.getElementById('me-amount')?.value || '0',
        date: document.getElementById('me-date')?.value || '',
        buyer: document.getElementById('me-buyer')?.value || '',
        itemIdx: document.getElementById('me-item')?.value ?? '',
        qty: document.getElementById('me-qty')?.value || '1',
        deductStock: !!document.getElementById('me-deduct-stock')?.checked,
        notes: document.getElementById('me-notes')?.value || ''
      });
      if (!res.ok) { showToast('Enter a valid Etsy sale amount.', true); return; }
      if (typeof playProtonPowerUp === 'function') playProtonPowerUp();
      document.getElementById('manual-etsy-modal')?.classList.add('hidden');
      if (typeof render === 'function') render();
      showToast(`Logged Etsy sale ${fmtMoney(res.donation['Amount'])}${res.stockDeducted ? ' & deducted stock' : ''}!`);
    });
