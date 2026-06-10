const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

export async function fetchNotifications({ page=1, limit=20, type } = {}){
  const qs = new URLSearchParams({ page, limit });
  if (type) qs.set('type', type);
  const res = await fetch(`${BASE}/notifications?${qs.toString()}`);
  if (!res.ok) throw new Error('failed');
  return res.json();
}

export async function fetchPriority({ top=10, type } = {}){
  const qs = new URLSearchParams({ top });
  if (type) qs.set('type', type);
  const res = await fetch(`${BASE}/notifications/priority?${qs.toString()}`);
  if (!res.ok) throw new Error('failed');
  return res.json();
}
