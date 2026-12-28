/* =====================================================================
   St. Jude Cloud Medical Center — Patient Portal (Read-Only PHR)
   Clearly tags every clinical record as In-House or Imported (+ source).
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};
  const { esc, fmtCurrency, maskPhone, sourceBadge, openReportModal, openInvoiceModal, exportPatientPDF } = window.MedCloud.ui;
  const { loadState, getSession } = window.MedCloud.store;

  let activeTab = 'diseases';

  function collectImported(p) {
    const out = [];
    ['diseases', 'medications', 'treatments', 'scans', 'operations'].forEach((k) => {
      (p[k] || []).forEach((item) => {
        if (item.source === 'Imported') {
          out.push({ category: k.slice(0, -1).toUpperCase(), label: item.name || item.type || 'Record', sourceHospital: item.sourceHospital, importDate: item.importDate, recordDate: item.date || '—' });
        }
      });
    });
    return out;
  }

  function render(root) {
    const sess = getSession();
    const state = loadState();
    const p = state.patients.find((x) => x.id === sess?.id);
    if (!p) { root.innerHTML = `<div class="container"><div class="card empty-state"><h3>Record not found</h3></div></div>`; return; }

    const inHouseDocs = (p.doctorIds || []).map((id) => state.doctors.find((d) => d.id === id)).filter(Boolean);
    const importedList = collectImported(p);
    const totalBilled = p.bills.reduce((s, b) => s + Number(b.amount || 0), 0);
    const totalPending = p.bills.filter((b) => b.status === 'Pending').reduce((s, b) => s + Number(b.amount || 0), 0);

    const tabs = [
      ['diseases', 'Diseases & Causes'],
      ['medications', 'Medications'],
      ['doctors', 'Treating Doctors'],
      ['timeline', 'Timeline'],
      ['scans', 'Scan Reports'],
      ['operations', 'Operations'],
      ['imported', `Imported History (${importedList.length})`],
      ['bills', 'Bills & Invoices']
    ];

    root.innerHTML = `
      <div class="container">
        <div class="portal-head">
          <div>
            <p class="eyebrow">PATIENT PORTAL &middot; READ-ONLY PHR</p>
            <h1>${esc(p.name)}</h1>
            <p class="muted"><span class="mono">${esc(p.id)}</span> &middot; Registered: <span class="mono">${esc(p.registeredAt)}</span> at ${esc(state.hospital.name)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <span class="badge badge-imported">${importedList.length} Imported Records</span>
            <span class="badge ${p.status === 'Critical' ? 'badge-err' : p.status === 'Resolved' ? 'badge-ok' : 'badge-warn'}">${esc(p.status)}</span>
            <button type="button" class="btn btn-primary btn-sm" id="exportMyPdfBtn">Export My Record (PDF)</button>
          </div>
        </div>

        <div class="card" style="margin-bottom:20px;">
          <div class="card-head"><h3>Demographics &amp; Contact Details</h3><span class="badge badge-ok">Own Record Only</span></div>
          <div class="kv-grid">
            <div class="kv-item"><small>Patient ID</small><strong class="mono">${esc(p.id)}</strong></div>
            <div class="kv-item"><small>Age / DOB</small><strong class="mono">${esc(p.age)} yrs (${esc(p.dob)})</strong></div>
            <div class="kv-item"><small>Gender / Blood</small><strong>${esc(p.gender)} &middot; <span class="mono">${esc(p.bloodGroup)}</span></strong></div>
            <div class="kv-item"><small>Allergies</small><strong>${esc(p.allergies)}</strong></div>
            <div class="kv-item"><small>Contact Number</small><strong class="mono">${esc(maskPhone(p.phone))}</strong></div>
            <div class="kv-item"><small>Email</small><strong>${esc(p.email)}</strong></div>
            <div class="kv-item"><small>Emergency Contact</small><strong>${esc(maskPhone(p.emergency))}</strong></div>
            <div class="kv-item"><small>Registered Date</small><strong class="mono">${esc(p.registeredAt)}</strong></div>
            <div class="kv-item" style="grid-column:1/-1;"><small>Residential Address</small><strong>${esc(p.address)}</strong></div>
          </div>
        </div>

        <div class="tabs">${tabs.map(([k, lbl]) => `<button type="button" class="tab-btn ${activeTab === k ? 'active' : ''}" data-ptab="${k}">${lbl}</button>`).join('')}</div>
        <div>${renderTab(activeTab, p, inHouseDocs, importedList, totalBilled, totalPending)}</div>
      </div>`;

    document.getElementById('exportMyPdfBtn')?.addEventListener('click', () => exportPatientPDF(p));
    root.querySelectorAll('[data-ptab]').forEach((b) => b.addEventListener('click', () => { activeTab = b.dataset.ptab; render(root); }));
    root.querySelectorAll('[data-view-scan]').forEach((b) => b.addEventListener('click', () => {
      const s = p.scans.find((x) => x.id === b.dataset.viewScan);
      if (s) openReportModal(s, p.name);
    }));
    root.querySelectorAll('[data-view-bill]').forEach((b) => b.addEventListener('click', () => {
      const inv = p.bills.find((x) => x.id === b.dataset.viewBill);
      if (inv) openInvoiceModal(inv, p);
    }));
  }

  function renderTab(tab, p, inHouseDocs, importedList, totalBilled, totalPending) {
    if (tab === 'diseases') {
      return p.diseases.length ? `<div class="card"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Diagnosis</th><th>Root Cause</th><th>Severity</th><th>Status</th><th>Date</th><th>Source</th></tr></thead>
        <tbody>${p.diseases.map((d) => `<tr><td><strong>${esc(d.name)}</strong></td><td>${esc(d.cause)}</td>
          <td><span class="badge ${d.severity === 'Severe' ? 'badge-err' : d.severity === 'Moderate' ? 'badge-warn' : 'badge-ok'}">${esc(d.severity)}</span></td>
          <td>${esc(d.status)}</td><td class="mono">${esc(d.date)}</td><td>${sourceBadge(d)}</td></tr>`).join('')}</tbody></table></div></div>`
        : `<div class="card empty-state">No diseases recorded.</div>`;
    }
    if (tab === 'medications') {
      return p.medications.length ? `<div class="card"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Doctor</th><th>Status</th><th>Source</th></tr></thead>
        <tbody>${p.medications.map((m) => `<tr><td><strong>${esc(m.name)}</strong></td><td class="mono">${esc(m.dosage)}</td><td>${esc(m.frequency)}</td><td>${esc(m.duration)}</td><td>${esc(m.doctor)}</td><td>${esc(m.status)}</td><td>${sourceBadge(m)}</td></tr>`).join('')}</tbody></table></div></div>`
        : `<div class="card empty-state">No medications recorded.</div>`;
    }
    if (tab === 'doctors') {
      return `<div class="grid-2">
        ${inHouseDocs.map((d) => `<div class="card"><span class="badge badge-teal">In-House &middot; ${esc(d.department)}</span><h3 style="margin:8px 0 4px;">${esc(d.name)}</h3><p class="muted">${esc(d.specialty)}</p><p class="mono subtle" style="margin-top:6px;">${esc(d.phone)}</p><p class="subtle">${esc(d.email)}</p></div>`).join('')}
        ${(p.externalDoctors || []).map((e) => `<div class="card"><span class="badge badge-imported">Imported Specialist</span><h3 style="margin:8px 0 4px;">${esc(e.name)}</h3><p class="muted">${esc(e.specialty)} &middot; ${esc(e.hospital)}</p><p class="mono subtle" style="margin-top:6px;">${esc(e.contact)}</p></div>`).join('')}
      </div>`;
    }
    if (tab === 'timeline') {
      const merged = [...(p.treatments || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
      return merged.length ? `<div class="card"><div class="timeline">${merged.map((t) => `
        <div class="timeline-item ${t.source === 'Imported' ? 'is-imported' : ''}">
          <div class="timeline-date">${esc(t.date)}</div>
          <div><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><strong>${esc(t.type)}</strong>${t.source === 'Imported' ? `<span class="badge badge-imported">Imported · ${esc(t.sourceHospital)}</span>` : `<span class="badge badge-teal">In-House</span>`}</div>
            <p class="subtle" style="margin-top:2px;">${esc(t.doctor)}${t.importDate ? ` &middot; Imported on ${esc(t.importDate)}` : ''}</p>
            <p style="margin-top:4px;font-size:13.5px;">${esc(t.note)}</p></div>
        </div>`).join('')}</div></div>` : `<div class="card empty-state">No timeline entries.</div>`;
    }
    if (tab === 'scans') {
      return p.scans.length ? `<div class="card"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>ID</th><th>Scan / Report</th><th>Date</th><th>Findings</th><th>Source</th><th>Action</th></tr></thead>
        <tbody>${p.scans.map((s) => `<tr><td class="mono">${esc(s.id)}</td><td><strong>${esc(s.type)}</strong></td><td class="mono">${esc(s.date)}</td><td>${esc(s.findings)}</td><td>${sourceBadge(s)}</td>
          <td><button class="btn btn-outline btn-sm" data-view-scan="${esc(s.id)}">View</button></td></tr>`).join('')}</tbody></table></div></div>`
        : `<div class="card empty-state">No scan reports.</div>`;
    }
    if (tab === 'operations') {
      return p.operations.length ? `<div class="card"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Procedure</th><th>Date</th><th>Surgeon</th><th>Outcome</th><th>Source</th></tr></thead>
        <tbody>${p.operations.map((o) => `<tr><td><strong>${esc(o.name)}</strong></td><td class="mono">${esc(o.date)}</td><td>${esc(o.surgeon)}</td><td>${esc(o.outcome)}</td><td>${sourceBadge(o)}</td></tr>`).join('')}</tbody></table></div></div>`
        : `<div class="card empty-state">No surgical history recorded.</div>`;
    }
    if (tab === 'imported') {
      return `<div class="card">
        <div class="card-head"><h3>Imported External Hospital History</h3><span class="badge badge-imported">${importedList.length} records</span></div>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Category</th><th>Record Summary</th><th>Source External Hospital</th><th>Record Date</th><th>Imported On</th></tr></thead>
          <tbody>${importedList.map((i) => `<tr><td><span class="badge badge-imported">${esc(i.category)}</span></td><td><strong>${esc(i.label)}</strong></td><td>${esc(i.sourceHospital)}</td><td class="mono">${esc(i.recordDate)}</td><td class="mono">${esc(i.importDate || '—')}</td></tr>`).join('')}</tbody>
        </table></div></div>`;
    }
    return `
      <div class="grid-3" style="margin-bottom:16px;">
        <div class="kpi-card"><small>Total Billed</small><strong>${fmtCurrency(totalBilled)}</strong><span>${p.bills.length} invoices</span></div>
        <div class="kpi-card"><small>Paid</small><strong style="color:var(--ok);">${fmtCurrency(totalBilled - totalPending)}</strong><span>Cleared</span></div>
        <div class="kpi-card"><small>Pending Balance</small><strong style="color:${totalPending > 0 ? 'var(--err)' : 'var(--ok)'};">${fmtCurrency(totalPending)}</strong><span>${totalPending > 0 ? 'Due' : 'Settled'}</span></div>
      </div>
      <div class="card"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Invoice</th><th>Date</th><th>Category</th><th>Description</th><th class="text-right">Amount</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>${p.bills.map((b) => `<tr><td class="mono">${esc(b.id)}</td><td class="mono">${esc(b.date)}</td><td>${esc(b.category)}</td><td>${esc(b.description)}</td><td class="text-right mono"><strong>${fmtCurrency(b.amount)}</strong></td>
          <td><span class="badge ${b.status === 'Paid' ? 'badge-ok' : 'badge-warn'}">${esc(b.status)}</span></td>
          <td><button class="btn btn-outline btn-sm" data-view-bill="${esc(b.id)}">Invoice</button></td></tr>`).join('')}</tbody></table></div></div>`;
  }

  window.MedCloud.portalPatient = { render };
})();
