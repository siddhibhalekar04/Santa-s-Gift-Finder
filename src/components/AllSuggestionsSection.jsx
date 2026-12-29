import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import GiftCard from './GiftCard';
import RetailerBadge from './RetailerBadge';
import { CutePineTree, CuteSantaIcon, CuteSnowman } from './FestiveDecorations';
import {
  INTERESTS,
  RELATIONSHIPS,
  SHOPPING_CATEGORIES,
} from '../data/constants';
import { RETAILERS } from '../integrations/retailerRegistry';
import { evaluateProduct, filterAndSortProducts } from '../utils/recommendationEngine';
import { formatINR } from '../utils/format';

const MAGICAL_SUGGESTIONS = [
  'candles',
  'earbuds',
  'watercolor',
  'scarf',
  'board game',
  'engraved',
];

// Honest sort options — NO popularity sort because popularity data is unavailable
const SUGGESTIONS_SORT_OPTIONS = [
  { value: 'match', label: 'Best match' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'retailer', label: 'Retailer (A–Z)' },
];

export default function AllSuggestionsSection({
  catalogue,
  recipientCriteria,
  viewMode,
  onViewModeChange,
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onZoomImage,
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [recipientFilter, setRecipientFilter] = useState('');
  const [interestFilter, setInterestFilter] = useState('');
  const [retailerFilter, setRetailerFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [useRecipientBudget, setUseRecipientBudget] = useState(false);
  const [sortBy, setSortBy] = useState('match');
  const [showFilters, setShowFilters] = useState(false);

  // Deduplicate catalogue cleanly by ID and optionally score using active recipient preferences
  const preparedItems = useMemo(() => {
    const uniqueMap = new Map();
    for (const item of catalogue) {
      if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
    }
    const items = Array.from(uniqueMap.values());
    if (recipientCriteria) {
      return items.map((item) => evaluateProduct(item, recipientCriteria));
    }
    return items;
  }, [catalogue, recipientCriteria]);

  const effectiveMinPrice =
    useRecipientBudget && recipientCriteria
      ? String(recipientCriteria.minBudget)
      : minPrice;
  const effectiveMaxPrice =
    useRecipientBudget && recipientCriteria
      ? String(recipientCriteria.maxBudget)
      : maxPrice;

  const filteredItems = useMemo(() => {
    const base = filterAndSortProducts(
      preparedItems,
      {
        categories: activeCategory === 'All' ? [] : [activeCategory],
        recipient: recipientFilter,
        retailers: retailerFilter ? [retailerFilter] : [],
        minPrice: effectiveMinPrice,
        maxPrice: effectiveMaxPrice,
      },
      recipientCriteria || sortBy !== 'match' ? sortBy : 'price_asc'
    );

    const q = searchText.trim().toLowerCase();
    return base.filter((item) => {
      if (interestFilter && !(item.interests || []).includes(interestFilter)) {
        return false;
      }
      if (!q) return true;
      return `${item.name} ${item.brand || ''} ${item.description} ${item.category} ${(item.interests || []).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [
    preparedItems,
    activeCategory,
    recipientFilter,
    interestFilter,
    retailerFilter,
    effectiveMinPrice,
    effectiveMaxPrice,
    searchText,
    sortBy,
    recipientCriteria,
  ]);

  const categoryCounts = useMemo(() => {
    const counts = { All: preparedItems.length };
    for (const cat of SHOPPING_CATEGORIES) {
      if (cat.id === 'All') continue;
      counts[cat.id] = preparedItems.filter(
        (item) =>
          item.category === cat.id ||
          (item.interests || []).includes(cat.id) ||
          (cat.id === 'Toys' && (item.category === 'Toys' || (item.interests || []).includes('Gaming')))
      ).length;
    }
    return counts;
  }, [preparedItems]);

  const hasFilters =
    activeCategory !== 'All' ||
    Boolean(searchText.trim()) ||
    Boolean(recipientFilter) ||
    Boolean(interestFilter) ||
    Boolean(retailerFilter) ||
    minPrice !== '' ||
    maxPrice !== '' ||
    useRecipientBudget;

  const handleReset = () => {
    setActiveCategory('All');
    setSearchText('');
    setRecipientFilter('');
    setInterestFilter('');
    setRetailerFilter('');
    setMinPrice('');
    setMaxPrice('');
    setUseRecipientBudget(false);
    setSortBy('match');
  };

  return (
    <section
      id="all-suggestions"
      aria-labelledby="all-suggestions-heading"
      className="border-t border-white/5 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="scroll-reveal flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-200 uppercase">
              <ShoppingBag className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              <span>Visual Shopping Gallery</span>
            </p>
            <h2
              id="all-suggestions-heading"
              className="mt-4 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
            >
              All Suggestions — What Should I Buy?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse all{' '}
              <strong className="tabular-nums font-semibold text-ivory">
                {preparedItems.length} curated gift ideas
              </strong>{' '}
              organized by category. Click any photograph to enlarge it, compare items side by
              side, or jump straight to official Indian stores. Items are clearly labeled{' '}
              <span className="font-semibold text-gold-200">DEMO</span>,{' '}
              <span className="font-semibold text-sky-200">RETAILER SEARCH</span>, or{' '}
              <span className="font-semibold text-emerald-200">LIVE PRODUCT</span>.
            </p>

            {recipientCriteria && (
              <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-900/25 px-3 py-1.5 text-xs text-emerald-200">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                <span>
                  Preferences active:{' '}
                  <strong>
                    {recipientCriteria.recipientName || recipientCriteria.relationship}, Age{' '}
                    {recipientCriteria.age}
                  </strong>{' '}
                  ({formatINR(recipientCriteria.minBudget)}–{formatINR(recipientCriteria.maxBudget)})
                </span>
                <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 border-l border-emerald-400/25 pl-2.5 text-ivory">
                  <input
                    type="checkbox"
                    checked={useRecipientBudget}
                    onChange={(e) => setUseRecipientBudget(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>Keep within my budget</span>
                </label>
              </div>
            )}
          </div>

          {/* Grid / List View Switch + Sort */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Layout view"
              className="inline-flex rounded-full border border-white/15 bg-navy-950/75 p-1"
            >
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-gold-500 text-navy-950'
                    : 'text-slate-300 hover:text-ivory'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                aria-pressed={viewMode === 'list'}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  viewMode === 'list'
                    ? 'bg-gold-500 text-navy-950'
                    : 'text-slate-300 hover:text-ivory'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
            </div>

            <label className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-navy-950/75 px-3.5 py-1.5 text-xs text-slate-300">
              <ArrowUpDown className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
              <span className="visually-hidden">Sort all suggestions</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-medium text-ivory focus:outline-none"
              >
                {SUGGESTIONS_SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-navy-900">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          className="mt-7 flex gap-2 overflow-x-auto pb-2"
          role="group"
          aria-label="Gift categories"
        >
          {SHOPPING_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                aria-pressed={active}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  active
                    ? 'border-gold-400/70 bg-gold-500/20 text-gold-100 shadow-[0_0_0_1px_rgba(212,175,55,0.2)]'
                    : 'border-white/10 bg-navy-900/70 text-slate-300 hover:border-white/25 hover:text-ivory'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-gold-500/25 text-gold-100' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Magical Search Bar & Collapsible Filters */}
        <div className="magical-search-glow relative mt-5 rounded-2xl border border-gold-400/25 bg-navy-900/80 p-4 transition-shadow">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3">
              <CuteSantaIcon className="hidden h-10 w-10 shrink-0 sm:block" />
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gold-300 transition-transform group-focus-within:scale-110"
                  aria-hidden="true"
                />
                <label htmlFor="all-suggestions-search" className="visually-hidden">
                  Search all suggestions
                </label>
                <input
                  id="all-suggestions-search"
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Find the perfect Christmas gift..."
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-navy-950/85 pr-4 pl-10 text-sm text-ivory placeholder:text-slate-400 transition-colors focus:border-gold-400"
                />
              </div>
              <CutePineTree className="hidden h-10 w-9 shrink-0 lg:block" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                aria-expanded={showFilters}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-ivory transition-colors hover:border-gold-400/40"
              >
                <Filter className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
                <span>{showFilters ? 'Hide Filters' : 'More Filters'}</span>
              </button>

              {hasFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3.5 text-xs font-medium text-gold-200 transition-colors hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Gift keyword quick suggestions */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-gold-300 uppercase">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Try:
            </span>
            {MAGICAL_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchText(term);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize transition-colors ${
                  searchText.toLowerCase() === term
                    ? 'border-gold-400/60 bg-gold-500/20 text-gold-100'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-emerald-400/40 hover:text-ivory'
                }`}
              >
                {term}
              </button>
            ))}
          </div>

          {showFilters && (
            <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label htmlFor="sug-recipient" className="mb-1 block text-[11px] font-medium text-slate-400">
                  Recipient
                </label>
                <select
                  id="sug-recipient"
                  value={recipientFilter}
                  onChange={(e) => setRecipientFilter(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory"
                >
                  <option value="" className="bg-navy-900">Any recipient</option>
                  {RELATIONSHIPS.map((r) => (
                    <option key={r} value={r} className="bg-navy-900">{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sug-interest" className="mb-1 block text-[11px] font-medium text-slate-400">
                  Interest
                </label>
                <select
                  id="sug-interest"
                  value={interestFilter}
                  onChange={(e) => setInterestFilter(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory"
                >
                  <option value="" className="bg-navy-900">Any interest</option>
                  {INTERESTS.map((i) => (
                    <option key={i} value={i} className="bg-navy-900">{i}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sug-retailer" className="mb-1 block text-[11px] font-medium text-slate-400">
                  Source / Retailer
                </label>
                <select
                  id="sug-retailer"
                  value={retailerFilter}
                  onChange={(e) => setRetailerFilter(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory"
                >
                  <option value="" className="bg-navy-900">All sources</option>
                  <option value="demo" className="bg-navy-900">Demo Catalogue</option>
                  {RETAILERS.map((r) => (
                    <option key={r.id} value={r.id} className="bg-navy-900">{r.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sug-min" className="mb-1 block text-[11px] font-medium text-slate-400">
                  Min price (₹)
                </label>
                <input
                  id="sug-min"
                  type="text"
                  inputMode="numeric"
                  disabled={useRecipientBudget}
                  value={effectiveMinPrice}
                  onChange={(e) => setMinPrice(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                  placeholder="Any"
                  className="tabular-nums min-h-[40px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory placeholder:text-slate-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="sug-max" className="mb-1 block text-[11px] font-medium text-slate-400">
                  Max price (₹)
                </label>
                <input
                  id="sug-max"
                  type="text"
                  inputMode="numeric"
                  disabled={useRecipientBudget}
                  value={effectiveMaxPrice}
                  onChange={(e) => setMaxPrice(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
                  placeholder="Any"
                  className="tabular-nums min-h-[40px] w-full rounded-lg border border-white/15 bg-navy-950/75 px-3 text-xs text-ivory placeholder:text-slate-500 disabled:opacity-50"
                />
              </div>
            </div>
          )}

          {/* Retailer Quick Filter Strip */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
            <p className="tabular-nums text-xs text-slate-400">
              Showing <strong className="text-ivory">{filteredItems.length}</strong> of{' '}
              {preparedItems.length} suggestions
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Supported stores:
              </span>
              {RETAILERS.map((store) => (
                <RetailerBadge
                  key={store.id}
                  retailerId={store.id}
                  name={store.shortName}
                  size="xs"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Visual Shopping Grid or List */}
        {filteredItems.length > 0 ? (
          <div
            className={
              viewMode === 'list'
                ? 'mt-8 flex flex-col gap-5'
                : 'mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
            }
          >
            {filteredItems.map((gift, index) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                index={index}
                layout={viewMode}
                isSaved={wishlistIds.has(gift.id)}
                isCompared={compareIds.has(gift.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onZoomImage={onZoomImage}
                variant="result"
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel mt-8 flex flex-col items-center rounded-3xl px-6 py-12 text-center">
            <CuteSnowman className="mb-3 h-24 w-20" />
            <h3 className="font-display text-2xl font-semibold text-ivory">
              No suggestions match those filters
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Clear one or more filters to browse the full visual shopping gallery again.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold-500 px-6 py-2 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-400"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
