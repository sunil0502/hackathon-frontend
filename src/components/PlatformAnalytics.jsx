import React, { useMemo, useState } from 'react';
import MiniPieChart from './MiniPieChart';

// Keywords that suggest a school/university organiser
const SCHOOL_KEYWORDS = [
  'university', 'college', 'institute', 'school', 'iit', 'nit', 'mit',
  'stanford', 'harvard', 'iiit', 'bits', 'vit', 'manipal', 'engineering',
  'student', 'club', 'society', 'acm', 'ieee', 'cse dept', 'dept of',
  'association', 'chapter', 'lab', 'labs',
];

function classifyOrg(organizer) {
  const lower = (organizer || '').toLowerCase();
  return SCHOOL_KEYWORDS.some(k => lower.includes(k)) ? 'Academic' : 'Corporate';
}

function computePlatformStats(hackathons, platformId) {
  const items = hackathons.filter(h => h.platform === platformId);

  // Unique customers (organisers)
  const orgMap = {};
  items.forEach(h => {
    const org = h.organizer || 'Unknown';
    orgMap[org] = (orgMap[org] || 0) + 1;
  });
  const uniqueOrgs   = Object.keys(orgMap).length;
  const multiOrgs    = Object.values(orgMap).filter(c => c > 1).length;

  // Domain distribution
  const domainMap = {};
  items.forEach(h => {
    const d = h.domain || 'Other';
    domainMap[d] = (domainMap[d] || 0) + 1;
  });
  const domainData = Object.entries(domainMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  // School vs Corporate
  const typeMap = { Academic: 0, Corporate: 0 };
  items.forEach(h => { typeMap[classifyOrg(h.organizer)]++; });
  const typeData = [
    { name: 'Academic', value: typeMap.Academic },
    { name: 'Corporate', value: typeMap.Corporate },
  ];

  return { items, uniqueOrgs, multiOrgs, domainData, typeData, orgMap };
}

const DOMAIN_COLORS = [
  '#6366f1','#f5576c','#f97316','#8b5cf6','#0ea5e9',
  '#10b981','#f59e0b','#ec4899','#14b8a6','#84cc16',
];

export default function PlatformAnalytics({ hackathons, platforms }) {
  const [activePlatform, setActivePlatform] = useState(platforms[0]?.id || '');

  const stats = useMemo(
    () => computePlatformStats(hackathons, activePlatform),
    [hackathons, activePlatform]
  );

  const platform = platforms.find(p => p.id === activePlatform);

  return (
    <div>
      {/* Platform selector tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {platforms.map(p => (
          <button
            key={p.id}
            onClick={() => setActivePlatform(p.id)}
            className={`px-4 py-2 text-sm rounded-lg border font-medium transition ${
              activePlatform === p.id
                ? 'text-white border-transparent'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
            style={activePlatform === p.id ? { background: p.color } : {}}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* ── 5 metric cards ───────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {[
          {
            label: 'Hackathons',
            value: stats.items.length,
            sub:   'total listed',
            color: 'text-indigo-600',
          },
          {
            label: 'Unique Customers',
            value: stats.uniqueOrgs,
            sub:   'distinct organisers',
            color: 'text-rose-600',
          },
          {
            label: 'Repeat Customers',
            value: stats.multiOrgs,
            sub:   '2+ hackathons',
            color: 'text-orange-600',
          },
          {
            label: 'Academic',
            value: stats.typeData.find(t => t.name === 'Academic')?.value ?? 0,
            sub:   'school / university',
            color: 'text-sky-600',
          },
          {
            label: 'Corporate',
            value: stats.typeData.find(t => t.name === 'Corporate')?.value ?? 0,
            sub:   'company / startup',
            color: 'text-green-600',
          },
        ].map(m => (
          <div key={m.label} className="bg-gray-50 rounded-xl p-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{m.label}</p>
            <p className={`text-3xl font-semibold ${m.color}`}>{m.value}</p>
            <p className="text-xs text-gray-400 mt-1">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Charts row ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

        {/* Domain pie chart */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Domain Distribution — {platform?.label}
          </h3>
          {stats.domainData.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No data</p>
          ) : (
            <MiniPieChart
              data={stats.domainData}
              colors={DOMAIN_COLORS}
              total={stats.items.length}
            />
          )}
        </div>

        {/* Academic vs Corporate pie chart */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Academic vs Corporate — {platform?.label}
          </h3>
          <MiniPieChart
            data={stats.typeData}
            colors={['#0ea5e9', '#10b981']}
            total={stats.items.length}
          />
        </div>
      </div>

      {/* ── Top repeat customers ──────────────────────────────── */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          Repeat Customers on {platform?.label}
        </h3>
        {Object.entries(stats.orgMap).filter(([,c]) => c > 1).length === 0 ? (
          <p className="text-sm text-gray-400">No repeat customers on this platform.</p>
        ) : (
          <div className="space-y-2">
            {Object.entries(stats.orgMap)
              .filter(([, c]) => c > 1)
              .sort((a, b) => b[1] - a[1])
              .map(([org, count]) => (
                <div key={org} className="flex items-center gap-3">
                  <div
                    className="w-10 h-7 rounded text-xs font-semibold flex items-center justify-center text-white flex-shrink-0"
                    style={{ background: platform?.color || '#6366f1' }}
                  >
                    ×{count}
                  </div>
                  <span className="text-sm text-gray-700">{org}</span>
                  <span className="ml-auto text-xs text-gray-400">
                    {classifyOrg(org)}
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* ── Full hackathon table for this platform ────────────── */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">
            All {platform?.label} Hackathons
          </h3>
          <span className="text-xs text-gray-400">{stats.items.length} total</span>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Title', 'Organizer', 'Type', 'Domain', 'Date', 'Link'].map(h => (
                <th key={h} className="text-left px-4 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.items.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10 text-gray-400 text-sm">
                  No hackathons for this platform yet. Click Refresh Data.
                </td>
              </tr>
            )}
            {stats.items.map((h, i) => (
              <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{h.title}</td>
                <td className="px-4 py-3 text-gray-600 text-xs">{h.organizer}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    classifyOrg(h.organizer) === 'Academic'
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {classifyOrg(h.organizer)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{h.domain}</span>
                </td>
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
}