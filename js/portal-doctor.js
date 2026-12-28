/* =====================================================================
   St. Jude Cloud Medical Center — Doctor Clinical Workbench
   Isolated view + All/In-House/Imported filter + 3 RPM rate-limited CRUD
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};
  const { esc, fmtCurrency, sourceBadge, toast, openModal, closeModal, openReportModal, openInvoiceModal, exportPatientPDF } = window.MedCloud.ui;
  const { loadState, saveState, getSession, addAudit } = window.MedCloud.store;
  const { checkRateLimit } = window.MedCloud.security;

  let selectedId = null;
  let activeSec = 'diseases';
  let searchQ = '';
  let sourceFilter = 'all';

  function countImportedAll(patients) {
    let n = 0;
    patients.forEach((p) => ['diseases', 'medications', 'treatments', 'scans', 'operations'].forEach((k) => {
      n += (p[k] || []).filter((i) => i.source === 'Imported').length;
    }));
    return n;
  }

  function render(root) {
    const sess = getSession();
    const state = loadState();
    const doc = state.doctors.find((d) => d.id === sess?.id);
    if (!doc) { root.innerHTML = `<div class="container"><div class="card empty-state"><h3>Doctor not found</h3></div></div>`; return; }

    const filtered = state.patients.filter((p) => {
      const q = searchQ.trim().toLowerCase();
      return !q || p.id.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.diseases.some((d) => d.name.toLowerCase().includes(q));
    });
    if (!selectedId || !state.patients.some((p) => p.id === selectedId)) selectedId = filtered[0]?.id || state.patients[0]?.id;
    const patient = state.patients.find((p) => p.id === selectedId);
    const activeCases = state.patients.filter((p) => p.status !== 'Resolved').length;

    root.innerHTML = `
      <div class="container">
        <div class="portal-head">
          <div>
            <p class="eyebrow">HOSPITAL CLINICAL WORKBENCH</p>
            <h1>${esc(doc.name)}</h1>
            <p class="muted"><span class="mono">${esc(doc.id)}</span> &middot; ${esc(doc.department)} &middot; ${esc(doc.specialty)}</p>
          </div>
          <span class="badge badge-teal">3 RPM Clinical CRUD</span>
        </div>

        <div class="grid-4" style="margin-bottom:20px;">
          <div class="kpi-card"><small>Total Patients</small><strong>${state.patients.length}</strong><span>Hospital registry</span></div>
          <div class="kpi-card"><small>Active Cases</small><strong>${activeCases}</strong><span>Open charts</span></div>
          <div class="kpi-card"><small>Imported Records</small><strong style="color:var(--imported);">${countImportedAll(state.patients)}</strong><span>From external hospitals</span></div>
          <div class="kpi-card"><small>Department</small><strong style="font-size:17px;padding-top:6px;">${esc(doc.department)}</strong><span>St. Jude Cloud</span></div>
        </div>

        <div class="card" style="margin-bottom:20px;">
          <div class="card-head"><h3>Patient Directory</h3><span class="badge mono">${filtered.length} patients</span></div>
          <div class="toolbar">
            <input id="docSearch" type="search" placeholder="Search by Patient ID, name, or disease..." value="${esc(searchQ)}">
            <select id="docSourceFilter" aria-label="Filter record source">
              <option value="all" ${sourceFilter === 'all' ? 'selected' : ''}>Records: All</option>
              <option value="In-House" ${sourceFilter === 'In-House' ? 'selected' : ''}>Records: In-House Only</option>
              <option value="Imported" ${sourceFilter === 'Imported' ? 'selected' : ''}>Records: Imported Only</option>
            </select>
          </div>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Patient ID</th><th>Name</th><th>Age / Blood</th><th>Registered</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>${filtered.map((p) => `<tr style="${p.id === selectedId ? 'background:var(--teal-soft);' : ''}">
              <td class="mono"><strong>${esc(p.id)}</strong></td><td><strong>${esc(p.name)}</strong></td>
              <td class="mono">${p.age} / ${esc(p.bloodGroup)}</td><td class="mono">${esc(p.registeredAt)}</td>
              <td><span class="badge ${p.status === 'Critical' ? 'badge-err' : p.status === 'Resolved' ? 'badge-ok' : 'badge-warn'}">${esc(p.status)}</span></td>
              <td><button class="btn ${p.id === selectedId ? 'btn-primary' : 'btn-outline'} btn-sm" data-sel-pt="${esc(p.id)}">${p.id === selectedId ? 'Active' : 'Inspect'}</button></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>

        ${patient ? renderWorkbench(patient) : ''}
      </div>`;

    document.getElementById('docSearch')?.addEventListener('input', (e) => {
      searchQ = e.target.value;
      render(root);
      const inp = document.getElementById('docSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    });
    document.getElementById('docSourceFilter')?.addEventListener('change', (e) => { sourceFilter = e.target.value; render(root); });
    root.querySelectorAll('[data-sel-pt]').forEach((b) => b.addEventListener('click', () => { selectedId = b.dataset.selPt; render(root); }));
    root.querySelectorAll('[data-dtab]').forEach((b) => b.addEventListener('click', () => { activeSec = b.dataset.dtab; render(root); }));
    bindActions(root, patient, doc);
  }

  function filterBySource(list) {
    if (sourceFilter === 'all') return list;
    return list.filter((i) => (i.source || 'In-House') === sourceFilter);
  }

  function renderWorkbench(p) {
    const tabs = [['diseases', 'Diseases & Causes'], ['medications', 'Medications'], ['treatments', 'Treatments'], ['scans', 'Scan Reports'], ['operations', 'Operations'], ['bills', 'Billing']];
    const rawList = p[activeSec] || [];
    const list = activeSec === 'bills' ? rawList : filterBySource(rawList);

    let tableHTML = `<div class="empty-state">No ${sourceFilter === 'all' ? '' : esc(sourceFilter) + ' '}records in this section.</div>`;
    if (list.length) {
      if (activeSec === 'diseases') {
        tableHTML = `<table class="data-table"><thead><tr><th>Diagnosis</th><th>Cause</th><th>Severity</th><th>Status</th><th>Date</th><th>Source</th><th>Actions</th></tr></thead><tbody>${list.map((d) => `<tr><td><strong>${esc(d.name)}</strong></td><td>${esc(d.cause)}</td><td>${esc(d.severity)}</td><td>${esc(d.status)}</td><td class="mono">${esc(d.date)}</td><td>${sourceBadge(d)}</td><td><div style="display:flex;gap:5px;"><button class="btn btn-outline btn-sm" data-edit="diseases|${esc(d.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del="diseases|${esc(d.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table>`;
      } else if (activeSec === 'medications') {
        tableHTML = `<table class="data-table"><thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Status</th><th>Source</th><th>Actions</th></tr></thead><tbody>${list.map((m) => `<tr><td><strong>${esc(m.name)}</strong></td><td class="mono">${esc(m.dosage)}</td><td>${esc(m.frequency)}</td><td>${esc(m.status)}</td><td>${sourceBadge(m)}</td><td><div style="display:flex;gap:5px;"><button class="btn btn-outline btn-sm" data-edit="medications|${esc(m.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del="medications|${esc(m.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table>`;
      } else if (activeSec === 'treatments') {
        tableHTML = `<table class="data-table"><thead><tr><th>Date</th><th>Type</th><th>Doctor</th><th>Note</th><th>Source</th><th>Action</th></tr></thead><tbody>${list.map((t) => `<tr><td class="mono">${esc(t.date)}</td><td><strong>${esc(t.type)}</strong></td><td>${esc(t.doctor)}</td><td>${esc(t.note)}</td><td>${sourceBadge(t)}</td><td><button class="btn btn-danger btn-sm" data-del="treatments|${esc(t.id)}">Remove</button></td></tr>`).join('')}</tbody></table>`;
      } else if (activeSec === 'scans') {
        tableHTML = `<table class="data-table"><thead><tr><th>ID</th><th>Type</th><th>Date</th><th>Findings</th><th>Source</th><th>Actions</th></tr></thead><tbody>${list.map((s) => `<tr><td class="mono">${esc(s.id)}</td><td><strong>${esc(s.type)}</strong></td><td class="mono">${esc(s.date)}</td><td>${esc(s.findings)}</td><td>${sourceBadge(s)}</td><td><div style="display:flex;gap:5px;"><button class="btn btn-outline btn-sm" data-view-scan="${esc(s.id)}">View</button><button class="btn btn-danger btn-sm" data-del="scans|${esc(s.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table>`;
      } else if (activeSec === 'operations') {
        tableHTML = `<table class="data-table"><thead><tr><th>Procedure</th><th>Date</th><th>Surgeon</th><th>Outcome</th><th>Source</th><th>Action</th></tr></thead><tbody>${list.map((o) => `<tr><td><strong>${esc(o.name)}</strong></td><td class="mono">${esc(o.date)}</td><td>${esc(o.surgeon)}</td><td>${esc(o.outcome)}</td><td>${sourceBadge(o)}</td><td><button class="btn btn-danger btn-sm" data-del="operations|${esc(o.id)}">Remove</button></td></tr>`).join('')}</tbody></table>`;
      } else {
        tableHTML = `<table class="data-table"><thead><tr><th>Invoice</th><th>Date</th><th>Category</th><th>Description</th><th class="text-right">Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map((b) => `<tr><td class="mono">${esc(b.id)}</td><td class="mono">${esc(b.date)}</td><td>${esc(b.category)}</td><td>${esc(b.description)}</td><td class="text-right mono">${fmtCurrency(b.amount)}</td><td><span class="badge ${b.status === 'Paid' ? 'badge-ok' : 'badge-warn'}">${esc(b.status)}</span></td><td><div style="display:flex;gap:5px;"><button class="btn btn-outline btn-sm" data-view-bill="${esc(b.id)}">Invoice</button><button class="btn btn-outline btn-sm" data-toggle-bill="${esc(b.id)}">${b.status === 'Paid' ? 'Pending' : 'Paid'}</button><button class="btn btn-danger btn-sm" data-del="bills|${esc(b.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table>`;
      }
    }

    return `<div class="card">
      <div class="card-head">
        <div><p class="eyebrow">ACTIVE CHART &middot; ${esc(p.id)}</p><h2>${esc(p.name)} <span class="muted" style="font-size:14px;">&mdash; ${esc(p.vitals)}</span></h2><p class="subtle">Allergies: <strong>${esc(p.allergies)}</strong> &middot; Status: <strong>${esc(p.status)}</strong></p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" id="exportPtPdfBtn">Export PDF</button>
          <button class="btn btn-outline btn-sm" id="editVitalsBtn">Edit Vitals / Status</button>
          <button class="btn btn-primary btn-sm" id="addEntryBtn">+ Add ${esc(activeSec.slice(0, -1))}</button>
        </div>
      </div>
      <div class="tabs">${tabs.map(([k, lbl]) => `<button type="button" class="tab-btn ${activeSec === k ? 'active' : ''}" data-dtab="${k}">${lbl}</button>`).join('')}</div>
      <div class="table-wrap">${tableHTML}</div>
    </div>`;
  }

  function mutate(root, label, fn) {
    if (!checkRateLimit(label).allowed) return;
    const state = loadState();
    const p = state.patients.find((x) => x.id === selectedId);
    const sess = getSession();
    if (!p) return;
    fn(p);
    saveState(state);
    addAudit(sess.id, 'Doctor', label, 200, `${sess.name} updated ${p.id} (${p.name}).`);
    toast(`${label} saved.`, 'ok');
    render(root);
  }

  function bindActions(root, p, doc) {
    if (!p) return;
    document.getElementById('exportPtPdfBtn')?.addEventListener('click', () => exportPatientPDF(p));
    document.getElementById('editVitalsBtn')?.addEventListener('click', () => {
      openModal('UPDATE VITALS & STATUS', `${p.name} (${p.id})`, `<form id="vf"><div class="form-grid">
        <div><label>Status</label><select name="status"><option ${p.status === 'Active' ? 'selected' : ''}>Active</option><option ${p.status === 'Under Treatment' ? 'selected' : ''}>Under Treatment</option><option ${p.status === 'Critical' ? 'selected' : ''}>Critical</option><option ${p.status === 'Resolved' ? 'selected' : ''}>Resolved</option></select></div>
        <div><label>Allergies</label><input name="allergies" required value="${esc(p.allergies)}"></div>
        <div class="form-full"><label>Vitals</label><input name="vitals" required value="${esc(p.vitals)}"></div>
      </div><div class="modal-actions"><button type="button" class="btn btn-outline" onclick="window.MedCloud.ui.closeModal()">Cancel</button><button type="submit" class="btn btn-primary">Save</button></div></form>`);
      document.getElementById('vf').onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        closeModal();
        mutate(root, 'UPDATE_VITALS', (pt) => { pt.status = fd.get('status'); pt.allergies = fd.get('allergies').trim(); pt.vitals = fd.get('vitals').trim(); });
      };
    });

    document.getElementById('addEntryBtn')?.addEventListener('click', () => openCrudModal(root, p, doc, activeSec));
    root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      const [sec, id] = b.dataset.edit.split('|');
      const existing = (p[sec] || []).find((x) => x.id === id);
      if (existing) openCrudModal(root, p, doc, sec, existing);
    }));
    root.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const [sec, id] = b.dataset.del.split('|');
      if (!window.confirm('Remove this entry?')) return;
      mutate(root, `DELETE_${sec.toUpperCase()}`, (pt) => { pt[sec] = (pt[sec] || []).filter((x) => x.id !== id); });
    }));
    root.querySelectorAll('[data-toggle-bill]').forEach((b) => b.addEventListener('click', () => {
      mutate(root, 'UPDATE_BILL_STATUS', (pt) => { const inv = pt.bills.find((x) => x.id === b.dataset.toggleBill); if (inv) inv.status = inv.status === 'Paid' ? 'Pending' : 'Paid'; });
    }));
    root.querySelectorAll('[data-view-scan]').forEach((b) => b.addEventListener('click', () => {
      const s = p.scans.find((x) => x.id === b.dataset.viewScan); if (s) openReportModal(s, p.name);
    }));
    root.querySelectorAll('[data-view-bill]').forEach((b) => b.addEventListener('click', () => {
      const inv = p.bills.find((x) => x.id === b.dataset.viewBill); if (inv) openInvoiceModal(inv, p);
    }));
  }

  function openCrudModal(root, p, doc, sec, existing = null) {
    const today = new Date().toISOString().slice(0, 10);
    let f = '';
    if (sec === 'diseases') f = `<div class="form-grid"><div class="form-full"><label>Diagnosis</label><input name="name" required value="${esc(existing?.name || '')}"></div><div class="form-full"><label>Root Cause</label><input name="cause" required value="${esc(existing?.cause || '')}"></div><div><label>Severity</label><select name="severity"><option>Mild</option><option>Moderate</option><option>Severe</option></select></div><div><label>Status</label><select name="status"><option>Active</option><option>Under Treatment</option><option>Resolved</option></select></div><div><label>Date</label><input name="date" type="date" required value="${esc(existing?.date || today)}"></div></div>`;
    else if (sec === 'medications') f = `<div class="form-grid"><div class="form-full"><label>Medicine</label><input name="name" required value="${esc(existing?.name || '')}"></div><div><label>Dosage</label><input name="dosage" required value="${esc(existing?.dosage || '')}"></div><div><label>Frequency</label><input name="frequency" required value="${esc(existing?.frequency || '')}"></div><div><label>Duration</label><input name="duration" required value="${esc(existing?.duration || 'Ongoing')}"></div><div><label>Status</label><select name="status"><option>Active</option><option>Completed</option></select></div></div>`;
    else if (sec === 'treatments') f = `<div class="form-grid"><div><label>Date</label><input name="date" type="date" required value="${today}"></div><div><label>Type</label><input name="type" required placeholder="OPD Follow-up"></div><div class="form-full"><label>Clinical Note</label><textarea name="note" required></textarea></div></div>`;
    else if (sec === 'scans') f = `<div class="form-grid"><div><label>Type</label><input name="type" required placeholder="MRI / CT / Lab"></div><div><label>Date</label><input name="date" type="date" required value="${today}"></div><div class="form-full"><label>Findings</label><textarea name="findings" required></textarea></div></div>`;
    else if (sec === 'operations') f = `<div class="form-grid"><div class="form-full"><label>Procedure</label><input name="name" required></div><div><label>Date</label><input name="date" type="date" required value="${today}"></div><div class="form-full"><label>Outcome</label><textarea name="outcome" required></textarea></div></div>`;
    else f = `<div class="form-grid"><div><label>Category</label><select name="category"><option>Consultation</option><option>Labs</option><option>Scans</option><option>Pharmacy</option><option>Surgery</option></select></div><div><label>Amount (₹)</label><input name="amount" type="number" min="1" required></div><div><label>Date</label><input name="date" type="date" required value="${today}"></div><div><label>Status</label><select name="status"><option>Pending</option><option>Paid</option></select></div><div class="form-full"><label>Description</label><input name="description" required></div></div>`;

    openModal(existing ? 'UPDATE RECORD' : 'ADD IN-HOUSE RECORD', `${existing ? 'Edit' : 'Add'} ${sec.slice(0, -1)} — ${p.name}`, `<form id="cf">${f}<div class="modal-actions"><button type="button" class="btn btn-outline" onclick="window.MedCloud.ui.closeModal()">Cancel</button><button type="submit" class="btn btn-primary">${existing ? 'Update' : 'Save'}</button></div></form>`);
    document.getElementById('cf').onsubmit = (e) => {
      e.preventDefault();
      const entry = Object.fromEntries(new FormData(e.target).entries());
      closeModal();
      mutate(root, `${existing ? 'UPDATE' : 'ADD'}_${sec.toUpperCase()}`, (pt) => {
        if (!existing) {
          entry.id = `${sec.slice(0, 2).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
          entry.source = 'In-House';
          entry.sourceHospital = window.MedCloud.HOSPITAL_NAME;
          entry.importDate = null;
        }
        if (sec === 'medications' || sec === 'treatments') entry.doctor = doc.name;
        if (sec === 'operations') entry.surgeon = doc.name;
        if (sec === 'bills') entry.amount = Number(entry.amount);
        if (existing) {
          const i = pt[sec].findIndex((x) => x.id === existing.id);
          if (i >= 0) pt[sec][i] = { ...pt[sec][i], ...entry };
        } else {
          pt[sec].unshift(entry);
        }
      });
    };
  }

  window.MedCloud.portalDoctor = { render };
})();
