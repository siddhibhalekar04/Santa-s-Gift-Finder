import { useState, useEffect } from 'react';
import { Gift, Heart, Menu, X, Snowflake } from 'lucide-react';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#find-gifts', label: 'Find Gifts' },
  { href: '#all-suggestions', label: 'All Suggestions' },
  { href: '#wishlist', label: 'My Wishlist', hasBadge: true },
  { href: '#about', label: 'About' },
];

export default function Navbar({
  wishlistCount,
  snowEnabled,
  onToggleSnow,
  activeSection,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-navy-950/90 backdrop-blur-md border-b border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.35)]'
          : 'bg-navy-950/55 backdrop-blur-sm border-b border-white/5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          className="group flex items-center gap-3 rounded-xl py-1 pr-2 text-left transition-opacity hover:opacity-95"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/35 bg-gradient-to-br from-emerald-800 via-emerald-900 to-navy-900 shadow-[0_0_24px_rgba(212,175,55,0.18)]">
            <Gift className="h-5 w-5 text-gold-300 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
            <span
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-crimson-500 ring-2 ring-navy-950"
              aria-hidden="true"
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-semibold tracking-tight text-ivory sm:text-xl">
              Santa&apos;s Gift <span className="text-gold-400">Finder</span>
            </span>
            <span className="text-[11px] font-medium tracking-[0.14em] text-slate-400 uppercase">
              Curated Holiday Edition
            </span>
          </span>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const id = link.href.slice(1);
            const isActive = activeSection === id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-gold-200'
                    : 'text-slate-300 hover:bg-white/5 hover:text-ivory'
                }`}
              >
                {link.hasBadge && (
                  <Heart
                    className={`h-4 w-4 ${
                      wishlistCount > 0 ? 'fill-crimson-500 text-crimson-400' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>{link.label}</span>
                {link.hasBadge && wishlistCount > 0 && (
                  <span className="tabular-nums inline-flex min-w-[1.3rem] items-center justify-center rounded-full bg-crimson-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-ivory">
                    {wishlistCount}
                    <span className="visually-hidden"> saved items</span>
                  </span>
                )}
              </a>
            );
          })}

          <div className="mx-2 h-5 w-px bg-white/10" aria-hidden="true" />

          {/* WCAG 2.2.2 Ambient Snow Toggle */}
          <button
            type="button"
            onClick={onToggleSnow}
            aria-label={snowEnabled ? 'Pause falling snow effect' : 'Enable falling snow effect'}
            title={snowEnabled ? 'Pause snow' : 'Play snow'}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              snowEnabled
                ? 'border-gold-400/35 bg-gold-500/10 text-gold-200 hover:bg-gold-500/20'
                : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-ivory'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{snowEnabled ? 'Snow On' : 'Snow Off'}</span>
          </button>
        </nav>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href="#wishlist"
            aria-label={`My Wishlist, ${wishlistCount} saved gifts`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ivory transition-colors hover:bg-white/10"
          >
            <Heart
              className={`h-4 w-4 ${
                wishlistCount > 0 ? 'fill-crimson-500 text-crimson-400' : 'text-slate-300'
              }`}
              aria-hidden="true"
            />
            {wishlistCount > 0 && (
              <span className="tabular-nums absolute -top-1 -right-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-crimson-600 px-1 text-[10px] font-bold text-ivory ring-2 ring-navy-950">
                {wishlistCount}
              </span>
            )}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ivory transition-colors hover:bg-white/10"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile"
          className="border-t border-white/10 bg-navy-950/95 px-4 pt-3 pb-4 backdrop-blur-md md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.slice(1);
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-gold-500/15 text-gold-200 border border-gold-400/25'
                        : 'text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.hasBadge && wishlistCount > 0 && (
                      <span className="tabular-nums rounded-full bg-crimson-600 px-2 py-0.5 text-xs font-semibold text-ivory">
                        {wishlistCount}
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={onToggleSnow}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
          >
            <Snowflake className="h-4 w-4 text-gold-300" aria-hidden="true" />
            <span>{snowEnabled ? 'Pause Falling Snow' : 'Enable Falling Snow'}</span>
          </button>
        </nav>
      )}
    </header>
  );
}
