/* =====================================================================
   St. Jude Cloud Medical Center — Router & Hard RBAC Route Guards
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};
  const { esc, initials, closeModal, updateQuotaUI, renderAccessDenied, toast } = window.MedCloud.ui;
  const { getSession } = window.MedCloud.store;
  const { authorize, logout } = window.MedCloud.security;

  function goHomeForSession() {
    const s = getSession();
    window.location.hash = !s ? '#/' : s.role === 'Patient' ? '#/patient' : s.role === 'Doctor' ? '#/doctor' : '#/admin';
    route();
  }

  function renderNavbar() {
    const s = getSession();
    const strip = document.getElementById('emergencyStrip');
    const links = document.getElementById('navLinks');
    const right = document.getElementById('navRight');
    if (strip) strip.classList.toggle('hidden', Boolean(s));

    if (!s) {
      links.innerHTML = `<a class="nav-link active" href="#/">Home</a><a class="nav-link" href="#departments">Departments</a><a class="nav-link" href="#loginHub">Portal Login</a>`;
      right.innerHTML = `<span id="quotaPill" class="quota-pill">Quota: 3/3 req/min</span>`;
      updateQuotaUI();
      return;
    }

    if (s.role === 'Patient') links.innerHTML = `<a class="nav-link active" href="#/patient">My Health Record (PHR)</a>`;
    else if (s.role === 'Doctor') links.innerHTML = `<a class="nav-link active" href="#/doctor">Clinical Workbench</a>`;
    else links.innerHTML = `<a class="nav-link active" href="#/admin">Cloud Control Plane</a>`;

    right.innerHTML = `
      <span id="quotaPill" class="quota-pill">Quota: 3/3 req/min</span>
      <div class="session-chip">
        <span class="session-avatar">${esc(initials(s.name))}</span>
        <div class="session-meta"><strong>${esc(s.name)}</strong><small>${esc(s.role)} &middot; <span class="mono">${esc(s.id)}</span></small></div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="logoutBtn">Logout</button>`;

    document.getElementById('logoutBtn')?.addEventListener('click', () => {
      logout();
      toast('Signed out cleanly.', 'ok');
      window.location.hash = '#/';
      route();
    });
    updateQuotaUI();
  }

  function route() {
    const hash = window.location.hash || '#/';
    const root = document.getElementById('appRoot');
    const s = getSession();
    renderNavbar();

    if (hash === '#/' || hash === '' || hash === '#departments' || hash === '#loginHub') {
      window.MedCloud.portalPublic.render(root);
      if (hash === '#departments' || hash === '#loginHub') {
        window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 30);
      }
      return;
    }
    if (hash.startsWith('#/patient')) {
      if (!authorize('Patient', hash)) return renderAccessDenied(root, 'Only authenticated Patients can access their own PHR Portal. Cross-role access is blocked.');
      return window.MedCloud.portalPatient.render(root);
    }
    if (hash.startsWith('#/doctor')) {
      if (!authorize('Doctor', hash)) return renderAccessDenied(root, 'Only authenticated Doctors of St. Jude Cloud Medical Center can access the Clinical Workbench.');
      return window.MedCloud.portalDoctor.render(root);
    }
    if (hash.startsWith('#/admin')) {
      if (!authorize('Admin', hash)) return renderAccessDenied(root, 'Only the authenticated Hospital Admin can access the Cloud Architecture, Telemetry, and Security Center.');
      return window.MedCloud.portalAdmin.render(root);
    }
    if (s) goHomeForSession();
    else window.MedCloud.portalPublic.render(root);
  }

  document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);
  document.getElementById('modalBackdrop')?.addEventListener('click', (e) => { if (e.target === e.currentTarget) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  document.getElementById('brandLink')?.addEventListener('click', (e) => { e.preventDefault(); goHomeForSession(); });

  window.addEventListener('hashchange', route);
  window.setInterval(updateQuotaUI, 1000);

  window.MedCloud.app = { route, goHomeForSession };
  route();
})();
