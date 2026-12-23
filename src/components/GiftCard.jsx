import { useState } from 'react';
import { ChevronDown, ChevronUp, Gift, Heart, Info, Trash2 } from 'lucide-react';
import { formatINR, getMatchTier } from '../utils/format';

const BREAKDOWN_LABELS = [
  { key: 'interests', label: 'Interests' },
  { key: 'age', label: 'Age fit' },
  { key: 'relationship', label: 'Relationship' },
  { key: 'budget', label: 'Budget fit' },
  { key: 'giftType', label: 'Gift style' },
];

export default function GiftCard({
  gift,
  isSaved,
  onToggleWishlist,
  variant = 'result', // 'result' | 'wishlist' | 'hint'
  index = 0,
}) {
  const [imgError, setImgError] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const hasScore = typeof gift.matchScore === 'number';
  const tier = hasScore ? getMatchTier(gift.matchScore) : null;
  const breakdownId = `breakdown-${variant}-${gift.id}`;

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 55, 360)}ms` }}
      className={`animate-card-rise group flex h-full flex-col overflow-hidden rounded-2xl border bg-gradient-to-b from-navy-800/80 to-navy-900/95 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(0,0,0,0.45)] ${
        variant === 'hint'
          ? 'border-gold-400/20 hover:border-gold-400/45'
          : 'border-white/10 hover:border-gold-400/40'
      }`}
    >
      {/* Image Header */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-navy-950">
        {imgError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-emerald-950 via-navy-900 to-navy-950 p-6 text-center">
            <Gift className="h-10 w-10 text-gold-400/80" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-400">{gift.giftType} Gift</span>
          </div>
        ) : (
          <img
            src={gift.image}
            alt={gift.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}

        {/* Subtle bottom vignette for crisp badge contrast */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/15 to-navy-950/30"
          aria-hidden="true"
        />

        {/* Top-left badge: Match score OR Gift type */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {hasScore && variant !== 'wishlist' ? (
            <span
              className={`tabular-nums inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${tier.className}`}
            >
              <span>{gift.matchScore}% match</span>
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-gold-400/30 bg-navy-950/75 px-3 py-1 text-xs font-medium text-gold-200 backdrop-blur-md">
              {gift.giftType}
            </span>
          )}
        </div>

        {/* Top-right Wishlist / Remove action */}
        <button
          type="button"
          onClick={() => onToggleWishlist(gift)}
          aria-pressed={variant === 'wishlist' ? undefined : isSaved}
          aria-label={
            variant === 'wishlist'
              ? `Remove ${gift.name} from wishlist`
              : isSaved
                ? `Remove ${gift.name} from wishlist`
                : `Save ${gift.name} to wishlist`
          }
          className={`absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 ${
            variant === 'wishlist'
              ? 'border-white/15 bg-navy-950/75 text-slate-200 hover:border-crimson-400/60 hover:bg-crimson-700/80 hover:text-ivory'
              : isSaved
                ? 'border-crimson-400/60 bg-crimson-600/90 text-ivory shadow-[0_6px_18px_rgba(200,50,68,0.4)] hover:bg-crimson-500'
                : 'border-white/15 bg-navy-950/75 text-ivory hover:border-gold-400/50 hover:bg-navy-900'
          }`}
        >
          {variant === 'wishlist' ? (
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Heart
              className={`h-4 w-4 transition-transform duration-200 ${
                isSaved ? 'scale-110 fill-current' : ''
              }`}
              aria-hidden="true"
            />
          )}
        </button>

        {/* Bottom-left Price Tag */}
        <div className="absolute bottom-3 left-3">
          <span className="tabular-nums inline-flex items-center rounded-xl border border-gold-400/35 bg-navy-950/85 px-3 py-1 text-sm font-bold text-gold-200 backdrop-blur-md">
            {formatINR(gift.price)}
          </span>
        </div>

        {/* Bottom-right Age tag */}
        <span className="tabular-nums absolute right-3 bottom-3 rounded-lg border border-white/15 bg-navy-950/75 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
          Ages {gift.minAge}–{gift.maxAge}
        </span>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg leading-snug font-semibold text-ivory">
            {gift.name}
          </h3>
        </div>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
          {gift.description}
        </p>

        {/* Interest tags */}
        <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Categories">
          {gift.interests.slice(0, 3).map((tag) => {
            const isMatched = gift.matchedInterests?.includes(tag);
            return (
              <li
                key={tag}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                  isMatched
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-white/5 text-slate-400'
                }`}
              >
                {tag}
              </li>
            );
          })}
          <li className="rounded-md border border-gold-400/20 bg-gold-500/10 px-2 py-0.5 text-[11px] font-medium text-gold-200">
            {gift.giftType}
          </li>
        </ul>

        {/* Recommendation Reason & Score Bar */}
        {hasScore && gift.primaryReason && (
          <div className="mt-4 rounded-xl border border-white/8 bg-navy-950/60 p-3">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-medium">
              <span className="flex items-center gap-1.5 text-gold-200">
                <Info className="h-3.5 w-3.5 shrink-0 text-gold-400" aria-hidden="true" />
                <span>Why it&apos;s recommended</span>
              </span>
              <span className="tabular-nums text-slate-400">{tier.label}</span>
            </div>

            {/* Subtle score bar */}
            <div
              className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
              aria-hidden="true"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${tier.barClass}`}
                style={{ width: `${gift.matchScore}%` }}
              />
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {gift.primaryReason}
            </p>

            {gift.scoreBreakdown && (
              <>
                <button
                  type="button"
                  onClick={() => setShowBreakdown((prev) => !prev)}
                  aria-expanded={showBreakdown}
                  aria-controls={breakdownId}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
                >
                  <span>{showBreakdown ? 'Hide' : 'View'} rule score</span>
                  {showBreakdown ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>

                {showBreakdown && (
                  <dl
                    id={breakdownId}
                    className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-white/10 pt-2.5 text-[11px]"
                  >
                    {BREAKDOWN_LABELS.map(({ key, label }) => {
                      const entry = gift.scoreBreakdown[key];
                      if (!entry) return null;
                      return (
                        <div key={key} className="flex items-center justify-between gap-2">
                          <dt className="text-slate-400">{label}</dt>
                          <dd className="tabular-nums font-semibold text-ivory">
                            {entry.score}/{entry.max}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </>
            )}
          </div>
        )}

        {/* Footer CTA */}
        <div className="mt-auto pt-4">
          {variant === 'wishlist' ? (
            <button
              type="button"
              onClick={() => onToggleWishlist(gift)}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-crimson-400/50 hover:bg-crimson-700/25 hover:text-crimson-200"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove from Wishlist</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleWishlist(gift)}
              aria-pressed={isSaved}
              className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                isSaved
                  ? 'border-crimson-400/45 bg-crimson-600/20 text-crimson-200 hover:bg-crimson-600/30'
                  : 'border-gold-400/30 bg-gold-500/10 text-gold-200 hover:border-gold-400/60 hover:bg-gold-500/20'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${isSaved ? 'fill-crimson-400 text-crimson-400' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
