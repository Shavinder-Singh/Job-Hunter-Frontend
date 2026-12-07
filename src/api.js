const BASE = import.meta.env.VITE_API_URL || '/api';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Fetch wrapper: JSON, auth header, timeout, and automatic retry for GET requests
// (so a slow-starting server or a brief network blip never leaves a page empty).
export async function api(path, { method = 'GET', body } = {}) {
  const attempts = method === 'GET' ? 4 : 1;
  let last;
  for (let i = 0; i < attempts; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(BASE + path, {
        method, signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => null);
      if (res.ok) {
        if (data !== null) return data;
        throw new Error('bad response'); // 200 but not JSON (e.g. proxy/HTML page): retry, never treat as data
      }
      last = Object.assign(
        new Error(data?.message || 'The server is not responding. Please try again.'),
        { status: res.status },
      );
      if (res.status < 500) {
        last.final = true;
        throw last;
      }
    } catch (e) {
      clearTimeout(timer);
      if (e.final) throw e;
      if (!e.status) {
        last = e.name === 'AbortError' ? new Error('The request took too long. Please try again.') : new Error('Cannot reach the server. Check your connection and try again.');
      }
    }
    if (i < attempts - 1) await wait(600 * (i + 1));
  }
  throw last || new Error('Something went wrong');
}

export const rupees = (min, max) => {
  if (!min && !max) return 'Not disclosed';
  const f = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
  return min && max && min !== max ? `${f(min)} – ${f(max)} LPA` : `${f(max || min)} LPA`;
};

export const timeAgo = (d) => {
  const days = Math.floor((Date.now() - new Date(d)) / 864e5);
  if (days < 1) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const isNew = (d) => Date.now() - new Date(d) < 3 * 864e5;

export const TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];
export const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Sales', 'Finance', 'Support', 'Education', 'Healthcare', 'Other'];
export const CITIES = ['Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Pune', 'Chandigarh', 'Jalandhar', 'Ludhiana'];
export const ICONS = { Technology: '💻', Design: '🎨', Marketing: '📣', Sales: '🤝', Finance: '🧾', Support: '🎧', Education: '📚', Healthcare: '🩺', Other: '🏭' };
