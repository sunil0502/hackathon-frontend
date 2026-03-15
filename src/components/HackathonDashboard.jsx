import React, { useState, useMemo } from 'react';
import { useHackathons } from '../hooks/useHackathons';
import PlatformCard from './PlatformCard';
import OrganisationsView from './OrganisationsView';
import PlatformAnalytics from './PlatformAnalytics';

const PLATFORMS = [
  { id: 'all',         label: 'All Platforms', color: '#6366f1' },
  { id: 'Unstop',      label: 'Unstop',        color: '#f5576c' },
  { id: 'HackerEarth', label: 'HackerEarth',   color: '#667eea' },
  { id: 'Devpost',     label: 'Devpost',        color: '#f97316' },
  { id: 'Devfolio',    label: 'Devfolio',       color: '#8b5cf6' },
];

const BADGE_COLORS = {
  Unstop:      'bg-rose-100 text-rose-700',
  HackerEarth: 'bg-indigo-100 text-indigo-700',
  Devpost:     'bg-orange-100 text-orange-700',
  Devfolio:    'bg-purple-100 text-purple-700',
};

const TABS = [
  { id: 'overview',      label: 'Overview' },
  { id: 'analytics',     label: 'Analytics' },
  { id: 'organisations', label: 'Organisations' },
];

export default function HackathonDashboard() {
  const { hackathons, stats, loading, error, refetch } = useHackathons();
  const [activeTab,      setActiveTab]      = useState('overview');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [searchQuery,    setSearchQuery]    = useState('');
  const [domainFilter,   setDomainFilter]   = useState('all');
  const [isScraping,     setIsScraping]     = useState(false);
  const [lastUpdated,    setLastUpdated]    = useState(null);

  const domains = useMemo(
    () => ['all', ...new Set(hackathons.map(h => h.domain).filter(Boolean))],
    [hackathons]
  );

  const filtered = useMemo(() =>
    hackathons.filter(h => {
      const matchP = platformFilter === 'all' || h.platform === platformFilter;
      const matchD = domainFilter   === 'all' || h.domain   === domainFilter;
      const matchS = !searchQuery   ||
        h.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.organizer?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchP && matchD && matchS;
    }),
    [hackathons, platformFilter, domainFilter, searchQuery]
  );

  // Hackathons grouped by platform for per-platform sections
  const byPlatform = useMemo(() => {
    const map = {};
    PLATFORMS.filter(p => p.id !== 'all').forEach(p => { map[p.id] = []; });
    hackathons.forEach(h => {
      if (map[h.platform]) map[h.platform].push(h);
      else map[h.platform] = [h];
    });
    return map;
  }, [hackathons]);

  const handleScrape = async () => {
    setIsScraping(true);
    try {
      await fetch(`${process.env.REACT_APP_API_URL}/api/scrape`, { method: 'POST' });
      setTimeout(async () => {
        await refetch();
        setLastUpdated(new Date().toLocaleTimeString());
        setIsScraping(false);
      }, 4000);
    } catch (e) {
      console.error(e);
      setIsScraping(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin h-8 w-8 border-2 border-indigo-500 rounded-full border-t-transparent" />
    </div>
  );

  if (error) return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
      Failed to load. Ensure the API is running at <code>{process.env.REACT_APP_API_URL}</code>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Hackathon Market Research</h1>
          <p className="text-sm text-gray-500 mt-1">
            Competitor intelligence for Very Elevate
            {lastUpdated && <span className="ml-2 text-green-600">• Updated {lastUpdated}</span>}
          </p>
        </div>
        <button
          onClick={handleScrape} disabled={isScraping}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white
                     rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-60 transition"
        >
          <span className={isScraping ? 'animate-spin inline-block' : ''}>⟳</span>
          {isScraping ? 'Scraping...' : 'Refresh Data'}
        </button>
      </div>

      {/* ── Global summary metrics ────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Hackathons',  value: stats?.total_hackathons ?? 0,                                                              color: 'text-indigo-600' },
          { label: 'Platforms Tracked', value: Object.keys(stats?.by_platform ?? {}).length,                                              color: 'text-rose-600'   },
          { label: 'Top Domain',        value: Object.entries(stats?.by_domain ?? {}).sort((a,b) => b[1]-a[1])[0]?.[0] ?? '—',          color: 'text-sky-600'    },
          { label: 'Unique Organisers', value: new Set(hackathons.map(h => h.organizer).filter(Boolean)).size,                           color: 'text-green-600'  },
        ].map(m => (
          <div key={m.label} className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{m.label}</p>
            <p className={`text-2xl font-semibold ${m.color}`}>{m.value}</p>
          </div>
        ))}
      </div>

      {/* ── Tabs ─────────────────────────────────────────────── */}
      <div className="flex gap-2 border-b border-gray-200 mb-6">
        {TABS.map(t => (
          <button
            key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition -mb-px ${
              activeTab === t.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >{t.label}</button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════
          TAB: OVERVIEW
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'overview' && (
        <>
          {/* Platform cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {PLATFORMS.filter(p => p.id !== 'all').map(platform => {
              const count = stats?.by_platform?.[platform.id]?.count ?? 0;
              const pct   = stats?.by_platform?.[platform.id]?.percentage ?? 0;
              return (
                <PlatformCard
                  key={platform.id} platform={platform} count={count} percentage={pct}
                  active={platformFilter === platform.id}
                  onClick={() => setPlatformFilter(
                    platformFilter === platform.id ? 'all' : platform.id
                  )}
                />
              );
            })}
          </div>

          {/* Per-platform hackathon sections */}
          {PLATFORMS.filter(p => p.id !== 'all').map(platform => {
            const items = byPlatform[platform.id] || [];
            if (items.length === 0) return null;
            return (
              <div key={platform.id} className="mb-8">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-3 h-3 rounded-full" style={{ background: platform.color }} />
                  <h2 className="text-base font-semibold text-gray-800">{platform.label}</h2>
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                    {items.length} hackathons
                  </span>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        {['Title', 'Organizer', 'Domain', 'Eligibility', 'Date', 'Link'].map(h => (
                          <th key={h} className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((h, i) => (
                        <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{h.title}</td>
                          <td className="px-4 py-3 text-gray-600 text-xs">{h.organizer}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{h.domain}</span>
                          </td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{h.eligibility}</td>
                          <td className="px-4 py-3 text-gray-400 text-xs">
                            {h.posted_at ? new Date(h.posted_at).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '—'}
                          </td>
                          <td className="px-4 py-3">
                            {h.link && (
                              <a href={h.link} target="_blank" rel="noopener noreferrer"
                                 className="text-indigo-500 hover:underline text-xs">View →</a>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB: ANALYTICS
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'analytics' && (
        <PlatformAnalytics hackathons={hackathons} platforms={PLATFORMS.filter(p => p.id !== 'all')} />
      )}

      {/* ══════════════════════════════════════════════════════════
          TAB: ORGANISATIONS
      ══════════════════════════════════════════════════════════ */}
      {activeTab === 'organisations' && (
        <OrganisationsView hackathons={hackathons} />
      )}

    </div>
  );
}