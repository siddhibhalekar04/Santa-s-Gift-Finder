import { ArrowUpRight, Heart, Trash2 } from 'lucide-react';
import GiftCard from './GiftCard';
import { formatINR } from '../utils/format';

export default function WishlistSection({
  wishlist,
  onToggleWishlist,
  onClearWishlist,
}) {
  const totalValue = wishlist.reduce((sum, item) => sum + item.price, 0);

  return (
    <section
      id="wishlist"
      aria-labelledby="wishlist-heading"
      className="border-t border-white/5 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-crimson-400/30 bg-crimson-700/20 px-3.5 py-1 text-xs font-semibold tracking-wide text-crimson-200 uppercase">
              <Heart className="h-3.5 w-3.5 fill-crimson-400 text-crimson-400" aria-hidden="true" />
              <span>Saved Locally</span>
            </p>
            <h2
              id="wishlist-heading"
              className="mt-4 font-display text-3xl font-semibold tracking-tight text-ivory sm:text-4xl"
            >
              My Holiday Wishlist
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {wishlist.length > 0 ? (
                <>
                  You&apos;ve saved{' '}
                  <strong className="tabular-nums font-semibold text-ivory">
                    {wishlist.length} gift{wishlist.length === 1 ? '' : 's'}
                  </strong>{' '}
                  estimated at{' '}
                  <strong className="tabular-nums font-semibold text-gold-300">
                    {formatINR(totalValue)}
                  </strong>
                  . Stored safely in your browser.
                </>
              ) : (
                'Bookmark favorite gift ideas as you browse—they stay saved even after refreshing.'
              )}
            </p>
          </div>

          {wishlist.length > 0 && (
            <button
              type="button"
              onClick={onClearWishlist}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 self-start rounded-full border border-white/12 bg-white/5 px-5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-crimson-400/50 hover:bg-crimson-700/20 hover:text-crimson-200 sm:self-auto"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear Wishlist</span>
            </button>
          )}
        </div>

        {wishlist.length > 0 ? (
          <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((gift, index) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                index={index}
                isSaved
                onToggleWishlist={onToggleWishlist}
                variant="wishlist"
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel mt-9 flex flex-col items-center rounded-3xl px-6 py-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-crimson-400/25 bg-crimson-700/15 text-crimson-300">
              <Heart className="h-8 w-8" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-ivory">
              Your wishlist is waiting to be filled
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
              Tap the heart icon on any recommended gift to shortlist it here and compare
              prices in INR before you wrap the perfect surprise.
            </p>
            <a
              href="#find-gifts"
              className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/15 px-6 py-2.5 text-sm font-semibold text-gold-200 transition-colors hover:bg-gold-500/25"
            >
              <span>Discover Gifts</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
