import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, X, MapPin, Clock } from 'lucide-react';
import { createPortal } from 'react-dom';
import { geocodeSearch, generateMockScore } from '../services/api';
import { useStore } from '../store';
import { Z } from '../types';

interface SearchResult {
  name: string;
  quartier?: string;
  commune?: string;
  region?: string;
  lat: number;
  lon: number;
}

const RECENT_KEY = 'floodsense_recent_searches';
const MAX_RECENT = 5;

function loadRecent(): SearchResult[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveRecent(result: SearchResult) {
  const prev = loadRecent().filter((r) => r.name !== result.name);
  const next = [result, ...prev].slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

function getRiskColor(lat: number, lon: number): string {
  const score = generateMockScore(lat, lon).score;
  if (score <= 30) return '#3b82f6';
  if (score <= 55) return '#eab308';
  if (score <= 75) return '#f97316';
  return '#dc2626';
}

// Group results by region
function groupByRegion(results: SearchResult[]): Map<string, SearchResult[]> {
  const map = new Map<string, SearchResult[]>();
  for (const r of results) {
    const region = r.region || 'Autre';
    if (!map.has(region)) map.set(region, []);
    map.get(region)!.push(r);
  }
  return map;
}

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [recentSearches, setRecentSearches] = useState<SearchResult[]>([]);
  const [showRecent, setShowRecent] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Tracks if the last location change came from this search bar (not from map click)
  const selectionFromSearchRef = useRef(false);

  const setSelectedLocation = useStore((s) => s.setSelectedLocation);
  const setScore = useStore((s) => s.setScore);
  const setForecasts = useStore((s) => s.setForecasts);
  const selectedLocation = useStore((s) => s.selectedLocation);
  const locale = useStore((s) => s.locale);

  // Sync search bar when location changes from outside (map click, popup button)
  useEffect(() => {
    if (selectionFromSearchRef.current) {
      // This change came from selectResult() — query already set
      selectionFromSearchRef.current = false;
      return;
    }
    if (!selectedLocation) {
      setQuery('');
      setIsOpen(false);
      setShowRecent(false);
      return;
    }
    // Map click — build a readable label for the search bar
    const parts: string[] = [];
    if (selectedLocation.quartier) parts.push(selectedLocation.quartier);
    else parts.push(selectedLocation.name.split(',')[0]);
    if (selectedLocation.commune && selectedLocation.commune !== parts[0]) parts.push(selectedLocation.commune);
    setQuery(parts.join(', '));
    setIsOpen(false);
    setShowRecent(false);
  }, [selectedLocation]);

  useEffect(() => {
    setPortalTarget(document.getElementById('search-container'));
    setRecentSearches(loadRecent());
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const res = await geocodeSearch(q);
    setResults(res);
    setIsOpen(res.length > 0);
    setShowRecent(false);
  }, []);

  const handleInput = (value: string) => {
    setQuery(value);
    setActiveIndex(-1);
    setShowRecent(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(value), 300);
  };

  const handleFocus = () => {
    if (!query && recentSearches.length > 0) {
      setShowRecent(true);
      setIsOpen(false);
    } else if (results.length > 0) {
      setIsOpen(true);
    }
  };

  // Flat list for keyboard nav (either results or recent)
  const displayList = showRecent ? recentSearches : results;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const total = displayList.length;
    if (!isOpen && !showRecent) {
      if (e.key === 'Escape') clearSearch();
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex((i) => (i < total - 1 ? i + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((i) => (i > 0 ? i - 1 : total - 1));
        break;
      case 'Enter':
        if (activeIndex >= 0 && activeIndex < total) {
          selectResult(displayList[activeIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setShowRecent(false);
        setActiveIndex(-1);
        break;
    }
  };

  const selectResult = (result: SearchResult) => {
    selectionFromSearchRef.current = true;
    setSelectedLocation({
      name: result.name,
      quartier: result.quartier,
      commune: result.commune,
      region: result.region,
      lat: result.lat,
      lon: result.lon,
    });
    setScore(null);
    setForecasts([]);
    setQuery(result.name);
    setIsOpen(false);
    setShowRecent(false);
    saveRecent(result);
    setRecentSearches(loadRecent());
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setShowRecent(false);
    setSelectedLocation(null);
    setScore(null);
    setForecasts([]);
    inputRef.current?.focus();
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowRecent(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const dropdownVisible = isOpen || showRecent;
  const grouped = !showRecent && results.length > 0 ? groupByRegion(results) : null;

  // Flat index mapping for keyboard nav with groups
  let flatIndex = 0;

  const content = (
    <div className="relative w-full" ref={dropdownRef}>
      <div className="flex items-center rounded-xl border transition-all"
        style={{
          background: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(255,255,255,0.06)',
        }}>
        <Search className="w-4 h-4 text-[var(--text-tertiary)] ml-3 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInput(e.target.value)}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          placeholder={locale === 'fr' ? 'Rechercher a Dakar...' : 'Search in Dakar...'}
          className="w-full py-2 px-2 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] outline-none"
          role="combobox"
          aria-expanded={dropdownVisible}
          aria-controls="search-listbox"
          aria-activedescendant={activeIndex >= 0 ? `search-option-${activeIndex}` : undefined}
          aria-autocomplete="list"
        />
        {query && (
          <button
            onClick={clearSearch}
            aria-label="Effacer la recherche"
            className="p-1.5 mr-1 rounded-full hover:bg-[var(--bg-muted)] text-[var(--text-tertiary)] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {dropdownVisible && (
        <div
          id="search-listbox"
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1 bg-[var(--bg-base)] rounded-lg shadow-lg border border-[var(--border)] overflow-hidden max-h-[400px] overflow-y-auto"
          style={{ zIndex: Z.dropdown, animation: 'dropdown-in 0.15s ease-out' }}
        >
          {/* Recent searches */}
          {showRecent && recentSearches.length > 0 && (
            <>
              <div className="px-3 py-1.5 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-[var(--text-tertiary)]" />
                <span className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
                  {locale === 'fr' ? 'Recherches recentes' : 'Recent searches'}
                </span>
              </div>
              {recentSearches.map((r, i) => {
                const idx = i;
                return (
                  <ResultRow
                    key={`recent-${i}`}
                    id={`search-option-${idx}`}
                    result={r}
                    active={idx === activeIndex}
                    onClick={() => selectResult(r)}
                    showRiskDot
                  />
                );
              })}
            </>
          )}

          {/* Grouped results */}
          {!showRecent && grouped && Array.from(grouped.entries()).map(([region, items]) => (
            <div key={region}>
              {grouped.size > 1 && (
                <div className="px-3 py-1 border-t border-[var(--border-light)] first:border-t-0">
                  <span className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
                    {region}
                  </span>
                </div>
              )}
              {items.map((r) => {
                const idx = flatIndex++;
                return (
                  <ResultRow
                    key={idx}
                    id={`search-option-${idx}`}
                    result={r}
                    active={idx === activeIndex}
                    onClick={() => selectResult(r)}
                    showRiskDot
                  />
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (!portalTarget) return null;
  return createPortal(content, portalTarget);
}

function ResultRow({
  id,
  result,
  active,
  onClick,
  showRiskDot,
}: {
  id: string;
  result: SearchResult;
  active: boolean;
  onClick: () => void;
  showRiskDot?: boolean;
}) {
  const riskColor = showRiskDot ? getRiskColor(result.lat, result.lon) : undefined;

  return (
    <button
      id={id}
      role="option"
      aria-selected={active}
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 focus-visible:outline-none ${active ? 'bg-blue-50 dark:bg-blue-900/30' : 'hover:bg-[var(--bg-surface)]'}`}
    >
      <MapPin className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="text-sm text-[var(--text-primary)] truncate">{result.name}</div>
        <div className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
          {result.commune && <span>{result.commune}</span>}
          {result.commune && result.region && <span>•</span>}
          {result.region && <span className="text-blue-500">{result.region}</span>}
        </div>
      </div>
      {riskColor && (
        <div
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: riskColor }}
          title="Risque approximatif"
        />
      )}
    </button>
  );
}
