import { RotateCcw, SearchX, Shuffle, Sparkles, SlidersHorizontal } from 'lucide-react';
import GiftCard from './GiftCard';
import { formatINR } from '../utils/format';

export default function ResultsSection({
  resultData,
  isSearching,
  wishlistIds,
  onToggleWishlist,
  onSurpriseMe,
  onClearFilters,
}) {
  if (!resultData && !isSearching) {
    return null;
  }

  const recipientLabel = resultData?.criteria.recipientName
    ? resultData.criteria.recipientName
    : resultData?.criteria.relationship
      ? `your ${resultData.criteria.relationship.toLowerCase()}`
      : 'someone special';

  const count = resultData?.recommendations.length ?? 0;

  return (
    <section
      id="results"
      aria-labelledby="results-heading"
      className="border-t border-white/5 bg-navy-900/45 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Loading Shimmer State */}
        {isSearching && (
          <div role="status" aria-live="polite" className="py-6">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-400/35 bg-gold-500/10">
                <Sparkles className="h-5 w-5 animate-pulse text-gold-300" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-2xl font-semibold text-ivory">
                Checking Santa&apos;s Gift Ledger...
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Scoring catalogue items by interests, age, relationship, budget, and style.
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
                    <div className="mt-4 h-16 animate-pulse rounded-xl bg-white/5" />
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
                  <span>Smart, rule-based recommendations</span>
                </p>
                <h2
                  id="results-heading"
                  tabIndex={-1}
                  className="mt-2 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
                >
                  {count > 0
                    ? `Top Holiday Picks for ${recipientLabel}`
                    : `No Exact Matches Yet for ${recipientLabel}`}
                </h2>
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-2 text-sm text-slate-300 sm:text-base"
                >
                  {count > 0 ? (
                    <>
                      Found{' '}
                      <strong className="tabular-nums font-semibold text-emerald-300">
                        {count} matching gift{count === 1 ? '' : 's'}
                      </strong>{' '}
                      between{' '}
                      <span className="tabular-nums font-medium text-ivory">
                        {formatINR(resultData.criteria.minBudget)}
                      </span>{' '}
                      and{' '}
                      <span className="tabular-nums font-medium text-ivory">
                        {formatINR(resultData.criteria.maxBudget)}
                      </span>
                      , ranked by match score.
                    </>
                  ) : (
                    <>
                      No gifts met your exact budget ({formatINR(resultData.criteria.minBudget)} –{' '}
                      {formatINR(resultData.criteria.maxBudget)}) and age filter (
                      {resultData.criteria.age} yrs). Try widening the range below.
                    </>
                  )}
                </p>

                {/* Active filter summary pills */}
                <ul className="mt-4 flex flex-wrap gap-2 text-xs" aria-label="Active search criteria">
                  <li className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200">
                    Age: <strong className="tabular-nums">{resultData.criteria.age}</strong>
                  </li>
                  <li className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200">
                    {resultData.criteria.relationship}
                  </li>
                  <li className="rounded-full border border-gold-400/25 bg-gold-500/10 px-3 py-1 text-gold-200">
                    {resultData.criteria.giftType}
                  </li>
                  {resultData.criteria.interests.map((interest) => (
                    <li
                      key={interest}
                      className="rounded-full border border-emerald-400/25 bg-emerald-900/40 px-3 py-1 text-emerald-200"
                    >
                      {interest}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {count > 0 && (
                  <button
                    type="button"
                    onClick={onSurpriseMe}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-crimson-600 to-crimson-500 px-6 py-2.5 text-sm font-semibold text-ivory shadow-[0_10px_28px_rgba(200,50,68,0.3)] ring-1 ring-white/15 transition-all duration-200 hover:-translate-y-0.5 hover:from-crimson-500 hover:to-crimson-400"
                  >
                    <Shuffle className="h-4 w-4" aria-hidden="true" />
                    <span>Surprise Me</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClearFilters}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-gold-400/40 hover:bg-white/10 hover:text-ivory"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Clear Filters</span>
                </button>
              </div>
            </div>

            {/* Matching Grid */}
            {count > 0 ? (
              <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {resultData.recommendations.map((gift, index) => (
                  <GiftCard
                    key={gift.id}
                    gift={gift}
                    index={index}
                    isSaved={wishlistIds.has(gift.id)}
                    onToggleWishlist={onToggleWishlist}
                    variant="result"
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="mt-10">
                <div className="glass-panel mx-auto max-w-xl rounded-3xl px-6 py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold-400/25 bg-gold-500/10 text-gold-300">
                    <SearchX className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-ivory">
                    No gifts fit this exact window
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Our catalogue spans ₹999 to ₹11,999. Widening your minimum or maximum budget,
                    or adding another interest, will instantly reveal more tailored matches.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href="#find-gifts"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-400"
                    >
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      <span>Adjust Filters</span>
                    </a>
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-white/10"
                    >
                      <span>Start Fresh</span>
                    </button>
                  </div>
                </div>

                {/* Transparent Near-Budget Hints */}
                {resultData.nearBudgetHints.length > 0 && (
                  <div className="mt-12">
                    <h3 className="mb-5 text-center font-display text-xl font-semibold text-gold-200">
                      Closest Interest Matches Just Outside Your Budget
                    </h3>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {resultData.nearBudgetHints.map((gift, index) => (
                        <GiftCard
                          key={gift.id}
                          gift={gift}
                          index={index}
                          isSaved={wishlistIds.has(gift.id)}
                          onToggleWishlist={onToggleWishlist}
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
