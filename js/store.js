/* =====================================================================
   St. Jude Cloud Medical Center — localStorage State Layer
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};

  const DATA_KEY = 'stjude_cloud_ehr_v1';
  const SESSION_KEY = 'stjude_session_v1';
  const RATE_KEY = 'stjude_ratelimit_v1';

  function loadState() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.doctors) && parsed.admin && parsed.hospital) {
          return parsed;
        }
      }
    } catch { /* fallback */ }
    const seed = window.MedCloud.buildSeedData();
    saveState(seed);
    return seed;
  }

  function saveState(state) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function resetDemoData() {
    const seed = window.MedCloud.buildSeedData();
    seed.auditLogs.unshift({
      id: 'AUD-' + Date.now(),
      at: new Date().toISOString(),
      actor: getSession()?.id || 'ADM-001',
      role: getSession()?.role || 'Admin',
      event: 'DEMO_DATA_RESET',
      status: 200,
      detail: 'Restored default 15-patient, 6-doctor, single-hospital dataset.'
    });
    saveState(seed);
    localStorage.removeItem(RATE_KEY);
    return seed;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(session) {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function addAudit(actor, role, event, status, detail) {
    const state = loadState();
    state.auditLogs.unshift({
      id: 'AUD-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      at: new Date().toISOString(),
      actor: actor || 'ANON',
      role: role || 'Public',
      event,
      status,
      detail
    });
    state.auditLogs = state.auditLogs.slice(0, 120);
    state.telemetry.totalRequests += 1;
    if (status === 429) state.telemetry.rateLimitHits += 1;
    if (status === 403) state.telemetry.rbacBlocks += 1;
    const lat = 22 + Math.floor(Math.random() * 20);
    state.telemetry.avgLatencyMs = Math.round(state.telemetry.avgLatencyMs * 0.7 + lat * 0.3);
    state.telemetry.latencyHistory.push(lat);
    if (state.telemetry.latencyHistory.length > 14) state.telemetry.latencyHistory.shift();
    saveState(state);
    return state;
  }

  function getStorageBytes() {
    try {
      return new Blob([localStorage.getItem(DATA_KEY) || '']).size;
    } catch {
      return 0;
    }
  }

  window.MedCloud.store = {
    DATA_KEY, SESSION_KEY, RATE_KEY,
    loadState, saveState, resetDemoData,
    getSession, setSession, addAudit, getStorageBytes
  };
})();
