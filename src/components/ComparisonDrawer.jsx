import { useEffect, useRef } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  ExternalLink,
  Gift,
  Scale,
  Trash2,
  X,
} from 'lucide-react';
import ProductImage from './ProductImage';
import RetailerBadge from './RetailerBadge';
import { SOURCE_META, SOURCE_TYPES } from '../integrations/productNormalizer';
import { formatINR, getAvailabilityMeta } from '../utils/format';

export default function ComparisonDrawer({
  items,
  isOpen,
  onClose,
  onRemove,
  onClearAll,
  onZoomImage,
  sortBy,
  onSortChange,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && items.length > 0) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, items.length]);

  // Safari fallback for light dismiss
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

  const sortedItems = [...items].sort((a, b) => {
    if (sortBy === 'price_asc') {
      return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
    }
    if (sortBy === 'price_desc') {
      return (b.price ?? -1) - (a.price ?? -1);
    }
    if (sortBy === 'retailer') {
      return a.retailerName.localeCompare(b.retailerName);
    }
    return (b.matchScore ?? 0) - (a.matchScore ?? 0);
  });

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = '';
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="compare-modal-title"
      onClose={handleClose}
      style={{ maxWidth: 'min(96vw, 68rem)' }}
    >
      <div className="max-h-[88vh] overflow-y-auto rounded-3xl border border-gold-400/30 bg-gradient-to-b from-navy-850 via-navy-900 to-navy-950 shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-navy-900/95 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-gold-400" aria-hidden="true" />
            <div>
              <h1 id="compare-modal-title" className="font-display text-xl font-semibold text-ivory">
                Product Comparison ({items.length}/4)
              </h1>
              <p className="text-xs text-slate-400">
                Compare prices, sources, discounts, and match scores side by side
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-950/70 px-3 py-1.5 text-xs text-slate-300">
              <ArrowUpDown className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
              <span className="visually-hidden">Sort compared products</span>
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                className="bg-transparent text-xs font-medium text-ivory focus:outline-none"
              >
                <option value="match" className="bg-navy-900">Best match</option>
                <option value="price_asc" className="bg-navy-900">Lowest price</option>
                <option value="price_desc" className="bg-navy-900">Highest price</option>
                <option value="retailer" className="bg-navy-900">Retailer A–Z</option>
              </select>
            </label>

            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-crimson-400/50 hover:text-crimson-200"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close comparison dialog"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-ivory"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Honesty Notice */}
        <div className="mx-6 mt-4 flex items-start gap-2.5 rounded-2xl border border-gold-400/25 bg-gold-500/10 px-4 py-3 text-xs text-gold-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
          <p>
            <strong>Notice:</strong> Retailer prices, discounts, and stock availability can
            change at any time. Products from different brands, models, or demo samples are
            listed for side-by-side discovery and may not be identical items.
          </p>
        </div>

        {/* Responsive Comparison Table */}
        <div className="overflow-x-auto p-6">
          <table className="w-full min-w-[640px] border-separate border-spacing-x-3 border-spacing-y-0 text-left text-sm">
            <thead>
              <tr>
                <th scope="col" className="w-36 pb-4 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  Attribute
                </th>
                {sortedItems.map((item) => (
                  <th key={item.id} scope="col" className="w-56 pb-4 align-top">
                    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy-950/75 p-3">
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.name} from comparison`}
                        className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-navy-900/90 text-slate-300 hover:border-crimson-400/60 hover:text-crimson-200"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        source={item.source}
                        category={item.category || 'Gifts'}
                        aspectClass="aspect-[4/3]"
                        className="rounded-xl"
                        onZoom={onZoomImage}
                      />
                      <p className="mt-2.5 line-clamp-2 font-display text-sm font-semibold text-ivory">
                        {item.name}
                      </p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-xs">
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Source Type</th>
                {sortedItems.map((item) => {
                  const meta = SOURCE_META[item.source] || SOURCE_META[SOURCE_TYPES.DEMO];
                  return (
                    <td key={item.id} className="py-3">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide ${meta.className}`}>
                        {meta.label}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Retailer</th>
                {sortedItems.map((item) => (
                  <td key={item.id} className="py-3">
                    <RetailerBadge retailerId={item.retailerId} name={item.retailerName} size="xs" />
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Current Price</th>
                {sortedItems.map((item) => (
                  <td key={item.id} className="tabular-nums py-3 text-sm font-bold text-gold-200">
                    {formatINR(item.price)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Original Price</th>
                {sortedItems.map((item) => (
                  <td key={item.id} className="tabular-nums py-3 text-slate-300">
                    {item.originalPrice ? (
                      <span className="line-through">{formatINR(item.originalPrice)}</span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Verified Discount</th>
                {sortedItems.map((item) => (
                  <td key={item.id} className="tabular-nums py-3">
                    {item.discountPercent ? (
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                        {item.discountPercent}% off
                      </span>
                    ) : (
                      <span className="text-slate-500">Not available</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Availability</th>
                {sortedItems.map((item) => {
                  const avail = getAvailabilityMeta(item.availability);
                  return (
                    <td key={item.id} className="py-3">
                      {avail ? (
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${avail.className}`}>
                          {avail.label}
                        </span>
                      ) : (
                        <span className="text-slate-500">Not verified</span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Key Features / Tags</th>
                {sortedItems.map((item) => (
                  <td key={item.id} className="py-3 text-slate-300">
                    {(item.interests || []).length > 0 ? item.interests.join(', ') : item.category}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Match Score</th>
                {sortedItems.map((item) => (
                  <td key={item.id} className="tabular-nums py-3 font-semibold text-emerald-300">
                    {typeof item.matchScore === 'number' ? `${item.matchScore}%` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="py-3 font-medium text-slate-400">Retailer Link</th>
                {sortedItems.map((item) => {
                  const targetUrl = item.isDirectProductLink ? item.productUrl : item.searchUrl;
                  return (
                    <td key={item.id} className="py-4">
                      {targetUrl ? (
                        <a
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full bg-sky-600/80 px-3 py-1.5 text-xs font-semibold text-ivory transition-colors hover:bg-sky-500"
                        >
                          <span>
                            {item.isDirectProductLink
                              ? `View on ${item.retailerName}`
                              : `Search on ${item.retailerName}`}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <a
                          href={`https://www.amazon.in/s?k=${encodeURIComponent(item.name)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/20"
                        >
                          <span>Search on Amazon</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </dialog>
  );
}
