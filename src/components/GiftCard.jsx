import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Heart,
  Info,
  Scale,
  Search,
  Trash2,
} from 'lucide-react';
import ProductImage from './ProductImage';
import RetailerBadge from './RetailerBadge';
import { SOURCE_META, SOURCE_TYPES } from '../integrations/productNormalizer';
import { buildStoreLinksForQuery } from '../integrations/retailerRegistry';
import {
  formatINR,
  formatLastChecked,
  getAvailabilityMeta,
  getMatchTier,
} from '../utils/format';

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
  isCompared = false,
  onToggleWishlist,
  onToggleCompare,
  onZoomImage,
  variant = 'result', // 'result' | 'wishlist' | 'hint'
  layout = 'grid', // 'grid' | 'list'
  index = 0,
}) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const hasScore = typeof gift.matchScore === 'number';
  const tier = hasScore ? getMatchTier(gift.matchScore) : null;
  const sourceType = gift.source || SOURCE_TYPES.DEMO;
  const sourceMeta = SOURCE_META[sourceType] || SOURCE_META[SOURCE_TYPES.DEMO];
  const availabilityMeta = getAvailabilityMeta(gift.availability);
  const lastCheckedLabel = formatLastChecked(gift.lastCheckedAt);
  const breakdownId = `breakdown-${variant}-${layout}-${gift.id}`;

  const isSearchCard = sourceType === SOURCE_TYPES.SEARCH;
  const isVerifiedProduct = sourceType === SOURCE_TYPES.LIVE && Boolean(gift.productUrl);
  const actionUrl = isVerifiedProduct ? gift.productUrl : gift.searchUrl || null;
  const storeQuickLinks =
    sourceType === SOURCE_TYPES.DEMO ? buildStoreLinksForQuery(gift.name) : [];

  const isList = layout === 'list';

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 40, 280)}ms` }}
      className={`animate-card-rise group overflow-hidden rounded-2xl border bg-gradient-to-b from-navy-800/80 to-navy-900/95 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_48px_rgba(0,0,0,0.45)] ${
        isList ? 'flex flex-col sm:flex-row' : 'flex h-full flex-col'
      } ${
        sourceType === SOURCE_TYPES.LIVE
          ? 'border-emerald-400/30 hover:border-emerald-400/60'
          : sourceType === SOURCE_TYPES.SEARCH
            ? 'border-sky-400/20 hover:border-sky-400/45'
            : variant === 'hint'
              ? 'border-gold-400/20 hover:border-gold-400/45'
              : 'border-white/10 hover:border-gold-400/40'
      }`}
    >
      {/* Image Section (consistent aspect ratio, object-contain, click to enlarge) */}
      <div
        className={`relative shrink-0 border-white/10 bg-navy-950 ${
          isList ? 'border-b sm:w-64 sm:border-r sm:border-b-0 md:w-72' : 'border-b'
        }`}
      >
        <ProductImage
          src={gift.image}
          alt={gift.name}
          source={sourceType}
          category={gift.category || gift.interests?.[0] || 'Gifts'}
          aspectClass={isList ? 'aspect-[4/3] sm:h-full sm:min-h-[210px]' : 'aspect-[4/3]'}
          onZoom={onZoomImage}
        />

        {/* Top-left: Match score OR Gift type */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          {hasScore && variant !== 'wishlist' ? (
            <span
              className={`tabular-nums inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${tier.className}`}
            >
              {gift.matchScore}% match
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-gold-400/30 bg-navy-950/85 px-2.5 py-0.5 text-[11px] font-medium text-gold-200 backdrop-blur-md">
              {gift.category || gift.giftType}
            </span>
          )}
        </div>

        {/* Top-right: Compare + Wishlist icon buttons */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(gift)}
              aria-pressed={isCompared}
              aria-label={isCompared ? `Remove ${gift.name} from comparison` : `Add ${gift.name} to comparison`}
              title={isCompared ? 'In comparison' : 'Compare'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
                isCompared
                  ? 'border-gold-400/70 bg-gold-500/25 text-gold-100'
                  : 'border-white/15 bg-navy-950/85 text-slate-200 hover:border-gold-400/50 hover:text-ivory'
              }`}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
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
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
              variant === 'wishlist'
                ? 'border-white/15 bg-navy-950/85 text-slate-200 hover:border-crimson-400/60 hover:bg-crimson-700/85 hover:text-ivory'
                : isSaved
                  ? 'border-crimson-400/60 bg-crimson-600/90 text-ivory'
                  : 'border-white/15 bg-navy-950/85 text-ivory hover:border-gold-400/50'
            }`}
          >
            {variant === 'wishlist' ? (
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Heart className={`h-3.5 w-3.5 ${isSaved ? 'animate-festive-pop fill-current' : ''}`} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Bottom-left: Age tag for demo items */}
        {sourceType === SOURCE_TYPES.DEMO && (
          <span className="tabular-nums pointer-events-none absolute bottom-2.5 left-2.5 rounded-md border border-white/15 bg-navy-950/85 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-md">
            Ages {gift.minAge}–{gift.maxAge}
          </span>
        )}
      </div>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Source Label + Retailer */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${sourceMeta.className}`}
          >
            {sourceMeta.label}
          </span>
          <RetailerBadge
            retailerId={gift.retailerId}
            name={gift.retailerName}
            size="xs"
          />
        </div>

        {/* Title & Price Row */}
        <div className={`flex flex-col gap-2 ${isList ? 'lg:flex-row lg:items-start lg:justify-between' : ''}`}>
          <div className="min-w-0">
            <h3 className="font-display text-base leading-snug font-semibold text-ivory sm:text-lg">
              {gift.name}
            </h3>
            {gift.brand && (
              <p className="mt-0.5 text-xs font-medium text-slate-400">{gift.brand}</p>
            )}
          </div>

          <div className={`flex flex-wrap items-baseline gap-2 ${isList ? 'shrink-0 lg:flex-col lg:items-end lg:gap-0.5' : ''}`}>
            <span
              className={`tabular-nums text-lg font-bold ${
                gift.price !== null ? 'text-gold-300' : 'text-xs font-semibold text-slate-400'
              }`}
            >
              {formatINR(gift.price)}
            </span>
            {gift.originalPrice && gift.discountPercent && (
              <span className="flex items-center gap-1.5 text-[11px]">
                <span className="tabular-nums line-through text-slate-500">
                  {formatINR(gift.originalPrice)}
                </span>
                <span className="tabular-nums rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-300">
                  {gift.discountPercent}% off
                </span>
              </span>
            )}
          </div>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
          {gift.description}
        </p>

        {/* Honest Metadata (only when verified or note) */}
        {(availabilityMeta || lastCheckedLabel || gift.note) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
            {availabilityMeta && (
              <span className={`inline-flex rounded-full border px-2 py-0.5 font-medium ${availabilityMeta.className}`}>
                {availabilityMeta.label}
              </span>
            )}
            {lastCheckedLabel && (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Checked {lastCheckedLabel}
              </span>
            )}
            {!availabilityMeta && !lastCheckedLabel && gift.note && (
              <span className="text-slate-400">{gift.note}</span>
            )}
          </div>
        )}

        {/* Tags */}
        {!isSearchCard && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Categories">
            {(gift.interests || []).slice(0, 3).map((tag) => {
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
        )}

        {/* Why It Matches + Rule Score Breakdown */}
        {hasScore && gift.primaryReason && !isSearchCard && (
          <div className="mt-3.5 rounded-xl border border-white/8 bg-navy-950/60 p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium">
              <span className="flex items-center gap-1.5 text-gold-200">
                <Info className="h-3.5 w-3.5 shrink-0 text-gold-400" aria-hidden="true" />
                <span>Why it matches</span>
              </span>
              <span className="tabular-nums text-slate-400">{tier.label}</span>
            </div>

            <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <div
                className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${tier.barClass}`}
                style={{ width: `${gift.matchScore}%` }}
              />
            </div>

            <p className="text-xs leading-relaxed text-slate-300">{gift.primaryReason}</p>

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

        {/* Store quick-search links for Demo Ideas (all 6 official websites) */}
        {storeQuickLinks.length > 0 && (
          <div className="mt-3.5">
            <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              Find on official stores
            </p>
            <div className="flex flex-wrap gap-1.5">
              {storeQuickLinks.map((store) => (
                <a
                  key={store.id}
                  href={store.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-navy-950/70 px-2 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-sky-400/45 hover:bg-sky-500/15 hover:text-ivory"
                >
                  <span>{store.shortName}</span>
                  <ExternalLink className="h-2.5 w-2.5 text-slate-400" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div
          className={`mt-auto flex gap-2 pt-4 ${
            isList ? 'flex-col sm:flex-row sm:flex-wrap' : 'flex-col'
          }`}
        >
          {isVerifiedProduct && actionUrl ? (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-600 px-4 py-2 text-xs font-semibold text-ivory shadow-[0_8px_20px_rgba(16,185,129,0.2)] transition-all hover:from-emerald-600 hover:to-emerald-500 ${
                isList ? 'sm:flex-1' : 'w-full'
              }`}
            >
              <span>View Product on {gift.retailerName}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : actionUrl ? (
            <a
              href={actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-100 transition-colors hover:border-sky-300/60 hover:bg-sky-500/25 ${
                isList ? 'sm:flex-1' : 'w-full'
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Search on {gift.retailerName}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}

          <div className={`flex gap-2 ${isList ? 'sm:shrink-0' : 'w-full'}`}>
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(gift)}
                aria-pressed={isCompared}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  isCompared
                    ? 'border-gold-400/55 bg-gold-500/20 text-gold-100'
                    : 'border-white/12 bg-white/5 text-slate-200 hover:border-gold-400/40 hover:text-ivory'
                }`}
              >
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isCompared ? 'Compared' : 'Compare'}</span>
              </button>
            )}

            {variant === 'wishlist' ? (
              <button
                type="button"
                onClick={() => onToggleWishlist(gift)}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-crimson-400/50 hover:bg-crimson-700/25 hover:text-crimson-200"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onToggleWishlist(gift)}
                aria-pressed={isSaved}
                className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  isSaved
                    ? 'border-crimson-400/45 bg-crimson-600/20 text-crimson-200 hover:bg-crimson-600/30'
                    : 'border-gold-400/25 bg-gold-500/10 text-gold-200 hover:border-gold-400/55 hover:bg-gold-500/20'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isSaved ? 'animate-festive-pop fill-crimson-400 text-crimson-400' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : 'Wishlist'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
