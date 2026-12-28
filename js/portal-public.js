/* =====================================================================
   St. Jude Cloud Medical Center — Public Single-Hospital Homepage
   Strictly NO cloud architecture diagrams or telemetry exposed here.
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};
  const { esc, toast } = window.MedCloud.ui;
  const { loadState } = window.MedCloud.store;

  let selectedRole = 'Patient';
  let credsOpen = false;

  function render(root) {
    const state = loadState();
    const h = state.hospital;

    root.innerHTML = `
      <section class="hero">
        <div class="hero-inner">
          <div>
            <p class="eyebrow">${esc(h.city.toUpperCase())} &middot; TERTIARY CARE &amp; DIGITAL HEALTH</p>
            <h1>Modern Care. Every Prior Record Safely Unified.</h1>
            <p class="lead">${esc(h.name)} delivers specialist inpatient, surgical, and outpatient care backed by a secure, single-hospital cloud EHR that brings your imported history from outside hospitals into one unified chart.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-primary" id="heroLoginBtn">Portal Login &rarr;</button>
              <a href="#departments" class="btn btn-outline">Medical Departments</a>
            </div>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><strong>${h.beds}</strong><span>Inpatient &amp; ICU Beds</span></div>
            <div class="hero-stat"><strong>${state.doctors.length}</strong><span>Core Departments</span></div>
            <div class="hero-stat"><strong>24&times;7</strong><span>Emergency &amp; Lab Care</span></div>
            <div class="hero-stat"><strong>HL7/FHIR</strong><span>External Record Import</span></div>
          </div>
        </div>
      </section>

      <section class="container" id="departments">
        <div class="section-head">
          <p class="eyebrow">SPECIALIST DEPARTMENTS</p>
          <h2>Six Dedicated Centers of Excellence</h2>
          <p>Board-certified in-house physicians coordinating seamlessly through one secure patient record.</p>
        </div>
        <div class="grid-3">
          ${state.doctors.map((d) => `
            <div class="card service-card">
              <span class="badge badge-teal">${esc(d.department)}</span>
              <h3>${esc(d.name)}</h3>
              <p>${esc(d.specialty)}</p>
              <p class="mono subtle" style="margin-top:8px;">${esc(d.phone)}</p>
            </div>`).join('')}
        </div>
      </section>

      <section class="container" style="padding-top:0;">
        <div class="import-highlight">
          <div>
            <span class="badge badge-imported" style="margin-bottom:6px;">CONTINUITY OF CARE</span>
            <h3>Seamless External Hospital Record Import</h3>
            <p class="muted" style="max-width:680px;">Visited another hospital before registering at ${esc(h.name)}? Our secure inbound HL7/FHIR adapter imports your prior diagnoses, scans, prescriptions, and surgical summaries — clearly labeled <strong>Imported</strong> alongside your current <strong>In-House</strong> care.</p>
          </div>
          <button type="button" class="btn btn-primary" id="importLoginJumpBtn">Access Your Record &rarr;</button>
        </div>
      </section>

      <section class="container" id="loginHub" style="padding-top:12px;">
        <div class="section-head">
          <p class="eyebrow">PORTAL LOGIN</p>
          <h2>Sign In to Your Authorized Workspace</h2>
          <p>Choose your role and authenticate with your unique ID and password.</p>
        </div>

        <div class="role-cards" role="group" aria-label="Choose login role">
          <button type="button" class="role-card ${selectedRole === 'Patient' ? 'active' : ''}" data-pick-role="Patient">
            <span class="badge badge-ok">Read-Only PHR</span>
            <h3>Login as Patient</h3>
            <p>View your profile, in-house care, imported external history, scans, and bills.</p>
          </button>
          <button type="button" class="role-card ${selectedRole === 'Doctor' ? 'active' : ''}" data-pick-role="Doctor">
            <span class="badge badge-teal">Clinical CRUD</span>
            <h3>Login as Doctor</h3>
            <p>Manage patient diagnoses, causes, medications, scans, operations, and billing.</p>
          </button>
          <button type="button" class="role-card ${selectedRole === 'Admin' ? 'active' : ''}" data-pick-role="Admin">
            <span class="badge badge-warn">Control Plane</span>
            <h3>Login as Admin</h3>
            <p>Hospital cloud architecture, telemetry, external import logs, security, and registry CRUD.</p>
          </button>
        </div>

        <div class="card login-box">
          <div class="card-head">
            <div>
              <p class="eyebrow">${esc(selectedRole.toUpperCase())} AUTHENTICATION</p>
              <h3>Sign in as ${esc(selectedRole)}</h3>
            </div>
            <span class="badge mono">${selectedRole === 'Patient' ? 'PAT-1001..1015' : selectedRole === 'Doctor' ? 'DOC-101..106' : 'ADM-001'}</span>
          </div>
          <form id="loginForm">
            <div class="form-grid">
              <div>
                <label for="loginId">Unique ${esc(selectedRole)} ID</label>
                <input id="loginId" type="text" required placeholder="${selectedRole === 'Patient' ? 'PAT-1001' : selectedRole === 'Doctor' ? 'DOC-101' : 'ADM-001'}" autocomplete="username">
              </div>
              <div>
                <label for="loginPwd">Password</label>
                <input id="loginPwd" type="password" required placeholder="Enter password" autocomplete="current-password">
              </div>
            </div>
            <div id="loginError" class="form-error hidden" role="alert"></div>
            <button type="submit" class="btn btn-primary full-btn" style="margin-top:14px;">Sign In to ${esc(selectedRole)} Portal &rarr;</button>
          </form>

          <div class="demo-creds-toggle">
            <button type="button" class="btn btn-outline btn-sm" id="toggleDemoCredsBtn">${credsOpen ? 'Hide' : 'Show'} Demo Credentials (One-Click Auto-Fill)</button>
            <div class="${credsOpen ? '' : 'hidden'}">
              <div class="demo-creds-grid">
                <div class="demo-cred-card">
                  <strong>Patient (Sample)</strong>
                  <code>ID: PAT-1001</code>
                  <code>Pass: Pat@1001</code>
                  <button type="button" class="btn btn-outline btn-sm full-btn" style="margin-top:6px;" data-autofill="Patient|PAT-1001|Pat@1001">Fill Patient</button>
                </div>
                <div class="demo-cred-card">
                  <strong>Doctor (Sample)</strong>
                  <code>ID: DOC-101</code>
                  <code>Pass: Doc@101</code>
                  <button type="button" class="btn btn-outline btn-sm full-btn" style="margin-top:6px;" data-autofill="Doctor|DOC-101|Doc@101">Fill Doctor</button>
                </div>
                <div class="demo-cred-card">
                  <strong>Admin</strong>
                  <code>ID: ADM-001</code>
                  <code>Pass: Admin@001</code>
                  <button type="button" class="btn btn-outline btn-sm full-btn" style="margin-top:6px;" data-autofill="Admin|ADM-001|Admin@001">Fill Admin</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;

    const scrollLogin = () => document.getElementById('loginHub')?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('heroLoginBtn')?.addEventListener('click', scrollLogin);
    document.getElementById('importLoginJumpBtn')?.addEventListener('click', scrollLogin);

    root.querySelectorAll('[data-pick-role]').forEach((b) => b.addEventListener('click', () => {
      selectedRole = b.dataset.pickRole;
      render(root);
      document.getElementById('loginId')?.focus();
    }));

    document.getElementById('toggleDemoCredsBtn')?.addEventListener('click', () => {
      credsOpen = !credsOpen;
      render(root);
    });

    root.querySelectorAll('[data-autofill]').forEach((b) => b.addEventListener('click', () => {
      const [role, id, pwd] = b.dataset.autofill.split('|');
      selectedRole = role;
      credsOpen = true;
      render(root);
      document.getElementById('loginId').value = id;
      document.getElementById('loginPwd').value = pwd;
      toast(`Auto-filled ${role} credentials (${id}).`, 'ok');
    }));

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = window.MedCloud.security.authenticate(selectedRole, document.getElementById('loginId').value, document.getElementById('loginPwd').value);
      const err = document.getElementById('loginError');
      if (!res.ok) { err.textContent = res.error; err.classList.remove('hidden'); return; }
      toast(`Welcome, ${res.session.name} (${res.session.role}).`, 'ok');
      window.MedCloud.app.goHomeForSession();
    });
  }

  window.MedCloud.portalPublic = { render };
})();
