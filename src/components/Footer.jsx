import { Gift } from 'lucide-react';
import { CandyCaneBell, CutePineTree, FairyLightsString } from './FestiveDecorations';

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-navy-950/90 pt-3 pb-16 sm:pb-12">
      {/* Subtle festive fairy lights across the footer top edge */}
      <FairyLightsString className="mb-4 opacity-70" />

      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-3">
          <CutePineTree className="hidden h-12 w-10 shrink-0 sm:block" />
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-400/30 bg-emerald-900/60 sm:hidden">
            <Gift className="h-4 w-4 text-gold-300" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-base font-semibold text-ivory">
              Santa&apos;s Gift <span className="text-gold-400">Finder</span>
            </p>
            <p className="text-xs text-slate-400">
              Independent gift discovery · Direct links to official Indian stores · No affiliate tracking
            </p>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-400">
          <a href="#home" className="transition-colors hover:text-gold-200">
            Home
          </a>
          <a href="#find-gifts" className="transition-colors hover:text-gold-200">
            Find Gifts
          </a>
          <a href="#all-suggestions" className="transition-colors hover:text-gold-200">
            All Suggestions
          </a>
          <a href="#wishlist" className="transition-colors hover:text-gold-200">
            My Wishlist
          </a>
          <a href="#about" className="transition-colors hover:text-gold-200">
            About
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <CandyCaneBell className="hidden h-9 w-9 sm:block" />
          <p className="text-xs text-slate-500">
            Built with React, Vite &amp; Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
