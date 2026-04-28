import { useState, useMemo, useRef } from "react";
import { companies, categories } from "./data/companies";

const tierConfig = {
  1: {
    label: "Active Listings",
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    icon: "●",
  },
  2: {
    label: "Likely Hiring Soon",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    icon: "◐",
  },
  3: {
    label: "Worth Monitoring",
    color: "#6366f1",
    bg: "rgba(99,102,241,0.08)",
    border: "rgba(99,102,241,0.25)",
    icon: "○",
  },
};

function TierBadge({ tier, small = false }) {
  const t = tierConfig[tier];
  return (
    <span
      style={{
        background: t.bg,
        border: `1px solid ${t.border}`,
        color: t.color,
      }}
      className={`inline-flex items-center gap-1 rounded-full font-mono font-semibold whitespace-nowrap ${
        small ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      }`}
    >
      {t.icon} Tier {tier}
    </span>
  );
}

function HighlightBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(34,211,238,0.1)] border border-[rgba(34,211,238,0.3)] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#22d3ee] whitespace-nowrap">
      ★ TOP TARGET
    </span>
  );
}

function CompanyCard({ company }) {
  const t = tierConfig[company.tier];
  return (
    <div
      className="group relative rounded-xl border border-border bg-surface p-5 transition-all duration-200 hover:border-border-bright hover:bg-surface-hover hover:shadow-[0_0_30px_rgba(0,0,0,0.3)]"
      style={{ borderLeft: `3px solid ${t.color}` }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-text truncate font-display">
            {company.name}
          </h3>
          <p className="text-xs text-text-dim font-mono mt-0.5">
            {company.category}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <TierBadge tier={company.tier} small />
          {company.highlight && <HighlightBadge />}
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <svg className="w-3.5 h-3.5 shrink-0 text-text-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {company.location}
        </div>
        <div className="flex items-start gap-2 text-xs text-text-muted">
          <svg className="w-3.5 h-3.5 shrink-0 mt-0.5 text-text-dim" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span className="font-medium text-text">{company.role}</span>
        </div>
      </div>

      <p className="text-xs text-text-dim leading-relaxed mb-4">
        {company.notes}
      </p>

      <div className="flex gap-2">
        <a
          href={company.jobUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150"
          style={{
            background: t.bg,
            border: `1px solid ${t.border}`,
            color: t.color,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = t.color;
            e.currentTarget.style.color = "#0a0e17";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = t.bg;
            e.currentTarget.style.color = t.color;
          }}
        >
          {company.tier === 1 ? "View Listing" : "Career Page"} ↗
        </a>
        {company.careerUrl !== company.jobUrl && (
          <a
            href={company.careerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-dim hover:text-text-muted hover:border-border-bright transition-all duration-150"
          >
            Careers ↗
          </a>
        )}
      </div>
    </div>
  );
}

function StatCard({ value, label, color }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 text-center">
      <div className="text-2xl font-bold font-mono" style={{ color }}>
        {value}
      </div>
      <div className="text-xs text-text-dim mt-1">{label}</div>
    </div>
  );
}

export default function App() {
  const [search, setSearch] = useState("");
  const [selectedTiers, setSelectedTiers] = useState(new Set([1, 2, 3]));
  const [selectedCategories, setSelectedCategories] = useState(new Set());
  const [showHighlightsOnly, setShowHighlightsOnly] = useState(false);
  const [sortBy, setSortBy] = useState("tier");
  const gridRef = useRef(null);

  const toggleTier = (tier) => {
    setSelectedTiers((prev) => {
      const next = new Set(prev);
      if (next.has(tier)) next.delete(tier);
      else next.add(tier);
      return next;
    });
  };

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const filtered = useMemo(() => {
    let result = companies.filter((c) => {
      if (!selectedTiers.has(c.tier)) return false;
      if (selectedCategories.size > 0 && !selectedCategories.has(c.category))
        return false;
      if (showHighlightsOnly && !c.highlight) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.role.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.notes.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === "tier") {
      result.sort((a, b) => {
        if (a.tier !== b.tier) return a.tier - b.tier;
        if (a.highlight && !b.highlight) return -1;
        if (!a.highlight && b.highlight) return 1;
        return a.name.localeCompare(b.name);
      });
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "category") {
      result.sort((a, b) => {
        if (a.category !== b.category)
          return a.category.localeCompare(b.category);
        return a.tier - b.tier;
      });
    }

    return result;
  }, [search, selectedTiers, selectedCategories, showHighlightsOnly, sortBy]);

  const tier1Count = companies.filter((c) => c.tier === 1).length;
  const tier2Count = companies.filter((c) => c.tier === 2).length;
  const tier3Count = companies.filter((c) => c.tier === 3).length;
  const highlightCount = companies.filter((c) => c.highlight).length;

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">
                <span className="text-accent">SE</span>{" "}
                <span className="text-text">Job Radar</span>
              </h1>
              <p className="text-xs text-text-dim font-mono mt-0.5">
                Cybersecurity & Adjacent · Dallas / TX / Remote · April 2026
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-text-dim font-mono">
              <span className="px-2 py-1 rounded bg-surface border border-border">
                {companies.length} companies
              </span>
              <span className="px-2 py-1 rounded bg-surface border border-border">
                {filtered.length} showing
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard
            value={tier1Count}
            label="Active Listings"
            color="#10b981"
          />
          <StatCard
            value={tier2Count}
            label="Likely Hiring"
            color="#f59e0b"
          />
          <StatCard
            value={tier3Count}
            label="Monitoring"
            color="#6366f1"
          />
          <StatCard
            value={highlightCount}
            label="Top Targets"
            color="#22d3ee"
          />
        </div>

        {/* Filters */}
        <div className="rounded-xl border border-border bg-surface p-4 space-y-4">
          {/* Search */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-dim"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies, roles, categories, locations…"
              className="w-full rounded-lg border border-border bg-bg pl-10 pr-4 py-2.5 text-sm text-text placeholder-text-dim focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 font-display transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Tier Filters */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-text-dim font-mono mr-1">
                Tier
              </span>
              {[1, 2, 3].map((tier) => {
                const t = tierConfig[tier];
                const active = selectedTiers.has(tier);
                return (
                  <button
                    key={tier}
                    onClick={() => toggleTier(tier)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium font-mono transition-all duration-150 border cursor-pointer"
                    style={{
                      background: active ? t.bg : "transparent",
                      borderColor: active ? t.border : "var(--color-border)",
                      color: active ? t.color : "var(--color-text-dim)",
                      opacity: active ? 1 : 0.5,
                    }}
                  >
                    {t.icon} {tier}
                  </button>
                );
              })}
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px h-6 bg-border" />

            {/* Highlight filter */}
            <button
              onClick={() => setShowHighlightsOnly(!showHighlightsOnly)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium font-mono transition-all duration-150 border cursor-pointer ${
                showHighlightsOnly
                  ? "bg-accent-dim border-[rgba(34,211,238,0.3)] text-accent"
                  : "bg-transparent border-border text-text-dim opacity-50"
              }`}
            >
              ★ Top Targets Only
            </button>

            {/* Divider */}
            <div className="hidden sm:block w-px h-6 bg-border" />

            {/* Sort */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-text-dim font-mono mr-1">
                Sort
              </span>
              {[
                { key: "tier", label: "Tier" },
                { key: "name", label: "A–Z" },
                { key: "category", label: "Category" },
              ].map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSortBy(s.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium font-mono transition-all duration-150 border cursor-pointer ${
                    sortBy === s.key
                      ? "bg-surface-hover border-border-bright text-text"
                      : "bg-transparent border-border text-text-dim opacity-50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-text-dim font-mono mr-1 self-center">
              Categories
            </span>
            {categories.map((cat) => {
              const active = selectedCategories.has(cat);
              const count = companies.filter((c) => c.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-all duration-150 border cursor-pointer ${
                    active
                      ? "bg-surface-hover border-border-bright text-text"
                      : "bg-transparent border-border text-text-dim hover:text-text-muted hover:border-border-bright"
                  }`}
                >
                  {cat}{" "}
                  <span className="opacity-50 font-mono text-[10px]">
                    {count}
                  </span>
                </button>
              );
            })}
            {selectedCategories.size > 0 && (
              <button
                onClick={() => setSelectedCategories(new Set())}
                className="rounded-full px-2.5 py-1 text-[11px] font-medium text-accent border border-accent/30 hover:bg-accent/10 transition-all cursor-pointer"
              >
                Clear ×
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-text-dim text-sm">
              No companies match your filters.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedTiers(new Set([1, 2, 3]));
                setSelectedCategories(new Set());
                setShowHighlightsOnly(false);
              }}
              className="mt-3 text-accent text-xs font-mono hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filtered.map((company) => (
              <CompanyCard
                key={company.name + company.tier}
                company={company}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        <footer className="border-t border-border pt-6 pb-10 text-center space-y-1">
          <p className="text-xs text-text-dim font-mono">
            Built April 2026 · Data sourced from LinkedIn, Greenhouse, Lever,
            Ashby, Indeed, Glassdoor, company career pages
          </p>
          <p className="text-[10px] text-text-dim/50 font-mono">
            Verify all listings before applying — postings change daily.
          </p>
        </footer>
      </main>
    </div>
  );
}
