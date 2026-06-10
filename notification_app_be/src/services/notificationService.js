import fetch from 'node-fetch';
import { Log } from '../../../logging_middleware/index.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const EVAL_API = process.env.EVAL_API_URL || '';

async function fetchAllFromEval() {
  // If evaluation API is not configured, use local mock data for development/run
  if (!EVAL_API || EVAL_API.includes('example.com')) {
    try {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const file = path.resolve(__dirname, '..', '..', 'mock', 'notifications.json');
      const content = await fs.readFile(file, 'utf8');
      const data = JSON.parse(content);
      return data.notifications || data || [];
    } catch (err) {
      await Log('backend', 'error', 'notification_be', `reading mock data failed: ${err.message}`);
      throw err;
    }
  }

  try {
    const res = await fetch(EVAL_API, { timeout: 5000 });
    if (!res.ok) {
      await Log('backend', 'warn', 'notification_be', `eval API returned ${res.status}`);
      throw new Error('evaluation api error');
    }
    const data = await res.json();
    return data.notifications || data || [];
  } catch (err) {
    await Log('backend', 'error', 'notification_be', `fetchAllFromEval failed: ${err.message}`);
    throw err;
  }
}

export async function fetchNotifications({ page = 1, limit = 20, type } = {}) {
  const all = await fetchAllFromEval();
  let filtered = all;
  if (type) filtered = filtered.filter((n) => n.type === type);
  const start = (page - 1) * limit;
  const pageItems = filtered.slice(start, start + limit);
  return { total: filtered.length, page, limit, items: pageItems };
}

export async function fetchNotificationById(id) {
  const all = await fetchAllFromEval();
  return all.find((n) => String(n.id) === String(id));
}

// weights: Placement=3, Result=2, Event=1
function scoreNotification(n) {
  const weights = { placement: 3, result: 2, event: 1 };
  const weight = weights[(n.type || '').toLowerCase()] || 0;
  const ageHours = (Date.now() - new Date(n.createdAt).getTime()) / 36e5;
  // simple recency decay: more recent -> higher score
  const recencyFactor = 1 / (1 + ageHours);
  return weight * 10 + recencyFactor; // base weighting
}

export async function getTopPriority({ top = 10, type } = {}) {
  const all = await fetchAllFromEval();
  let filtered = all.filter((n) => !n.isRead);
  if (type) filtered = filtered.filter((n) => n.type === type);

  // Use a simple partial sort: keep top N with array sort for clarity (sufficient for moderate sizes)
  filtered.sort((a, b) => scoreNotification(b) - scoreNotification(a));
  const items = filtered.slice(0, top).map((n) => ({ ...n, priorityScore: scoreNotification(n) }));
  return { total: filtered.length, top, items };
}
