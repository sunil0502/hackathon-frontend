const BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5001';

async function req(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

export const fetchHackathons  = (platform, domain) => {
  const params = new URLSearchParams();
  if (platform && platform !== 'all') params.set('platform', platform);
  if (domain   && domain   !== 'all') params.set('domain',   domain);
  const qs = params.toString();
  return req(`/api/hackathons${qs ? '?' + qs : ''}`);
};

export const fetchStats       = ()         => req('/api/stats');
export const fetchTrending    = ()         => req('/api/trending');
export const fetchOrganizers  = ()         => req('/api/organizers');
export const triggerScrape    = ()         =>
  fetch(`${BASE}/api/scrape`, { method: 'POST' }).then(r => r.json());