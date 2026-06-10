// Reusable Log function for Node and Browser
const VALID_STACKS = ["frontend", "backend", "worker"];
const VALID_LEVELS = ["debug", "info", "warn", "error"];
const VALID_PACKAGES = ["notification_be", "notification_fe", "logging_middleware"];

function validateArgs(stack, level, packageName) {
  if (!VALID_STACKS.includes(stack)) throw new Error(`invalid stack: ${stack}`);
  if (!VALID_LEVELS.includes(level)) throw new Error(`invalid level: ${level}`);
  if (!VALID_PACKAGES.includes(packageName)) throw new Error(`invalid package: ${packageName}`);
}

async function Log(stack, level, packageName, message, opts = {}) {
  try {
    validateArgs(stack, level, packageName);
  } catch (err) {
    return { ok: false, error: err.message };
  }

  const endpoint = opts.endpoint || process.env.EVAL_LOG_ENDPOINT;
  const token = opts.token || process.env.EVAL_LOG_TOKEN;

  if (!endpoint) return { ok: false, error: 'missing endpoint' };

  const payload = {
    timestamp: new Date().toISOString(),
    stack,
    level,
    packageName,
    message,
  };

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  // Use global fetch (Node 18+ or browser)
  if (typeof fetch !== 'function') {
    // attempt dynamic import of node-fetch for older Node
    try {
      const { default: nodeFetch } = await import('node-fetch');
      global.fetch = nodeFetch;
    } catch (e) {
      return { ok: false, error: 'fetch not available in this environment' };
    }
  }

  // Attempt with a single retry on network failure
  try {
    const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(payload), timeout: 5000 });
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch (_) { data = text; }
    if (!res.ok) return { ok: false, status: res.status, data };
    return { ok: true, status: res.status, data };
  } catch (err) {
    // graceful API failure handling: return structured error
    return { ok: false, error: err.message };
  }
}

export { Log, VALID_STACKS, VALID_LEVELS, VALID_PACKAGES };
