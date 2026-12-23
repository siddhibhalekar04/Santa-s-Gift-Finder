import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Heart } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import GiftFinderForm from './components/GiftFinderForm';
import ResultsSection from './components/ResultsSection';
import WishlistSection from './components/WishlistSection';
import AboutSection from './components/AboutSection';
import SurpriseModal from './components/SurpriseModal';
import Footer from './components/Footer';
import { DEFAULT_FORM_STATE, WISHLIST_STORAGE_KEY } from './data/constants';
import { GIFT_CATALOGUE } from './data/gifts';
import { getRecommendations } from './utils/recommendationEngine';

// Deterministic subtle snowflake configuration (no flicker on re-render)
const SNOWFLAKES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 4.7 + 2) % 98}%`,
  size: `${3 + (i % 3) * 1.5}px`,
  duration: `${13 + (i % 7) * 2.5}s`,
  delay: `${-(i * 1.4) % 16}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 4) * 9)}px`,
}));

function loadInitialWishlist() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Hydrate from canonical catalogue so data stays fresh & valid
    const map = new Map(GIFT_CATALOGUE.map((item) => [item.id, item]));
    return parsed
      .map((entry) => (typeof entry === 'string' ? map.get(entry) : map.get(entry?.id)))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export default function App() {
  const [formValues, setFormValues] = useState(DEFAULT_FORM_STATE);
  const [resultData, setResultData] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [wishlist, setWishlist] = useState(loadInitialWishlist);
  const [surpriseGift, setSurpriseGift] = useState(null);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [activeSection, setActiveSection] = useState('home');
  const [toast, setToast] = useState(null);
  const [scrollToken, setScrollToken] = useState(0);

  const searchTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  // Persist wishlist IDs to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlist.map((item) => item.id))
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [wishlist]);

  // Track visible section for active nav pill
  useEffect(() => {
    const sectionIds = ['home', 'find-gifts', 'wishlist', 'about'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const wishlistIds = useMemo(
    () => new Set(wishlist.map((item) => item.id)),
    [wishlist]
  );

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
  };

  // Scroll smoothly into results after React commits the results section
  useEffect(() => {
    if (scrollToken === 0) return;
    document.getElementById('results')?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
      block: 'start',
    });
  }, [scrollToken]);

  const handleFormSubmit = (values) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    setIsSearching(true);
    setScrollToken((n) => n + 1);

    searchTimerRef.current = setTimeout(() => {
      const output = getRecommendations(GIFT_CATALOGUE, values);
      setResultData(output);
      setIsSearching(false);
    }, 480);
  };

  const handleClearFilters = () => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    setIsSearching(false);
    setFormValues(DEFAULT_FORM_STATE);
    setResultData(null);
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
    const exists = wishlistIds.has(gift.id);
    if (exists) {
      setWishlist((prev) => prev.filter((item) => item.id !== gift.id));
      showToast(`Removed "${gift.name}" from wishlist.`, 'neutral');
    } else {
      const canonical = GIFT_CATALOGUE.find((item) => item.id === gift.id) || gift;
      setWishlist((prev) => [canonical, ...prev]);
      showToast(`Saved "${gift.name}" to your wishlist.`);
    }
  };

  const handleClearWishlist = () => {
    setWishlist([]);
    showToast('Wishlist cleared.', 'neutral');
  };

  const pickRandomGift = (excludeId = null) => {
    const pool = resultData?.recommendations ?? [];
    if (pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const candidates = excludeId ? pool.filter((item) => item.id !== excludeId) : pool;
    const index = Math.floor(Math.random() * candidates.length);
    return candidates[index];
  };

  const handleSurpriseMe = () => {
    const chosen = pickRandomGift(surpriseGift?.id);
    if (!chosen) return;
    setSurpriseGift(chosen);
    setSurpriseOpen(true);
  };

  return (
    <div className={`relative min-h-screen ${snowEnabled ? 'snow-active' : ''}`}>
      {/* Accessible Skip Link */}
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Decorative Ambient Snowfall (toggled via Navbar for WCAG 2.2.2) */}
      <div
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
        aria-hidden="true"
      >
        {SNOWFLAKES.map((flake) => (
          <span
            key={flake.id}
            className="snowflake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              '--snow-drift': flake.drift,
            }}
          />
        ))}
      </div>

      <div className="relative z-20 flex min-h-screen flex-col">
        <Navbar
          wishlistCount={wishlist.length}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((prev) => !prev)}
          activeSection={activeSection}
        />

        <main id="main-content" className="flex-1">
          <Hero catalogueCount={GIFT_CATALOGUE.length} />

          <GiftFinderForm
            values={formValues}
            onChange={handleFieldChange}
            onSubmit={handleFormSubmit}
            onClear={handleClearFilters}
            isSearching={isSearching}
          />

          <ResultsSection
            resultData={resultData}
            isSearching={isSearching}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSurpriseMe={handleSurpriseMe}
            onClearFilters={handleClearFilters}
          />

          <WishlistSection
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            onClearWishlist={handleClearWishlist}
          />

          <AboutSection catalogueCount={GIFT_CATALOGUE.length} />
        </main>

        <Footer />
      </div>

      {/* Surprise Me Accessible Native Modal */}
      <SurpriseModal
        gift={surpriseGift}
        isOpen={surpriseOpen}
        onClose={() => setSurpriseOpen(false)}
        onPickAnother={handleSurpriseMe}
        canPickAnother={(resultData?.recommendations.length ?? 0) > 1}
        isSaved={surpriseGift ? wishlistIds.has(surpriseGift.id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-card-rise fixed right-4 bottom-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border border-gold-400/35 bg-navy-900/95 px-4 py-3 text-xs font-medium text-ivory shadow-[0_18px_40px_rgba(0,0,0,0.5)] backdrop-blur-md sm:right-6 sm:text-sm"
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
