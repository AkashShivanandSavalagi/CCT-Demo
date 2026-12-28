/* =====================================================================
   St. Jude Cloud Medical Center — Admin Cloud Control Plane
   Includes Publication-Grade SVG Architecture Diagram, Live Telemetry,
   External Import Sync Logs, Full User Registry CRUD, and Security Center.
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};
  const { esc, fmtTime, toast, openModal, closeModal, exportPatientPDF, exportAllPatientsPDF } = window.MedCloud.ui;
  const { loadState, saveState, resetDemoData, getSession, addAudit, getStorageBytes } = window.MedCloud.store;
  const { checkRateLimit } = window.MedCloud.security;
  const arch = window.MedCloud.archDiagram;

  let activeTab = 'architecture';
  let selectedNode = 'gateway';
  let auditQuery = '';

  function countStats(patients) {
    let inHouse = 0, imported = 0, scans = 0;
    patients.forEach((p) => {
      scans += (p.scans || []).length;
      ['diseases', 'medications', 'treatments', 'scans', 'operations'].forEach((k) => {
        (p[k] || []).forEach((i) => { if (i.source === 'Imported') imported += 1; else inHouse += 1; });
      });
    });
    return { inHouse, imported, scans };
  }

  function render(root) {
    const state = loadState();
    const tabs = [
      ['architecture', 'Cloud Architecture'],
      ['telemetry', 'Live Telemetry'],
      ['data', 'Cloud Data & Imports'],
      ['registry', 'User Registry (CRUD)'],
      ['security', 'Security & Audit']
    ];

    root.innerHTML = `
      <div class="container">
        <div class="portal-head">
          <div>
            <p class="eyebrow">SINGLE-HOSPITAL CLOUD CONTROL PLANE</p>
            <h1>${esc(state.hospital.name)} &mdash; Admin</h1>
            <p class="muted">Signed in as <strong>${esc(state.admin.name)}</strong> (<span class="mono">${esc(state.admin.id)}</span>) &middot; Isolated Admin Workspace</p>
          </div>
          <span class="badge badge-ok">HL7/FHIR Bridge Active</span>
        </div>

        <div class="tabs">${tabs.map(([k, lbl]) => `<button type="button" class="tab-btn ${activeTab === k ? 'active' : ''}" data-atab="${k}">${lbl}</button>`).join('')}</div>
        <div>${renderTab(activeTab, state)}</div>
      </div>`;

    root.querySelectorAll('[data-atab]').forEach((b) => b.addEventListener('click', () => { activeTab = b.dataset.atab; render(root); }));
    bindEvents(root, state);
  }

  function renderTab(tab, state) {
    if (tab === 'architecture') {
      const info = arch.NODES[selectedNode] || arch.NODES.gateway;
      return `
        <div class="arch-layout">
          <div class="card">
            <div class="card-head"><h3>5-Layer Single-Hospital Cloud Architecture Diagram</h3><span class="badge badge-teal">Click any component</span></div>
            ${arch.renderSVG(selectedNode)}
          </div>
          <aside class="card">
            <div class="card-head"><div><p class="eyebrow">${esc(info.layer)}</p><h3>Component Inspector</h3></div><span class="badge badge-ok">Healthy</span></div>
            <h2 style="margin-bottom:8px;">${esc(info.title)}</h2>
            <p class="muted" style="margin-bottom:14px;">${esc(info.role)}</p>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div class="kv-item"><small>Protocol / Security</small><strong class="mono">${esc(info.protocol)}</strong></div>
              <div class="kv-item"><small>Status / Health</small><strong>${esc(info.status)}</strong></div>
              ${info.specs.map(([k, v]) => `<div class="kv-item"><small>${esc(k)}</small><strong class="mono">${esc(v)}</strong></div>`).join('')}
            </div>
          </aside>
        </div>`;
    }

    if (tab === 'telemetry') {
      const t = state.telemetry;
      const kb = (getStorageBytes() / 1024).toFixed(1);
      const pts = t.latencyHistory.map((v, i) => `${(i / Math.max(1, t.latencyHistory.length - 1)) * 260},${60 - Math.min(54, v)}`).join(' ');
      return `
        <div class="grid-4" style="margin-bottom:16px;">
          <div class="kpi-card"><small>API Latency (avg)</small><strong>${t.avgLatencyMs} ms</strong><span>Gateway rolling avg</span></div>
          <div class="kpi-card"><small>Cloud Uptime</small><strong>${t.uptimePct}%</strong><span>Primary + replica</span></div>
          <div class="kpi-card"><small>Requests / Blocks</small><strong>${t.totalRequests}</strong><span>429: ${t.rateLimitHits} &middot; 403: ${t.rbacBlocks}</span></div>
          <div class="kpi-card"><small>External Sync Queue</small><strong style="color:var(--imported);">0 pending</strong><span>${t.importedRecordsSynced} imported ok</span></div>
        </div>
        <div class="grid-2">
          <div class="card"><div class="card-head"><h3>API Latency Trend (ms)</h3><span class="badge badge-ok">Live</span></div>
            <svg viewBox="0 0 260 64" style="width:100%;height:110px;"><polyline fill="none" stroke="#0E7490" stroke-width="2.5" stroke-linejoin="round" points="${pts}"/></svg></div>
          <div class="card"><div class="card-head"><h3>Cloud Service Health</h3><span class="badge mono">${kb} KB DB</span></div>
            <table class="data-table"><tbody>
              <tr><td>Core EHR Engine</td><td><span class="badge badge-ok">Online</span></td><td class="mono text-right">32 ms</td></tr>
              <tr><td>HL7/FHIR Import Bridge</td><td><span class="badge badge-imported">Connected</span></td><td class="mono text-right">48 ms</td></tr>
              <tr><td>3 RPM Rate Limiter</td><td><span class="badge badge-warn">Enforcing</span></td><td class="mono text-right">2 ms</td></tr>
              <tr><td>Standby Backup Replica</td><td><span class="badge badge-ok">Synced</span></td><td class="mono text-right">15m RPO</td></tr>
            </tbody></table></div>
        </div>`;
    }

    if (tab === 'data') {
      const s = countStats(state.patients);
      const total = Math.max(1, s.inHouse + s.imported + s.scans);
      return `
        <div class="grid-2">
          <div class="card">
            <div class="card-head"><h3>Cloud Storage Breakdown</h3><span class="badge mono">${(getStorageBytes() / 1024).toFixed(1)} KB</span></div>
            <div style="margin-bottom:14px;"><div style="display:flex;justify-content:space-between;font-size:13px;"><strong>In-House Hospital EHR (${s.inHouse} entries)</strong><span class="mono">${Math.round((s.inHouse / total) * 100)}%</span></div><div class="bar-track"><div class="bar-fill" style="width:${Math.round((s.inHouse / total) * 100)}%;"></div></div></div>
            <div style="margin-bottom:14px;"><div style="display:flex;justify-content:space-between;font-size:13px;"><strong>Imported External Histories (${s.imported} entries)</strong><span class="mono">${Math.round((s.imported / total) * 100)}%</span></div><div class="bar-track"><div class="bar-fill imported" style="width:${Math.round((s.imported / total) * 100)}%;"></div></div></div>
            <div><div style="display:flex;justify-content:space-between;font-size:13px;"><strong>Imaging &amp; Lab Metadata (${s.scans} reports)</strong><span class="mono">${Math.round((s.scans / total) * 100)}%</span></div><div class="bar-track"><div class="bar-fill ok" style="width:${Math.round((s.scans / total) * 100)}%;"></div></div></div>
          </div>
          <div class="card">
            <div class="card-head"><h3>Backup &amp; Demo Data Reset</h3><span class="badge badge-ok">AES-256 Replica</span></div>
            <p class="muted" style="margin-bottom:14px;">All in-house EHR records and imported HL7/FHIR external histories sync to the standby replica. Reset below to restore the original 15-patient dataset.</p>
            <button type="button" class="btn btn-danger" id="resetDemoBtn">Reset Demo Data (15 Patients)</button>
          </div>
        </div>`;
    }

    if (tab === 'registry') {
      return `
        <div class="card" style="margin-bottom:16px;">
          <div class="card-head"><h3>In-House Doctors (${state.doctors.length})</h3><button type="button" class="btn btn-primary btn-sm" id="addDocBtn">+ Add Doctor</button></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Specialty</th><th>Password</th><th>Actions</th></tr></thead>
          <tbody>${state.doctors.map((d) => `<tr><td class="mono"><strong>${esc(d.id)}</strong></td><td>${esc(d.name)}</td><td>${esc(d.department)}</td><td>${esc(d.specialty)}</td><td class="mono subtle">${esc(d.password)}</td>
            <td><div style="display:flex;gap:6px;"><button class="btn btn-outline btn-sm" data-edit-doc="${esc(d.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del-doc="${esc(d.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="card">
          <div class="card-head"><h3>Hospital Patients (${state.patients.length})</h3><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-outline btn-sm" id="exportAllPdfBtn">Export All PDF</button><button type="button" class="btn btn-primary btn-sm" id="addPatBtn">+ Add Patient</button></div></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Age / Blood</th><th>Registered</th><th>Password</th><th>Actions</th></tr></thead>
          <tbody>${state.patients.map((p) => `<tr><td class="mono"><strong>${esc(p.id)}</strong></td><td>${esc(p.name)}</td><td class="mono">${p.age} / ${esc(p.bloodGroup)}</td><td class="mono">${esc(p.registeredAt)}</td><td class="mono subtle">${esc(p.password)}</td>
            <td><div style="display:flex;gap:6px;"><button class="btn btn-outline btn-sm" data-pdf-pat="${esc(p.id)}">PDF</button><button class="btn btn-outline btn-sm" data-edit-pat="${esc(p.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del-pat="${esc(p.id)}">Remove</button></div></td></tr>`).join('')}</tbody></table></div>
        </div>`;
    }

    const q = auditQuery.trim().toLowerCase();
    const logs = state.auditLogs.filter((l) => !q || `${l.event} ${l.actor} ${l.detail} ${l.status}`.toLowerCase().includes(q));
    return `
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card"><div class="card-head"><h3>RBAC Permission Matrix</h3><span class="badge badge-ok">Enforced</span></div>
          <table class="data-table"><thead><tr><th>Resource</th><th>Patient</th><th>Doctor</th><th>Admin</th></tr></thead><tbody>
            <tr><td>Own PHR &amp; Bills</td><td><span class="badge badge-ok">Read</span></td><td>&mdash;</td><td>&mdash;</td></tr>
            <tr><td>Clinical CRUD</td><td><span class="badge badge-err">403</span></td><td><span class="badge badge-ok">CRUD</span></td><td><span class="badge badge-warn">Registry</span></td></tr>
            <tr><td>Cloud Arch / Telemetry</td><td><span class="badge badge-err">403</span></td><td><span class="badge badge-err">403</span></td><td><span class="badge badge-ok">Full</span></td></tr>
            <tr><td>Account Add / Delete</td><td><span class="badge badge-err">403</span></td><td><span class="badge badge-err">403</span></td><td><span class="badge badge-ok">Full</span></td></tr>
          </tbody></table></div>
        <div class="card"><div class="card-head"><h3>Encryption &amp; Rate-Limit Policy</h3><span class="badge badge-warn">3 req/min</span></div>
          <div class="kv-grid" style="grid-template-columns:1fr 1fr;">
            <div class="kv-item"><small>At Rest</small><strong class="mono">AES-256 (Concept)</strong></div>
            <div class="kv-item"><small>In Transit</small><strong class="mono">TLS 1.3</strong></div>
            <div class="kv-item"><small>Rate Limit</small><strong class="mono">3 req / 60 sec</strong></div>
            <div class="kv-item"><small>429 / 403 Events</small><strong class="mono">${state.telemetry.rateLimitHits} / ${state.telemetry.rbacBlocks}</strong></div>
          </div></div>
      </div>
      <div class="card"><div class="card-head"><h3>Security Audit Log</h3><span class="badge mono">${logs.length} events</span></div>
        <div class="toolbar"><input id="auditSearch" type="search" placeholder="Search logs (429, 403, LOGIN, FHIR)..." value="${esc(auditQuery)}"></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Time</th><th>Actor</th><th>Role</th><th>Event</th><th>Status</th><th>Detail</th></tr></thead>
        <tbody>${logs.slice(0, 45).map((l) => `<tr><td class="mono subtle">${fmtTime(l.at)}</td><td class="mono">${esc(l.actor)}</td><td>${esc(l.role)}</td><td class="mono"><strong>${esc(l.event)}</strong></td><td><span class="badge ${l.status >= 400 ? 'badge-err' : 'badge-ok'} mono">${l.status}</span></td><td>${esc(l.detail)}</td></tr>`).join('')}</tbody></table></div>
      </div>`;
  }

  function bindEvents(root, state) {
    root.querySelectorAll('[data-arch]').forEach((el) => el.addEventListener('click', () => {
      selectedNode = el.getAttribute('data-arch');
      render(root);
    }));

    document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
      if (!window.confirm('Restore default 15-patient dataset?')) return;
      resetDemoData();
      toast('Demo data reset to defaults.', 'ok');
      render(root);
    });

    document.getElementById('auditSearch')?.addEventListener('input', (e) => {
      auditQuery = e.target.value; render(root);
      const i = document.getElementById('auditSearch'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
    });

    // Doctor CRUD
    const openDocModal = (existing = null) => {
      openModal(existing ? 'UPDATE DOCTOR' : 'ADD DOCTOR', existing ? `Edit ${existing.id}` : 'Add In-House Doctor', `<form id="df"><div class="form-grid">
        <div><label>ID</label><input name="id" required ${existing ? 'readonly' : ''} value="${esc(existing?.id || 'DOC-107')}"></div>
        <div><label>Password</label><input name="password" required value="${esc(existing?.password || 'Doc@107')}"></div>
        <div><label>Full Name</label><input name="name" required value="${esc(existing?.name || '')}"></div>
        <div><label>Department</label><select name="department">${state.hospital.departments.map((d) => `<option ${existing?.department === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>
        <div class="form-full"><label>Specialty</label><input name="specialty" required value="${esc(existing?.specialty || '')}"></div>
      </div><div class="modal-actions"><button type="button" class="btn btn-outline" onclick="window.MedCloud.ui.closeModal()">Cancel</button><button type="submit" class="btn btn-primary">${existing ? 'Update' : 'Create'}</button></div></form>`);
      document.getElementById('df').onsubmit = (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target).entries());
        closeModal();
        if (!checkRateLimit(existing ? 'UPDATE_DOCTOR' : 'ADD_DOCTOR').allowed) return;
        const st = loadState();
        if (existing) {
          const i = st.doctors.findIndex((x) => x.id === existing.id);
          if (i >= 0) st.doctors[i] = { ...st.doctors[i], ...fd };
        } else {
          st.doctors.push({ ...fd, status: 'Active', phone: '+91 98451 20999', email: `${fd.id.toLowerCase()}@stjudecloud.org` });
        }
        saveState(st);
        addAudit(getSession().id, 'Admin', existing ? 'DOCTOR_UPDATED' : 'DOCTOR_CREATED', 200, `${existing ? 'Updated' : 'Created'} doctor ${fd.id}.`);
        toast(`Doctor ${fd.id} saved.`, 'ok'); render(root);
      };
    };

    // Patient CRUD
    const openPatModal = (existing = null) => {
      openModal(existing ? 'UPDATE PATIENT' : 'ADD PATIENT', existing ? `Edit ${existing.id}` : 'Register New Patient', `<form id="pf"><div class="form-grid">
        <div><label>ID</label><input name="id" required ${existing ? 'readonly' : ''} value="${esc(existing?.id || 'PAT-1016')}"></div>
        <div><label>Password</label><input name="password" required value="${esc(existing?.password || 'Pat@1016')}"></div>
        <div><label>Full Name</label><input name="name" required value="${esc(existing?.name || '')}"></div>
        <div><label>Age</label><input name="age" type="number" min="0" max="120" required value="${esc(existing?.age ?? 30)}"></div>
        <div><label>Blood Group</label><input name="bloodGroup" required value="${esc(existing?.bloodGroup || 'O+')}"></div>
        <div><label>Status</label><select name="status"><option ${existing?.status === 'Active' ? 'selected' : ''}>Active</option><option ${existing?.status === 'Under Treatment' ? 'selected' : ''}>Under Treatment</option><option ${existing?.status === 'Critical' ? 'selected' : ''}>Critical</option><option ${existing?.status === 'Resolved' ? 'selected' : ''}>Resolved</option></select></div>
      </div><div class="modal-actions"><button type="button" class="btn btn-outline" onclick="window.MedCloud.ui.closeModal()">Cancel</button><button type="submit" class="btn btn-primary">${existing ? 'Update' : 'Create'}</button></div></form>`);
      document.getElementById('pf').onsubmit = (e) => {
        e.preventDefault();
        const fd = Object.fromEntries(new FormData(e.target).entries());
        closeModal();
        if (!checkRateLimit(existing ? 'UPDATE_PATIENT' : 'ADD_PATIENT').allowed) return;
        const st = loadState();
        if (existing) {
          const i = st.patients.findIndex((x) => x.id === existing.id);
          if (i >= 0) st.patients[i] = { ...st.patients[i], ...fd, age: Number(fd.age) };
        } else {
          st.patients.unshift({
            ...fd, id: fd.id.trim().toUpperCase(), age: Number(fd.age), dob: '1995-01-01', gender: 'Unspecified',
            allergies: 'None known', address: 'Bengaluru', phone: '+91 98450 00000', email: `${fd.id.toLowerCase()}@example.org`,
            emergency: 'Hospital Desk', registeredAt: new Date().toISOString().slice(0, 10), vitals: 'BP 120/80 · HR 74 · SpO2 98%',
            diseases: [], medications: [], doctorIds: ['DOC-104'], externalDoctors: [], treatments: [], scans: [], operations: [], bills: []
          });
        }
        saveState(st);
        addAudit(getSession().id, 'Admin', existing ? 'PATIENT_UPDATED' : 'PATIENT_CREATED', 200, `${existing ? 'Updated' : 'Created'} patient ${fd.id}.`);
        toast(`Patient ${fd.id} saved.`, 'ok'); render(root);
      };
    };

    document.getElementById('addDocBtn')?.addEventListener('click', () => openDocModal());
    document.getElementById('addPatBtn')?.addEventListener('click', () => openPatModal());
    document.getElementById('exportAllPdfBtn')?.addEventListener('click', () => exportAllPatientsPDF());
    root.querySelectorAll('[data-pdf-pat]').forEach((b) => b.addEventListener('click', () => {
      const pt = state.patients.find((x) => x.id === b.dataset.pdfPat);
      if (pt) exportPatientPDF(pt);
    }));
    root.querySelectorAll('[data-edit-doc]').forEach((b) => b.addEventListener('click', () => openDocModal(state.doctors.find((x) => x.id === b.dataset.editDoc))));
    root.querySelectorAll('[data-edit-pat]').forEach((b) => b.addEventListener('click', () => openPatModal(state.patients.find((x) => x.id === b.dataset.editPat))));
    root.querySelectorAll('[data-del-doc]').forEach((b) => b.addEventListener('click', () => {
      if (!window.confirm(`Remove doctor ${b.dataset.delDoc}?`)) return;
      if (!checkRateLimit('DELETE_DOCTOR').allowed) return;
      const st = loadState(); st.doctors = st.doctors.filter((x) => x.id !== b.dataset.delDoc); saveState(st);
      addAudit(getSession().id, 'Admin', 'DOCTOR_REMOVED', 200, `Removed doctor ${b.dataset.delDoc}.`);
      toast(`Doctor removed.`, 'ok'); render(root);
    }));
    root.querySelectorAll('[data-del-pat]').forEach((b) => b.addEventListener('click', () => {
      if (!window.confirm(`Remove patient ${b.dataset.delPat}?`)) return;
      if (!checkRateLimit('DELETE_PATIENT').allowed) return;
      const st = loadState(); st.patients = st.patients.filter((x) => x.id !== b.dataset.delPat); saveState(st);
      addAudit(getSession().id, 'Admin', 'PATIENT_REMOVED', 200, `Removed patient ${b.dataset.delPat}.`);
      toast(`Patient removed.`, 'ok'); render(root);
    }));
  }

  window.MedCloud.portalAdmin = { render };
})();
