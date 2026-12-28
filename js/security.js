/* =====================================================================
   St. Jude Cloud Medical Center — Auth, RBAC Guard & 3 RPM Rate Limiter
   ===================================================================== */
(function () {
  window.MedCloud = window.MedCloud || {};
  const store = window.MedCloud.store;

  const LIMIT = 3;
  const WINDOW_MS = 60 * 1000;

  function readBuckets() {
    try { return JSON.parse(localStorage.getItem(store.RATE_KEY) || '{}'); }
    catch { return {}; }
  }

  function writeBuckets(b) {
    try { localStorage.setItem(store.RATE_KEY, JSON.stringify(b)); } catch {}
  }

  function bucketKey(override) {
    if (override) return override;
    const s = store.getSession();
    return s ? `${s.role}:${s.id}` : 'anonymous';
  }

  function prune(list, now) {
    return (Array.isArray(list) ? list : []).filter((ts) => now - ts < WINDOW_MS);
  }

  function getQuota(override) {
    const now = Date.now();
    const key = bucketKey(override);
    const active = prune(readBuckets()[key], now);
    const remaining = Math.max(0, LIMIT - active.length);
    const resetMs = active.length >= LIMIT ? Math.max(0, WINDOW_MS - (now - active[0])) : 0;
    return { key, limit: LIMIT, used: active.length, remaining, resetMs, blocked: active.length >= LIMIT };
  }

  function checkRateLimit(actionLabel, override) {
    const now = Date.now();
    const key = bucketKey(override);
    const buckets = readBuckets();
    const active = prune(buckets[key], now);

    if (active.length >= LIMIT) {
      const secs = Math.max(1, Math.ceil((WINDOW_MS - (now - active[0])) / 1000));
      const sess = store.getSession();
      store.addAudit(sess?.id || 'ANON', sess?.role || 'Public', 'RATE_LIMIT_429', 429, `Blocked "${actionLabel}" (3 req/min exceeded). Retry in ${secs}s.`);
      window.MedCloud.ui.showRateLimitBanner(secs);
      window.MedCloud.ui.updateQuotaUI();
      window.MedCloud.ui.toast(`HTTP 429: Rate limit exceeded. Wait ${secs}s.`, 'err');
      return { allowed: false, retryAfterSec: secs };
    }

    active.push(now);
    buckets[key] = active;
    writeBuckets(buckets);
    window.MedCloud.ui.updateQuotaUI();
    return { allowed: true, remaining: LIMIT - active.length };
  }

  function authenticate(role, rawId, password) {
    const id = String(rawId || '').trim().toUpperCase();
    const pwd = String(password || '');
    if (!id || !pwd) return { ok: false, error: 'Please enter both your unique ID and password.' };

    const rl = checkRateLimit(`LOGIN_${role}`, `login:${role}:${id}`);
    if (!rl.allowed) return { ok: false, error: `HTTP 429 Too Many Requests. Retry in ${rl.retryAfterSec}s.` };

    const state = store.loadState();
    let user = null;
    if (role === 'Patient') user = state.patients.find((p) => p.id.toUpperCase() === id && p.password === pwd);
    else if (role === 'Doctor') user = state.doctors.find((d) => d.id.toUpperCase() === id && d.password === pwd);
    else if (role === 'Admin' && state.admin.id.toUpperCase() === id && state.admin.password === pwd) user = state.admin;

    if (!user) {
      store.addAudit(id, role, 'LOGIN_FAILED', 401, `Invalid ${role} credentials for "${id}".`);
      return { ok: false, error: `Invalid ${role} ID or password. Use "Demo Credentials" for sample logins.` };
    }

    const session = { id: user.id, name: user.name, role, loginAt: new Date().toISOString() };
    store.setSession(session);
    store.addAudit(user.id, role, 'LOGIN_SUCCESS', 200, `${role} "${user.name}" signed in.`);
    return { ok: true, session };
  }

  function logout() {
    const sess = store.getSession();
    if (sess) store.addAudit(sess.id, sess.role, 'LOGOUT', 200, `${sess.role} session ended.`);
    store.setSession(null);
    window.MedCloud.ui.hideRateLimitBanner();
  }

  function authorize(requiredRole, routeName) {
    const sess = store.getSession();
    if (!sess) {
      store.addAudit('ANON', 'Public', 'UNAUTH_ROUTE', 403, `Blocked unauthenticated access to ${routeName}.`);
      return false;
    }
    if (sess.role !== requiredRole) {
      store.addAudit(sess.id, sess.role, 'RBAC_DENIED_403', 403, `${sess.role} (${sess.id}) blocked from ${requiredRole} route "${routeName}".`);
      return false;
    }
    return true;
  }

  window.MedCloud.security = { LIMIT, WINDOW_MS, getQuota, checkRateLimit, authenticate, logout, authorize };
})();
