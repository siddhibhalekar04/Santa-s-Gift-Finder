import { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Filter,
  LayoutGrid,
  List,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  SearchX,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Store,
} from 'lucide-react';
import GiftCard from './GiftCard';
import StoreStatusBanner from './StoreStatusBanner';
import RetailerBadge from './RetailerBadge';
import { RETAILERS } from '../integrations/retailerRegistry';
import { INTERESTS, SORT_OPTIONS } from '../data/constants';
import { SOURCE_TYPES } from '../integrations/productNormalizer';
import { formatINR } from '../utils/format';

export default function ResultsSection({
  resultData,
  storeSearchState,
  isSearching,
  activeKeyword,
  suggestedQueries,
  filters,
  sortBy,
  viewMode = 'grid',
  onViewModeChange,
  onFilterChange,
  onSortChange,
  onResetResultFilters,
  onKeywordSearch,
  onRefreshSearch,
  filteredLiveProducts,
  filteredSearchFallbacks,
  filteredDemoProducts,
  wishlistIds,
  compareItems,
  onToggleWishlist,
  onToggleCompare,
  onZoomImage,
  onOpenCompare,
  onSurpriseMe,
  onClearAll,
}) {
  const [keywordInput, setKeywordInput] = useState(activeKeyword || '');
  const [showFiltersPanel, setShowFiltersPanel] = useState(true);

  useEffect(() => {
    setKeywordInput(activeKeyword || '');
  }, [activeKeyword]);

  if (!resultData && !isSearching) {
    return null;
  }

  const recipientLabel = resultData?.criteria.recipientName
    ? resultData.criteria.recipientName
    : resultData?.criteria.relationship
      ? `your ${resultData.criteria.relationship.toLowerCase()}`
      : 'someone special';

  const totalDisplayed =
    filteredLiveProducts.length +
    filteredSearchFallbacks.length +
    filteredDemoProducts.length;

  const hasVerifiedStockData = filteredLiveProducts.some(
    (item) => item.availability === 'in_stock' || item.availability === 'out_of_stock'
  );

  const toggleRetailerFilter = (retailerId) => {
    const current = filters.retailers || [];
    const next = current.includes(retailerId)
      ? current.filter((id) => id !== retailerId)
      : [...current, retailerId];
    onFilterChange('retailers', next);
  };

  const toggleCategoryFilter = (cat) => {
    const current = filters.categories || [];
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    onFilterChange('categories', next);
  };

  const handleKeywordFormSubmit = (e) => {
    e.preventDefault();
    const clean = keywordInput.trim();
    if (!clean) return;
    onKeywordSearch(clean);
  };

  const handleSuggestionClick = (query) => {
    setKeywordInput(query);
    onKeywordSearch(query);
  };

  const retailerOptions = [
    ...RETAILERS.map((r) => ({ id: r.id, name: r.shortName })),
    { id: 'demo', name: 'Demo' },
  ];

  const hasActiveResultFilters =
    (filters.retailers?.length || 0) > 0 ||
    (filters.categories?.length || 0) > 0 ||
    Boolean(filters.brand?.trim()) ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.inStockOnly;

  return (
    <section
      id="results"
      aria-labelledby="results-heading"
      className="border-t border-white/5 bg-navy-900/45 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Loading Shimmer */}
        {isSearching && (
          <div role="status" aria-live="polite" className="py-6">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/35 bg-gold-500/10">
                <Sparkles className="h-5 w-5 animate-pulse text-gold-300" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-2xl font-semibold text-ivory">
                Searching Stores &amp; Ranking Matches...
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Generating search keywords and ranking matching gift ideas.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-navy-850/60"
                >
                  <div className="aspect-[4/3] animate-pulse bg-white/5" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 animate-pulse rounded-md bg-white/10" />
                    <div className="h-3.5 w-full animate-pulse rounded-md bg-white/5" />
                    <div className="h-3.5 w-5/6 animate-pulse rounded-md bg-white/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results Ready */}
        {!isSearching && resultData && (
          <>
            {/* Personalized Header */}
            <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-gold-300 uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Smart, rule-based recommendations · Multi-store India</span>
                </p>
                <h2
                  id="results-heading"
                  tabIndex={-1}
                  className="mt-2 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
                >
                  Holiday Gift Discovery for {recipientLabel}
                </h2>
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-2 text-sm text-slate-300 sm:text-base"
                >
                  Showing{' '}
                  <strong className="tabular-nums font-semibold text-emerald-300">
                    {filteredLiveProducts.length} verified product
                    {filteredLiveProducts.length === 1 ? '' : 's'}
                  </strong>
                  ,{' '}
                  <strong className="tabular-nums font-semibold text-sky-300">
                    {filteredSearchFallbacks.length} retailer search link
                    {filteredSearchFallbacks.length === 1 ? '' : 's'}
                  </strong>
                  , and{' '}
                  <strong className="tabular-nums font-semibold text-gold-200">
                    {filteredDemoProducts.length} demo idea
                    {filteredDemoProducts.length === 1 ? '' : 's'}
                  </strong>{' '}
                  for{' '}
                  <span className="tabular-nums font-medium text-ivory">
                    {formatINR(resultData.criteria.minBudget)}–{formatINR(resultData.criteria.maxBudget)}
                  </span>
                  .
                </p>
              </div>

              {/* Header Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {compareItems.length > 0 && (
                  <button
                    type="button"
                    onClick={onOpenCompare}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold-400/50 bg-gold-500/20 px-5 py-2 text-sm font-semibold text-gold-100 transition-colors hover:bg-gold-500/30"
                  >
                    <Scale className="h-4 w-4" aria-hidden="true" />
                    <span>Compare ({compareItems.length})</span>
                  </button>
                )}

                {filteredLiveProducts.length + filteredDemoProducts.length > 0 && (
                  <button
                    type="button"
                    onClick={onSurpriseMe}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-crimson-600 to-crimson-500 px-5 py-2 text-sm font-semibold text-ivory shadow-[0_10px_28px_rgba(200,50,68,0.3)] ring-1 ring-white/15 transition-all hover:-translate-y-0.5 hover:from-crimson-500 hover:to-crimson-400"
                  >
                    <Shuffle className="h-4 w-4" aria-hidden="true" />
                    <span>Surprise Me</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onRefreshSearch}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-emerald-400/40 hover:bg-white/10"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={onClearAll}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-gold-400/40 hover:bg-white/10"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Clear All</span>
                </button>
              </div>
            </div>

            {/* Dynamic Keyword Search Bar & Generated Queries */}
            <div className="mt-7 rounded-2xl border border-white/10 bg-navy-950/65 p-4 sm:p-5">
              <form
                onSubmit={handleKeywordFormSubmit}
                className="flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-gold-300"
                    aria-hidden="true"
                  />
                  <label htmlFor="live-keyword-search" className="visually-hidden">
                    Search keyword across Indian retailers
                  </label>
                  <input
                    id="live-keyword-search"
                    type="search"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    placeholder={activeKeyword || 'e.g., wireless headphones under ₹3000'}
                    className="min-h-[46px] w-full rounded-xl border border-white/15 bg-navy-900/80 pr-4 pl-11 text-sm text-ivory placeholder:text-slate-500 focus:border-gold-400"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 px-6 py-2.5 text-sm font-semibold text-ivory transition-colors hover:from-emerald-600 hover:to-emerald-500"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Search Stores</span>
                </button>
              </form>

              {suggestedQueries.length > 0 && (
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Suggested queries:
                  </span>
                  {suggestedQueries.map((q) => {
                    const isActive = activeKeyword?.toLowerCase() === q.toLowerCase();
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSuggestionClick(q)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          isActive
                            ? 'border-gold-400/55 bg-gold-500/20 text-gold-100'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:border-emerald-400/35 hover:text-ivory'
                        }`}
                      >
                        {q}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Store API vs Search Link Status */}
              <StoreStatusBanner
                storeStatuses={storeSearchState?.storeStatuses || []}
                liveCount={storeSearchState?.liveProducts?.length || 0}
              />
            </div>

            {/* Dynamic Filtering & Sorting Toolbar */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-navy-900/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowFiltersPanel((prev) => !prev)}
                  aria-expanded={showFiltersPanel}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-ivory transition-colors hover:border-gold-400/40"
                >
                  <Filter className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                  <span>{showFiltersPanel ? 'Hide Filters' : 'Show Filters'}</span>
                  {hasActiveResultFilters && (
                    <span className="rounded-full bg-emerald-500/25 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      Active
                    </span>
                  )}
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  {hasActiveResultFilters && (
                    <button
                      type="button"
                      onClick={onResetResultFilters}
                      className="text-xs font-semibold text-gold-300 underline-offset-2 hover:underline"
                    >
                      Clear filters
                    </button>
                  )}

                  {onViewModeChange && (
                    <div
                      role="group"
                      aria-label="Results view mode"
                      className="inline-flex rounded-full border border-white/15 bg-navy-950/75 p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => onViewModeChange('grid')}
                        aria-pressed={viewMode === 'grid'}
                        aria-label="Grid view"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                          viewMode === 'grid'
                            ? 'bg-gold-500 text-navy-950'
                            : 'text-slate-300 hover:text-ivory'
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onViewModeChange('list')}
                        aria-pressed={viewMode === 'list'}
                        aria-label="List view"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                          viewMode === 'list'
                            ? 'bg-gold-500 text-navy-950'
                            : 'text-slate-300 hover:text-ivory'
                        }`}
                      >
                        <List className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <label className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-navy-950/75 px-3.5 py-1.5 text-xs text-slate-300">
                    <ArrowUpDown className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                    <span className="visually-hidden">Sort results</span>
                    <select
                      value={sortBy}
                      onChange={(e) => onSortChange(e.target.value)}
                      className="bg-transparent text-xs font-medium text-ivory focus:outline-none"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-navy-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {showFiltersPanel && (
                <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
                  {/* Multi-retailer filter chips */}
                  <div>
                    <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Shopping platforms
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {retailerOptions.map((store) => {
                        const active = (filters.retailers || []).includes(store.id);
                        return (
                          <button
                            key={store.id}
                            type="button"
                            onClick={() => toggleRetailerFilter(store.id)}
                            aria-pressed={active}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              active
                                ? 'border-emerald-400/60 bg-emerald-800/50 text-emerald-100'
                                : 'border-white/10 bg-navy-950/60 text-slate-300 hover:border-white/25 hover:text-ivory'
                            }`}
                          >
                            <RetailerBadge
                              retailerId={store.id}
                              name={store.name}
                              size="xs"
                              showLabel
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Price, Brand, Category & Verified Stock */}
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor="filter-min-price" className="mb-1 block text-[11px] font-medium text-slate-400">
                        Min price (₹)
                      </label>
                      <input
                        id="filter-min-price"
                        type="text"
                        inputMode="numeric"
                        placeholder="Any"
                        value={filters.minPrice}
                        onChange={(e) =>
                          onFilterChange('minPrice', e.target.value.replace(/[^\d]/g, '').slice(0, 6))
                        }
                        className="tabular-nums min-h-[38px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="filter-max-price" className="mb-1 block text-[11px] font-medium text-slate-400">
                        Max price (₹)
                      </label>
                      <input
                        id="filter-max-price"
                        type="text"
                        inputMode="numeric"
                        placeholder="Any"
                        value={filters.maxPrice}
                        onChange={(e) =>
                          onFilterChange('maxPrice', e.target.value.replace(/[^\d]/g, '').slice(0, 6))
                        }
                        className="tabular-nums min-h-[38px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="filter-brand" className="mb-1 block text-[11px] font-medium text-slate-400">
                        Brand
                      </label>
                      <input
                        id="filter-brand"
                        type="text"
                        placeholder="Filter by brand..."
                        value={filters.brand}
                        onChange={(e) => onFilterChange('brand', e.target.value)}
                        className="min-h-[38px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory placeholder:text-slate-500"
                      />
                    </div>
                    <div className="flex flex-col justify-end">
                      <label
                        className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium ${
                          hasVerifiedStockData
                            ? 'border-white/15 bg-navy-950/75 text-ivory'
                            : 'cursor-not-allowed border-white/10 bg-white/5 text-slate-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!hasVerifiedStockData}
                          checked={hasVerifiedStockData && filters.inStockOnly}
                          onChange={(e) => onFilterChange('inStockOnly', e.target.checked)}
                          className="accent-emerald-500"
                        />
                        <span>
                          {hasVerifiedStockData
                            ? 'In stock only (verified)'
                            : 'Stock filter (verified items only)'}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Category chips */}
                  <div>
                    <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Categories
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {INTERESTS.map((cat) => {
                        const active = (filters.categories || []).includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategoryFilter(cat)}
                            aria-pressed={active}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? 'border-gold-400/60 bg-gold-500/20 text-gold-100'
                                : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-ivory'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 1. LIVE RETAILER PRODUCTS (Only shown when real API returns items) */}
            {filteredLiveProducts.length > 0 && (
              <div className="mt-10">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-ivory">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
                      <span>Verified Products</span>
                    </h3>
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    LIVE PRODUCT · {filteredLiveProducts.length}
                  </span>
                </div>
                <div className={viewMode === 'list' ? 'flex flex-col gap-5' : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'}>
                  {filteredLiveProducts.map((gift, index) => (
                    <GiftCard
                      key={gift.id}
                      gift={gift}
                      index={index}
                      layout={viewMode}
                      isSaved={wishlistIds.has(gift.id)}
                      isCompared={compareItems.some((c) => c.id === gift.id)}
                      onToggleWishlist={onToggleWishlist}
                      onToggleCompare={onToggleCompare}
                      onZoomImage={onZoomImage}
                      variant="result"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 2. VERIFIED RETAILER SEARCH LINKS */}
            {filteredSearchFallbacks.length > 0 && (
              <div className="mt-10">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-ivory">
                      <Store className="h-5 w-5 text-sky-300" aria-hidden="true" />
                      <span>Search Across Indian Retailers</span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Direct verified search links for{' '}
                      <strong className="text-slate-200">&ldquo;{activeKeyword}&rdquo;</strong>
                      — check live prices, bank offers, and delivery on each store.
                    </p>
                  </div>
                  <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200">
                    RETAILER SEARCH
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredSearchFallbacks.map((item, index) => (
                    <GiftCard
                      key={item.id}
                      gift={item}
                      index={index}
                      isSaved={wishlistIds.has(item.id)}
                      isCompared={compareItems.some((c) => c.id === item.id)}
                      onToggleWishlist={onToggleWishlist}
                      onToggleCompare={onToggleCompare}
                      onZoomImage={onZoomImage}
                      variant="result"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 3. CURATED DEMO GIFT IDEAS (Explicitly tagged DEMO PRODUCT) */}
            {filteredDemoProducts.length > 0 && (
              <div className="mt-12">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-2xl font-semibold text-ivory">
                      <Sparkles className="h-5 w-5 text-gold-400" aria-hidden="true" />
                      <span>Curated Demo Gift Ideas</span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Local sample inspirations ranked by our 100-point rule-based engine. Not live store prices.
                    </p>
                  </div>
                  <span className="rounded-full border border-gold-400/35 bg-gold-500/15 px-3 py-1 text-xs font-semibold text-gold-200">
                    DEMO · {filteredDemoProducts.length}
                  </span>
                </div>
                <div className={viewMode === 'list' ? 'flex flex-col gap-5' : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'}>
                  {filteredDemoProducts.map((gift, index) => (
                    <GiftCard
                      key={gift.id}
                      gift={gift}
                      index={index}
                      layout={viewMode}
                      isSaved={wishlistIds.has(gift.id)}
                      isCompared={compareItems.some((c) => c.id === gift.id)}
                      onToggleWishlist={onToggleWishlist}
                      onToggleCompare={onToggleCompare}
                      onZoomImage={onZoomImage}
                      variant="result"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {totalDisplayed === 0 && (
              <div className="mt-10">
                <div className="glass-panel mx-auto max-w-xl rounded-3xl px-6 py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-400/25 bg-gold-500/10 text-gold-300">
                    <SearchX className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-ivory">
                    No matching items for the current filters
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Try clearing one of the platform, brand, or price filters—or adjust your
                    original budget window to discover more gifts.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {hasActiveResultFilters && (
                      <button
                        type="button"
                        onClick={onResetResultFilters}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-400"
                      >
                        <Filter className="h-4 w-4" aria-hidden="true" />
                        <span>Reset Result Filters</span>
                      </button>
                    )}
                    <a
                      href="#find-gifts"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-white/10"
                    >
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      <span>Edit Preferences</span>
                    </a>
                  </div>
                </div>

                {resultData.nearBudgetHints.length > 0 && (
                  <div className="mt-12">
                    <h3 className="mb-5 text-center font-display text-xl font-semibold text-gold-200">
                      Closest Demo Matches Just Outside Your Budget
                    </h3>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {resultData.nearBudgetHints.map((gift, index) => (
                        <GiftCard
                          key={gift.id}
                          gift={gift}
                          index={index}
                          isSaved={wishlistIds.has(gift.id)}
                          isCompared={compareItems.some((c) => c.id === gift.id)}
                          onToggleWishlist={onToggleWishlist}
                          onToggleCompare={onToggleCompare}
                          onZoomImage={onZoomImage}
                          variant="hint"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
