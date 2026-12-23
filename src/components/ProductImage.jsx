import { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Gamepad2,
  Gift,
  Home,
  ImageOff,
  Laptop,
  Search,
  Shirt,
  Sparkles,
  Watch,
  ZoomIn,
} from 'lucide-react';
import { SOURCE_TYPES } from '../integrations/productNormalizer';

const CATEGORY_ICON_MAP = {
  Technology: Laptop,
  Gaming: Gamepad2,
  Toys: Gamepad2,
  Books: BookOpen,
  Fashion: Shirt,
  Accessories: Watch,
  Beauty: Sparkles,
  'Home Decor': Home,
  Experiences: Compass,
  'Personalized Gifts': Gift,
};

/**
 * Reliable, layout-shift-free product image container.
 * Uses `object-contain` so the complete product stays visible,
 * lazy-loads with a subtle shimmer placeholder, handles broken URLs gracefully,
 * and supports click-to-enlarge when `onZoom` is provided.
 */
export default function ProductImage({
  src,
  alt,
  source = SOURCE_TYPES.DEMO,
  category = 'Gifts',
  aspectClass = 'aspect-[4/3]',
  className = '',
  onZoom,
  priority = false,
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [src]);

  const Icon = CATEGORY_ICON_MAP[category] || (source === SOURCE_TYPES.SEARCH ? Search : Gift);
  const hasImage = Boolean(src) && !failed;
  const isSearchCard = source === SOURCE_TYPES.SEARCH;

  const content = hasImage ? (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-navy-850 via-navy-800 to-navy-900"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-contain p-2 transition-all duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${onZoom ? 'group-hover/img:scale-[1.03]' : ''}`}
      />
      {onZoom && loaded && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-navy-950/85 px-2.5 py-1 text-[10px] font-semibold text-ivory opacity-0 backdrop-blur-md transition-opacity group-hover/img:opacity-100 group-focus-visible/img:opacity-100"
        >
          <ZoomIn className="h-3 w-3 text-gold-300" />
          <span>Enlarge</span>
        </span>
      )}
    </>
  ) : (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy-900 via-navy-850 to-navy-950 p-4 text-center">
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
          isSearchCard
            ? 'border-sky-400/30 bg-sky-500/10 text-sky-300'
            : 'border-white/15 bg-white/5 text-slate-400'
        }`}
      >
        {isSearchCard ? (
          <Icon className="h-6 w-6" aria-hidden="true" />
        ) : (
          <ImageOff className="h-6 w-6" aria-hidden="true" />
        )}
      </span>
      <p className="text-[11px] font-semibold tracking-wide text-slate-300 uppercase">
        {isSearchCard ? `${category} Search` : 'Image unavailable'}
      </p>
      <p className="max-w-[180px] text-[10px] leading-snug text-slate-500">
        {isSearchCard
          ? 'Open the retailer page to view real product photos & prices'
          : 'No verified product photograph available'}
      </p>
    </div>
  );

  const frameClass = `relative w-full overflow-hidden bg-navy-950 ${aspectClass} ${className}`;

  if (onZoom && hasImage) {
    return (
      <button
        type="button"
        onClick={() => onZoom({ src, alt, source, category })}
        aria-label={`Enlarge image for ${alt}`}
        className={`${frameClass} group/img block cursor-zoom-in border-0 p-0 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold-400`}
      >
        {content}
      </button>
    );
  }

  return <div className={frameClass}>{content}</div>;
}
