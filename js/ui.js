/* =====================================================================
   St. Jude Cloud Medical Center — Shared UI Helpers
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};

  function esc(val) {
    return String(val ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function initials(name) {
    return String(name || 'SJ').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');
  }

  function fmtCurrency(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN');
  }

  function fmtTime(iso) {
    try { return new Date(iso).toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    catch { return ''; }
  }

  function maskPhone(value) {
    if (!value) return '';
    return String(value).replace(/\+?\d[\d\s\-]{5,}\d/g, (match) => {
      const digits = match.replace(/\D/g, '');
      if (digits.length <= 4) return match;
      return `${'*'.repeat(digits.length - 4)}${digits.slice(-4)}`;
    });
  }

  function sourceBadge(item) {
    if (item?.source === 'Imported') {
      const from = item.sourceHospital ? ` · ${esc(item.sourceHospital)}` : '';
      const dt = item.importDate ? ` (${esc(item.importDate)})` : '';
      return `<span class="badge badge-imported" title="Imported on ${esc(item.importDate || 'N/A')} from ${esc(item.sourceHospital || 'External Hospital')}">Imported</span><div class="subtle">${esc(item.sourceHospital || '')}${dt}</div>`;
    }
    return `<span class="badge badge-teal">In-House</span><div class="subtle">St. Jude Cloud</div>`;
  }

  function brandLogoSVG(size = 32) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#0E7490"/>
      <path d="M12.2 27.5C9.3 27.5 7.2 25.4 7.2 22.8C7.2 20.5 8.9 18.6 11.2 18.2C12 14.3 15.5 11.5 19.7 11.5C24.3 11.5 28 14.8 28.5 19.2C31 19.6 32.8 21.5 32.8 23.9C32.8 26 30.8 27.5 28.4 27.5H12.2Z" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M20 16.5V24.5M16 20.5H24" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  function toast(msg, type = 'ok') {
    const host = document.getElementById('toastContainer');
    if (!host) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    host.appendChild(el);
    window.setTimeout(() => el.remove(), 3800);
  }

  function openModal(eyebrow, title, bodyHTML) {
    document.getElementById('modalEyebrow').textContent = eyebrow;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHTML;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
    document.getElementById('modalBody').innerHTML = '';
  }

  function showRateLimitBanner(secs) {
    const b = document.getElementById('rateBanner');
    const c = document.getElementById('rateCountdown');
    if (b && c) { c.textContent = String(secs); b.classList.remove('hidden'); }
  }

  function hideRateLimitBanner() {
    document.getElementById('rateBanner')?.classList.add('hidden');
  }

  function updateQuotaUI() {
    const pill = document.getElementById('quotaPill');
    if (!pill || !window.MedCloud.security) return;
    const q = window.MedCloud.security.getQuota();
    pill.textContent = q.blocked
      ? `Quota: 0/${q.limit} (${Math.ceil(q.resetMs / 1000)}s)`
      : `Quota: ${q.remaining}/${q.limit} req/min`;
    pill.className = 'quota-pill ' + (q.blocked ? 'blocked' : q.remaining === 1 ? 'warn' : '');
    if (q.blocked) showRateLimitBanner(Math.ceil(q.resetMs / 1000));
    else hideRateLimitBanner();
  }

  function openReportModal(scan, patientName) {
    openModal('DIAGNOSTIC REPORT VIEWER', scan.type, `
      <div class="kv-grid" style="grid-template-columns:1fr 1fr;margin-bottom:14px;">
        <div class="kv-item"><small>Patient</small><strong>${esc(patientName)}</strong></div>
        <div class="kv-item"><small>Report Date</small><strong class="mono">${esc(scan.date)}</strong></div>
        <div class="kv-item"><small>Origin / Provenance</small><div>${sourceBadge(scan)}</div></div>
        <div class="kv-item"><small>Report ID</small><strong class="mono">${esc(scan.id)}</strong></div>
      </div>
      <div class="card" style="background:var(--bg);"><h4 style="margin-bottom:6px;">Clinical Findings</h4><p>${esc(scan.findings)}</p></div>
      <div class="modal-actions no-print">
        <button type="button" class="btn btn-outline" onclick="window.print()">Print Report</button>
        <button type="button" class="btn btn-primary" onclick="window.MedCloud.ui.closeModal()">Close</button>
      </div>`);
  }

  function openInvoiceModal(bill, patient) {
    openModal('HOSPITAL TAX INVOICE', `Invoice ${bill.id}`, `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        ${brandLogoSVG(34)}
        <div><strong>St. Jude Cloud Medical Center</strong><div class="subtle">140 Residency Road, Bengaluru &middot; Billing Desk</div></div>
      </div>
      <div class="kv-grid" style="grid-template-columns:1fr 1fr;margin-bottom:14px;">
        <div class="kv-item"><small>Billed To</small><strong>${esc(patient.name)} (${esc(patient.id)})</strong></div>
        <div class="kv-item"><small>Invoice Date</small><strong class="mono">${esc(bill.date)}</strong></div>
        <div class="kv-item"><small>Category</small><strong>${esc(bill.category)}</strong></div>
        <div class="kv-item"><small>Status</small><strong>${esc(bill.status)}</strong></div>
      </div>
      <table class="data-table" style="margin-bottom:14px;">
        <thead><tr><th>Description</th><th class="text-right">Amount</th></tr></thead>
        <tbody><tr><td>${esc(bill.description)}</td><td class="text-right mono"><strong>${fmtCurrency(bill.amount)}</strong></td></tr></tbody>
      </table>
      <div style="text-align:right;font-size:16px;"><strong>Total: <span class="mono">${fmtCurrency(bill.amount)}</span></strong></div>
      <div class="modal-actions no-print">
        <button type="button" class="btn btn-outline" onclick="window.print()">Print Invoice</button>
        <button type="button" class="btn btn-primary" onclick="window.MedCloud.ui.closeModal()">Close</button>
      </div>`);
  }

  function renderAccessDenied(root, message) {
    root.innerHTML = `<div class="container"><div class="card denied-card">
      <span class="badge badge-err mono">HTTP 403</span>
      <h1>403 Access Denied</h1>
      <p>${esc(message)}</p>
      <button type="button" class="btn btn-primary" id="deniedBackBtn">Return to Authorized Workspace</button>
    </div></div>`;
    document.getElementById('deniedBackBtn')?.addEventListener('click', () => window.MedCloud.app.goHomeForSession());
  }

  function buildPatientPDFSection(p, doctors) {
    const provTag = (item) => item?.source === 'Imported'
      ? `<span class="tag imported">Imported${item.sourceHospital ? ` · ${esc(item.sourceHospital)}` : ''}${item.importDate ? ` (${esc(item.importDate)})` : ''}</span>`
      : `<span class="tag inhouse">In-House</span>`;
    const assignedDocs = (p.doctorIds || []).map((id) => doctors.find((d) => d.id === id)).filter(Boolean);
    const totalBilled = (p.bills || []).reduce((s, b) => s + Number(b.amount || 0), 0);
    const totalPending = (p.bills || []).filter((b) => b.status === 'Pending').reduce((s, b) => s + Number(b.amount || 0), 0);

    return `
      <section class="pdf-patient">
        <div class="pdf-hdr">
          <div class="pdf-brand">
            ${brandLogoSVG(34)}
            <div>
              <h1>St. Jude Cloud Medical Center</h1>
              <p>140 Residency Road, Bengaluru &middot; Unified Patient Health Record (PDF Export)</p>
            </div>
          </div>
          <div class="pdf-meta">
            <div><strong>${esc(p.id)}</strong></div>
            <div>Exported: ${esc(new Date().toISOString().slice(0, 10))}</div>
          </div>
        </div>

        <div class="pdf-grid">
          <div><small>Patient Name</small><strong>${esc(p.name)}</strong></div>
          <div><small>Age / DOB</small><strong>${esc(p.age)} yrs (${esc(p.dob)})</strong></div>
          <div><small>Gender / Blood Group</small><strong>${esc(p.gender)} &middot; ${esc(p.bloodGroup)}</strong></div>
          <div><small>Status</small><strong>${esc(p.status)}</strong></div>
          <div><small>Allergies</small><strong>${esc(p.allergies)}</strong></div>
          <div><small>Registered Date</small><strong>${esc(p.registeredAt)}</strong></div>
          <div><small>Contact / Email</small><strong>${esc(maskPhone(p.phone))} &middot; ${esc(p.email)}</strong></div>
          <div><small>Latest Vitals</small><strong>${esc(p.vitals)}</strong></div>
          <div class="span-2"><small>Emergency Contact</small><strong>${esc(maskPhone(p.emergency))}</strong></div>
          <div class="span-2"><small>Residential Address</small><strong>${esc(p.address)}</strong></div>
        </div>

        <h2>Diseases &amp; Conditions</h2>
        ${p.diseases?.length ? `<table><thead><tr><th>Diagnosis</th><th>Root Cause</th><th>Severity</th><th>Status</th><th>Date</th><th>Source</th></tr></thead><tbody>
          ${p.diseases.map((d) => `<tr><td><strong>${esc(d.name)}</strong></td><td>${esc(d.cause)}</td><td>${esc(d.severity)}</td><td>${esc(d.status)}</td><td class="mono">${esc(d.date)}</td><td>${provTag(d)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="empty">No diseases recorded.</p>`}

        <h2>Medications</h2>
        ${p.medications?.length ? `<table><thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Doctor</th><th>Status</th><th>Source</th></tr></thead><tbody>
          ${p.medications.map((m) => `<tr><td><strong>${esc(m.name)}</strong></td><td class="mono">${esc(m.dosage)}</td><td>${esc(m.frequency)}</td><td>${esc(m.duration)}</td><td>${esc(m.doctor)}</td><td>${esc(m.status)}</td><td>${provTag(m)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="empty">No medications recorded.</p>`}

        <h2>Treating Doctors (In-House &amp; Imported Specialists)</h2>
        <table><thead><tr><th>Name</th><th>Specialty</th><th>Hospital</th><th>Contact</th><th>Source</th></tr></thead><tbody>
          ${assignedDocs.map((d) => `<tr><td><strong>${esc(d.name)}</strong></td><td>${esc(d.specialty)}</td><td>St. Jude Cloud Medical Center</td><td class="mono">${esc(d.phone)}</td><td><span class="tag inhouse">In-House</span></td></tr>`).join('')}
          ${(p.externalDoctors || []).map((e) => `<tr><td><strong>${esc(e.name)}</strong></td><td>${esc(e.specialty)}</td><td>${esc(e.hospital)}</td><td class="mono">${esc(e.contact)}</td><td><span class="tag imported">Imported</span></td></tr>`).join('')}
        </tbody></table>

        <h2>Treatment Timeline</h2>
        ${p.treatments?.length ? `<table><thead><tr><th>Date</th><th>Visit Type</th><th>Doctor</th><th>Clinical Note</th><th>Source</th></tr></thead><tbody>
          ${p.treatments.map((t) => `<tr><td class="mono">${esc(t.date)}</td><td><strong>${esc(t.type)}</strong></td><td>${esc(t.doctor)}</td><td>${esc(t.note)}</td><td>${provTag(t)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="empty">No treatment notes recorded.</p>`}

        <h2>Scanning &amp; Diagnostic Reports</h2>
        ${p.scans?.length ? `<table><thead><tr><th>ID</th><th>Scan / Lab</th><th>Date</th><th>Findings</th><th>Source</th></tr></thead><tbody>
          ${p.scans.map((s) => `<tr><td class="mono">${esc(s.id)}</td><td><strong>${esc(s.type)}</strong></td><td class="mono">${esc(s.date)}</td><td>${esc(s.findings)}</td><td>${provTag(s)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="empty">No scanning reports recorded.</p>`}

        <h2>Operations &amp; Surgical History</h2>
        ${p.operations?.length ? `<table><thead><tr><th>Procedure</th><th>Date</th><th>Surgeon</th><th>Outcome</th><th>Source</th></tr></thead><tbody>
          ${p.operations.map((o) => `<tr><td><strong>${esc(o.name)}</strong></td><td class="mono">${esc(o.date)}</td><td>${esc(o.surgeon)}</td><td>${esc(o.outcome)}</td><td>${provTag(o)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="empty">No surgical history recorded.</p>`}

        <h2>Bills &amp; Invoices (Total: ${fmtCurrency(totalBilled)} | Pending: ${fmtCurrency(totalPending)})</h2>
        ${p.bills?.length ? `<table><thead><tr><th>Invoice</th><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Status</th></tr></thead><tbody>
          ${p.bills.map((b) => `<tr><td class="mono">${esc(b.id)}</td><td class="mono">${esc(b.date)}</td><td>${esc(b.category)}</td><td>${esc(b.description)}</td><td class="mono"><strong>${fmtCurrency(b.amount)}</strong></td><td>${esc(b.status)}</td></tr>`).join('')}
        </tbody></table>` : `<p class="empty">No invoices recorded.</p>`}

        <div class="pdf-foot">Generated by St. Jude Cloud Medical Center EHR &middot; Confidential Clinical Export (Demo Data)</div>
      </section>`;
  }

  function openPrintPDFDocument(title, bodyHTML) {
    const win = window.open('', '_blank', 'width=960,height=780');
    if (!win) {
      toast('Popup blocked — allow popups for this site to export PDF.', 'err');
      return;
    }
    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(title)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Inter", "Segoe UI", Arial, sans-serif; font-size: 11px; color: #0F172A; line-height: 1.45; background: #FFFFFF; }
    .toolbar { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; background: #0B192C; color: #FFF; margin-bottom: 14px; }
    .toolbar button { background: #0B6E87; color: #FFF; border: 0; border-radius: 6px; padding: 7px 14px; font-weight: 600; cursor: pointer; font-size: 12px; }
    .pdf-patient { padding: 4px 16px 20px; page-break-after: always; }
    .pdf-patient:last-child { page-break-after: auto; }
    .pdf-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0B6E87; padding-bottom: 10px; margin-bottom: 12px; }
    .pdf-brand { display: flex; align-items: center; gap: 10px; }
    .pdf-brand h1 { margin: 0; font-size: 17px; color: #0B192C; }
    .pdf-brand p { margin: 2px 0 0; font-size: 10px; color: #475569; }
    .pdf-meta { text-align: right; font-family: Consolas, monospace; font-size: 10.5px; color: #334155; }
    .pdf-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 12px; }
    .pdf-grid > div { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 4px; padding: 6px 8px; }
    .pdf-grid .span-2 { grid-column: span 2; }
    .pdf-grid small { display: block; font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.04em; color: #64748B; font-weight: 700; }
    .pdf-grid strong { display: block; font-size: 10.5px; margin-top: 2px; }
    h2 { font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.05em; color: #0B6E87; border-bottom: 1px solid #E2E8F0; padding-bottom: 3px; margin: 12px 0 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 6px; }
    th, td { border: 1px solid #CBD5E1; padding: 5px 6px; text-align: left; vertical-align: top; }
    th { background: #F1F5F9; font-weight: 700; color: #334155; }
    .mono { font-family: Consolas, monospace; white-space: nowrap; }
    .tag { display: inline-block; padding: 1px 5px; border-radius: 99px; font-size: 8.5px; font-weight: 700; }
    .tag.inhouse { background: #ECFAFD; color: #0B6E87; border: 1px solid #A5E3EF; }
    .tag.imported { background: #EEF2FF; color: #4338CA; border: 1px solid #C7D2FE; }
    .empty { color: #64748B; font-style: italic; margin: 4px 0 8px; }
    .pdf-foot { margin-top: 14px; padding-top: 6px; border-top: 1px solid #CBD5E1; font-size: 9px; color: #64748B; text-align: center; }
    @media print { .toolbar { display: none !important; } .pdf-patient { padding: 0; } }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${esc(title)}</strong> — Select <em>"Save as PDF"</em> in the print dialog</span>
    <button onclick="window.print()">Save / Print as PDF</button>
  </div>
  ${bodyHTML}
</body>
</html>`);
    win.document.close();
    win.focus();
    win.setTimeout(() => { try { win.print(); } catch {} }, 250);
  }

  function exportPatientPDF(patient) {
    if (!patient) return;
    const state = window.MedCloud.store.loadState();
    const sess = window.MedCloud.store.getSession();
    window.MedCloud.store.addAudit(sess?.id || 'ANON', sess?.role || 'Public', 'PATIENT_PDF_EXPORT', 200, `Exported PDF health record for ${patient.id} (${patient.name}).`);
    openPrintPDFDocument(`${patient.id} — ${patient.name} Health Record`, buildPatientPDFSection(patient, state.doctors || []));
    toast(`Opened PDF export for ${patient.name} (${patient.id}).`, 'ok');
  }

  function exportAllPatientsPDF() {
    const state = window.MedCloud.store.loadState();
    const sess = window.MedCloud.store.getSession();
    if (!state.patients?.length) return;
    window.MedCloud.store.addAudit(sess?.id || 'ADM-001', sess?.role || 'Admin', 'BULK_PDF_EXPORT', 200, `Exported combined PDF for ${state.patients.length} patients.`);
    const sections = state.patients.map((p) => buildPatientPDFSection(p, state.doctors || [])).join('');
    openPrintPDFDocument(`St. Jude Cloud — All Patients (${state.patients.length})`, sections);
    toast(`Opened PDF export for all ${state.patients.length} patients.`, 'ok');
  }

  window.MedCloud.ui = {
    esc, initials, fmtCurrency, fmtTime, maskPhone, sourceBadge, brandLogoSVG,
    toast, openModal, closeModal,
    showRateLimitBanner, hideRateLimitBanner, updateQuotaUI,
    openReportModal, openInvoiceModal, renderAccessDenied,
    exportPatientPDF, exportAllPatientsPDF
  };
})();
