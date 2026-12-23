import { useEffect, useRef, useState } from 'react';
import { Check, ExternalLink, Gift, Heart, Search, Shuffle, Sparkles, X } from 'lucide-react';
import RetailerBadge from './RetailerBadge';
import { SOURCE_META, SOURCE_TYPES } from '../integrations/productNormalizer';
import { formatINR, getMatchTier } from '../utils/format';

export default function SurpriseModal({
  gift,
  isOpen,
  onClose,
  onPickAnother,
  canPickAnother,
  isSaved,
  onToggleWishlist,
}) {
  const dialogRef = useRef(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [gift?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && gift) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, gift]);

  // Safari fallback for light-dismiss (closedby="any")
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e) => { pressedOutside = outside(e); };
    const onUp = (e) => { if (pressedOutside && outside(e)) dialog.close(); };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const tier = gift ? getMatchTier(gift.matchScore ?? 75) : null;
  const sourceType = gift?.source || SOURCE_TYPES.DEMO;
  const sourceMeta = SOURCE_META[sourceType] || SOURCE_META[SOURCE_TYPES.DEMO];
  const isDirectBuy = sourceType === SOURCE_TYPES.LIVE && Boolean(gift?.productUrl);
  const storeUrl = isDirectBuy
    ? gift?.productUrl
    : gift?.searchUrl || (gift ? `https://www.amazon.in/s?k=${encodeURIComponent(gift.name)}` : null);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="surprise-modal-title"
      onClose={handleCloseEvent}
    >
      {gift && (
        <div className="overflow-hidden rounded-3xl border border-gold-400/35 bg-gradient-to-b from-navy-850 via-navy-900 to-navy-950 shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
          {/* Top bar */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-gold-300 uppercase">
              <Sparkles className="h-4 w-4 text-gold-400" aria-hidden="true" />
              <span>Santa&apos;s Surprise Pick</span>
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close surprise gift preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-ivory"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-0 md:grid-cols-12">
            <div className="relative aspect-[4/3] bg-navy-950 md:col-span-5 md:aspect-auto">
              {imgError || !gift.image ? (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-2 bg-gradient-to-br from-emerald-950 to-navy-950 p-6">
                  <Gift className="h-12 w-12 text-gold-400" aria-hidden="true" />
                  <span className="text-xs text-slate-400">{gift.giftType} Gift</span>
                </div>
              ) : (
                <img
                  src={gift.image}
                  alt={gift.name}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent"
                aria-hidden="true"
              />
              {typeof gift.matchScore === 'number' && (
                <span
                  className={`tabular-nums absolute top-3 left-3 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md ${tier.className}`}
                >
                  {gift.matchScore}% match
                </span>
              )}
            </div>

            <div className="flex flex-col p-6 md:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${sourceMeta.className}`}>
                  {sourceMeta.label}
                </span>
                <RetailerBadge retailerId={gift.retailerId} name={gift.retailerName} size="xs" />
              </div>

              <h1
                id="surprise-modal-title"
                className="mt-3 font-display text-2xl leading-tight font-semibold text-ivory sm:text-[1.7rem]"
              >
                {gift.name}
              </h1>

              <p className="tabular-nums mt-2 text-2xl font-bold text-gold-300">
                {formatINR(gift.price)}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {gift.description}
              </p>

              {Array.isArray(gift.reasons) && gift.reasons.length > 0 && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-navy-950/65 p-3.5">
                  <p className="mb-2 text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                    Why our rules chose this
                  </p>
                  <ul className="space-y-1.5">
                    {gift.reasons.slice(0, 4).map((reason) => (
                      <li key={reason} className="flex items-start gap-2 text-xs text-slate-200">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-2.5">
                {storeUrl && (
                  <a
                    href={storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                      isDirectBuy
                        ? 'bg-emerald-600 text-ivory hover:bg-emerald-500'
                        : 'border border-sky-400/45 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25'
                    }`}
                  >
                    {!isDirectBuy && <Search className="h-4 w-4" aria-hidden="true" />}
                    <span>
                      {isDirectBuy
                        ? `View on ${gift.retailerName}`
                        : gift.searchUrl
                          ? `Search on ${gift.retailerName}`
                          : 'Search on Amazon India'}
                    </span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    autoFocus
                    onClick={() => onToggleWishlist(gift)}
                    aria-pressed={isSaved}
                    className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                      isSaved
                        ? 'border border-crimson-400/50 bg-crimson-600/25 text-crimson-200 hover:bg-crimson-600/35'
                        : 'bg-gradient-to-r from-gold-500 to-gold-400 text-navy-950 hover:from-gold-400 hover:to-gold-300'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isSaved ? 'fill-crimson-400 text-crimson-400' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isSaved ? 'Saved' : 'Save to Wishlist'}</span>
                  </button>

                  {canPickAnother && (
                    <button
                      type="button"
                      onClick={onPickAnother}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2 text-sm font-medium text-ivory transition-colors hover:border-gold-400/40 hover:bg-white/10"
                    >
                      <Shuffle className="h-4 w-4 text-gold-300" aria-hidden="true" />
                      <span>Pick Another</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
