import React, { useState, useMemo } from 'react';

const PLATFORM_COLORS = {
  HackerEarth: 'bg-indigo-100 text-indigo-700',
  Unstop:      'bg-rose-100   text-rose-700',
  HackerRank:  'bg-sky-100    text-sky-700',
  Devpost:     'bg-orange-100 text-orange-700',
  Devfolio:    'bg-purple-100 text-purple-700',
  DevFest:     'bg-pink-100   text-pink-700',
};

// Derive a best-guess website URL from the organiser name
function guessWebsite(organizer) {
  if (!organizer || organizer === 'Unknown') return null;
  const slug = organizer
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 30);
  return `https://www.${slug}.com`;
}

// Group hackathons by organiser name
function groupByOrganiser(hackathons) {
  const map = {};
  hackathons.forEach(h => {
    const key = h.organizer || 'Unknown';
    if (!map[key]) {
      map[key] = {
        name:       key,
        website:    guessWebsite(key),
        hackathons: [],
        platforms:  new Set(),
      };
    }
    map[key].hackathons.push(h);
    map[key].platforms.add(h.platform);
  });
  // Sort by hackathon count desc
  return Object.values(map)
    .map(org => ({ ...org, platforms: [...org.platforms] }))
    .sort((a, b) => b.hackathons.length - a.hackathons.length);
}

export default function OrganisationsView({ hackathons }) {
  const [search,   setSearch]   = useState('');
  const [expanded, setExpanded] = useState(null);

  const orgs = useMemo(
    () => groupByOrganiser(hackathons),
    [hackathons]
  );

  const filtered = useMemo(() =>
    orgs.filter(o =>
      !search ||
      o.name.toLowerCase().includes(search.toLowerCase())
    ),
    [orgs, search]
  );

  const toggle = name =>
    setExpanded(prev => (prev === name ? null : name));

  return (
    <div className="space-y-6">

      {/* Header + search */}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-900">
            Organisations
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {orgs.length} organisations hosting hackathons across all platforms
          </p>
        </div>
        <input
          type="text"
          placeholder="Search organisations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-64 px-3 py-2 text-sm border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Organisations', value: orgs.length },
          { label: 'Avg Hackathons',      value: orgs.length ? (hackathons.length / orgs.length).toFixed(1) : 0 },
          { label: 'Most Active',         value: orgs[0]?.name?.slice(0, 20) || '—' },
        ].map(m => (
          <div key={m.label} className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{m.label}</p>
            <p className="text-xl font-semibold text-indigo-600">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Organisation list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <p className="text-center py-12 text-gray-400 text-sm">No organisations found.</p>
        )}
        {filtered.map(org => (
          <div
            key={org.name}
            className="bg-white border border-gray-200 rounded-xl overflow-hidden"
          >
            {/* Org header row — click to expand */}
            <div
              className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50 transition"
              onClick={() => toggle(org.name)}
            >
              {/* Avatar */}
              <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center
                              justify-content-center flex-shrink-0 font-semibold
                              text-indigo-700 text-sm flex items-center justify-center">
                {org.name.slice(0, 2).toUpperCase()}
              </div>

              {/* Name + platform badges */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-gray-900 text-sm">
                    {org.name}
                  </span>
                  {org.platforms.map(p => (
                    <span key={p}
                      className={`px-2 py-0.5 rounded-md text-xs font-medium
                                  ${PLATFORM_COLORS[p] ?? 'bg-gray-100 text-gray-600'}`}>
                      {p}
                    </span>
                  ))}
                </div>
                {/* Website */}
                {org.website && (
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-500 hover:underline mt-0.5 block"
                    onClick={e => e.stopPropagation()}
                  >
                    {org.website}
                  </a>
                )}
              </div>

              {/* Count + chevron */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-sm font-semibold text-indigo-600">
                  {org.hackathons.length} hackathon{org.hackathons.length !== 1 ? 's' : ''}
                </span>
                <span className={`text-gray-400 text-xs transition-transform ${
                  expanded === org.name ? 'rotate-180' : ''
                }`}>▼</span>
              </div>
            </div>

            {/* Expanded hackathon list */}
            {expanded === org.name && (
              <div className="border-t border-gray-100">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-5 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Hackathon</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Platform</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Domain</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                      <th className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {org.hackathons.map((h, i) => (
                      <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-5 py-3 font-medium text-gray-900 max-w-xs">
                          {h.title}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium
                            ${PLATFORM_COLORS[h.platform] ?? 'bg-gray-100 text-gray-600'}`}>
                            {h.platform}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{h.domain}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">
                          {h.posted_at
                            ? new Date(h.posted_at).toLocaleDateString('en-GB', {
                                day: '2-digit', month: 'short', year: 'numeric',
                              })
                            : '—'}
                        </td>
                        <td className="px-4 py-3">
                          {h.link && (
                            <a href={h.link} target="_blank" rel="noopener noreferrer"
                               className="text-indigo-500 hover:underline text-xs">
                              View →
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}