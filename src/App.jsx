import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Heart, Scale, X } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FestiveCarousel from './components/FestiveCarousel';
import GiftFinderForm from './components/GiftFinderForm';
import ResultsSection from './components/ResultsSection';
import AllSuggestionsSection from './components/AllSuggestionsSection';
import WishlistSection from './components/WishlistSection';
import AboutSection from './components/AboutSection';
import SurpriseModal from './components/SurpriseModal';
import ComparisonDrawer from './components/ComparisonDrawer';
import ImageLightboxModal from './components/ImageLightboxModal';
import SnowfallLayer from './components/SnowfallLayer';
import FloatingControls from './components/FloatingControls';
import Footer from './components/Footer';
import {
  DEFAULT_FORM_STATE,
  MAX_COMPARE_ITEMS,
  WISHLIST_STORAGE_KEY,
} from './data/constants';
import { GIFT_CATALOGUE } from './data/gifts';
import { normalizeDemoCatalogue, normalizeProduct } from './integrations/productNormalizer';
import { generateSearchQueries } from './integrations/queryGenerator';
import { searchAllRetailers } from './integrations/retailerRegistry';
import {
  evaluateProduct,
  filterAndSortProducts,
  getRecommendations,
} from './utils/recommendationEngine';

const DEFAULT_RESULT_FILTERS = {
  retailers: [],
  categories: [],
  brand: '',
  minPrice: '',
  maxPrice: '',
  inStockOnly: false,
};

const NORMALIZED_DEMO_CATALOGUE = normalizeDemoCatalogue(GIFT_CATALOGUE);

function loadInitialWishlist() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const demoMap = new Map(NORMALIZED_DEMO_CATALOGUE.map((item) => [item.id, item]));
    return parsed
      .map((entry) => {
        if (typeof entry === 'string') return demoMap.get(entry) || null;
        if (entry && typeof entry === 'object' && entry.id) {
          return demoMap.get(entry.id) || normalizeProduct(entry);
        }
        return null;
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export default function App() {
  const [formValues, setFormValues] = useState(DEFAULT_FORM_STATE);
  const [resultData, setResultData] = useState(null);
  const [storeSearchState, setStoreSearchState] = useState(null);
  const [activeKeyword, setActiveKeyword] = useState('');
  const [suggestedQueries, setSuggestedQueries] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [resultFilters, setResultFilters] = useState(DEFAULT_RESULT_FILTERS);
  const [sortBy, setSortBy] = useState('match');
  const [viewMode, setViewMode] = useState('grid');
  const [lightboxImage, setLightboxImage] = useState(null);

  const [wishlist, setWishlist] = useState(loadInitialWishlist);
  const [compareItems, setCompareItems] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const [surpriseGift, setSurpriseGift] = useState(null);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [activeSection, setActiveSection] = useState('home');
  const [toast, setToast] = useState(null);
  const [scrollToken, setScrollToken] = useState(0);

  const toastTimerRef = useRef(null);
  const searchRunIdRef = useRef(0);

  // Persist full normalized wishlist items (supports demo, live, and search links)
  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [wishlist]);

  useEffect(() => {
    const sectionIds = ['home', 'find-gifts', 'all-suggestions', 'wishlist', 'about'];
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const revealEls = document.querySelectorAll('.scroll-reveal');
    if (revealEls.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [resultData]);

  useEffect(() => {
    if (scrollToken === 0) return;
    document.getElementById('results')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  }, [scrollToken]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const wishlistIds = useMemo(() => new Set(wishlist.map((item) => item.id)), [wishlist]);
  const compareIds = useMemo(() => new Set(compareItems.map((item) => item.id)), [compareItems]);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  };

  const runMultiStoreSearch = async ({
    values,
    keyword,
    forceRefresh = false,
    shouldScroll = false,
  }) => {
    const runId = ++searchRunIdRef.current;
    setIsSearching(true);
    if (shouldScroll) setScrollToken((n) => n + 1);

    const queries = generateSearchQueries(values);
    const chosenKeyword = keyword || queries[0] || `${values.interests[0] || 'holiday'} gift`;
    setSuggestedQueries(queries);
    setActiveKeyword(chosenKeyword);

    const demoResults = getRecommendations(NORMALIZED_DEMO_CATALOGUE, values);

    const multiStoreRes = await searchAllRetailers({
      query: chosenKeyword,
      minBudget: Number(values.minBudget) || 0,
      maxBudget: Number(values.maxBudget) || 0,
      criteria: demoResults.criteria,
      forceRefresh,
    });

    if (runId !== searchRunIdRef.current) return;

    const scoredLive = multiStoreRes.liveProducts.map((item) =>
      evaluateProduct(item, demoResults.criteria)
    );
    const scoredFallbacks = multiStoreRes.searchFallbacks.map((item) =>
      evaluateProduct(item, demoResults.criteria)
    );

    setResultData(demoResults);
    setStoreSearchState({
      ...multiStoreRes,
      liveProducts: scoredLive,
      searchFallbacks: scoredFallbacks,
    });
    setIsSearching(false);
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleFormSubmit = (values) => {
    setResultFilters(DEFAULT_RESULT_FILTERS);
    setSortBy('match');
    runMultiStoreSearch({ values, keyword: '', shouldScroll: true });
  };

  const handleKeywordSearch = (keyword) => {
    if (!resultData) return;
    runMultiStoreSearch({
      values: resultData.criteria,
      keyword,
      forceRefresh: false,
      shouldScroll: false,
    });
  };

  const handleRefreshSearch = () => {
    if (!resultData) return;
    runMultiStoreSearch({
      values: resultData.criteria,
      keyword: activeKeyword,
      forceRefresh: true,
      shouldScroll: false,
    });
    showToast('Refreshed retailer results.');
  };

  const handleResultFilterChange = (key, value) => {
    setResultFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetResultFilters = () => {
    setResultFilters(DEFAULT_RESULT_FILTERS);
    setSortBy('match');
  };

  const handleClearAll = () => {
    searchRunIdRef.current += 1;
    setIsSearching(false);
    setFormValues(DEFAULT_FORM_STATE);
    setResultData(null);
    setStoreSearchState(null);
    setActiveKeyword('');
    setSuggestedQueries([]);
    setResultFilters(DEFAULT_RESULT_FILTERS);
    setSortBy('match');
    setSurpriseGift(null);
    setSurpriseOpen(false);
    showToast('Filters cleared — ready for a new search.');
    document.getElementById('find-gifts')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  };

  const handleToggleWishlist = (gift) => {
    if (wishlistIds.has(gift.id)) {
      setWishlist((prev) => prev.filter((item) => item.id !== gift.id));
      showToast(`Removed "${gift.name}" from wishlist.`, 'neutral');
    } else {
      const normalized = gift.source ? gift : normalizeProduct(gift);
      setWishlist((prev) => [normalized, ...prev]);
      showToast(`Saved "${gift.name}" to your wishlist.`);
    }
  };

  const handleClearWishlist = () => {
    setWishlist([]);
    showToast('Wishlist cleared.', 'neutral');
  };

  const handleToggleCompare = (gift) => {
    if (compareIds.has(gift.id)) {
      setCompareItems((prev) => prev.filter((item) => item.id !== gift.id));
      showToast(`Removed "${gift.name}" from comparison.`, 'neutral');
      return;
    }
    if (compareItems.length >= MAX_COMPARE_ITEMS) {
      showToast(`You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`, 'neutral');
      return;
    }
    setCompareItems((prev) => [...prev, gift]);
    showToast(`Added "${gift.name}" to comparison.`);
  };

  const filteredLiveProducts = useMemo(
    () => filterAndSortProducts(storeSearchState?.liveProducts || [], resultFilters, sortBy),
    [storeSearchState?.liveProducts, resultFilters, sortBy]
  );

  const filteredSearchFallbacks = useMemo(
    () => filterAndSortProducts(storeSearchState?.searchFallbacks || [], resultFilters, sortBy),
    [storeSearchState?.searchFallbacks, resultFilters, sortBy]
  );

  const filteredDemoProducts = useMemo(
    () => filterAndSortProducts(resultData?.recommendations || [], resultFilters, sortBy),
    [resultData?.recommendations, resultFilters, sortBy]
  );

  const surprisePool = useMemo(
    () => (filteredLiveProducts.length > 0 ? filteredLiveProducts : filteredDemoProducts),
    [filteredLiveProducts, filteredDemoProducts]
  );

  const handleSurpriseMe = () => {
    if (surprisePool.length === 0) return;
    const candidates =
      surprisePool.length > 1 && surpriseGift
        ? surprisePool.filter((item) => item.id !== surpriseGift.id)
        : surprisePool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    setSurpriseGift(chosen);
    setSurpriseOpen(true);
  };

  return (
    <div className={`relative min-h-screen ${snowEnabled ? 'snow-active' : ''}`}>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <SnowfallLayer />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          wishlistCount={wishlist.length}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((prev) => !prev)}
          activeSection={activeSection}
        />

        <main id="main-content" className="flex-1">
          <Hero catalogueCount={NORMALIZED_DEMO_CATALOGUE.length} />

          <FestiveCarousel />

          <GiftFinderForm
            values={formValues}
            onChange={handleFieldChange}
            onSubmit={handleFormSubmit}
            onClear={handleClearAll}
            isSearching={isSearching}
          />

          <ResultsSection
            resultData={resultData}
            storeSearchState={storeSearchState}
            isSearching={isSearching}
            activeKeyword={activeKeyword}
            suggestedQueries={suggestedQueries}
            filters={resultFilters}
            sortBy={sortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onFilterChange={handleResultFilterChange}
            onSortChange={setSortBy}
            onResetResultFilters={handleResetResultFilters}
            onKeywordSearch={handleKeywordSearch}
            onRefreshSearch={handleRefreshSearch}
            filteredLiveProducts={filteredLiveProducts}
            filteredSearchFallbacks={filteredSearchFallbacks}
            filteredDemoProducts={filteredDemoProducts}
            wishlistIds={wishlistIds}
            compareItems={compareItems}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onZoomImage={setLightboxImage}
            onOpenCompare={() => setCompareOpen(true)}
            onSurpriseMe={handleSurpriseMe}
            onClearAll={handleClearAll}
          />

          <AllSuggestionsSection
            catalogue={NORMALIZED_DEMO_CATALOGUE}
            recipientCriteria={resultData?.criteria || null}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onZoomImage={setLightboxImage}
          />

          <WishlistSection
            wishlist={wishlist}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onZoomImage={setLightboxImage}
            onOpenCompare={() => setCompareOpen(true)}
            onClearWishlist={handleClearWishlist}
          />

          <AboutSection catalogueCount={NORMALIZED_DEMO_CATALOGUE.length} />
        </main>

        <Footer />
      </div>

      {/* Floating Comparison Bar (shows when 1+ products queued) */}
      {compareItems.length > 0 && !compareOpen && (
        <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-gold-400/45 bg-navy-900/95 px-4 py-2.5 shadow-[0_18px_45px_rgba(0,0,0,0.6)] backdrop-blur-md">
          <Scale className="h-4 w-4 text-gold-300" aria-hidden="true" />
          <span className="tabular-nums text-xs font-semibold text-ivory sm:text-sm">
            {compareItems.length}/{MAX_COMPARE_ITEMS} selected
          </span>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="rounded-full bg-gold-500 px-4 py-1.5 text-xs font-bold text-navy-950 transition-colors hover:bg-gold-400"
          >
            Compare Now
          </button>
          <button
            type="button"
            onClick={() => setCompareItems([])}
            aria-label="Clear comparison tray"
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-ivory"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <ComparisonDrawer
        items={compareItems}
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareItems((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => {
          setCompareItems([]);
          setCompareOpen(false);
        }}
        onZoomImage={setLightboxImage}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      <SurpriseModal
        gift={surpriseGift}
        isOpen={surpriseOpen}
        onClose={() => setSurpriseOpen(false)}
        onPickAnother={handleSurpriseMe}
        canPickAnother={surprisePool.length > 1}
        isSaved={surpriseGift ? wishlistIds.has(surpriseGift.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onZoomImage={setLightboxImage}
      />

      <ImageLightboxModal
        imageData={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />

      <FloatingControls
        snowEnabled={snowEnabled}
        onToggleSnow={() => setSnowEnabled((prev) => !prev)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-card-rise fixed right-4 bottom-20 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border border-gold-400/35 bg-navy-900/95 px-4 py-3 text-xs font-medium text-ivory shadow-[0_18px_40px_rgba(0,0,0,0.5)] backdrop-blur-md sm:right-6 sm:bottom-5 sm:text-sm"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : (
            <Heart className="h-4 w-4 shrink-0 text-crimson-400" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
