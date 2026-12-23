/**
 * Canonical Product Normalizer & Source Classification
 * ----------------------------------------------------
 * Zero affiliate tracking, zero invented prices or availability.
 * Clearly distinguishes:
 *   - VERIFIED_PRODUCT : Real product data from an authorized public source
 *   - RETAILER_SEARCH  : Verified official store search link (no live price claimed)
 *   - DEMO_PRODUCT     : Curated local gift inspiration for discovery preview
 */

export const SOURCE_TYPES = Object.freeze({
  LIVE: 'LIVE_PRODUCT',
  SEARCH: 'RETAILER_SEARCH',
  DEMO: 'DEMO',
});

export const SOURCE_META = Object.freeze({
  [SOURCE_TYPES.LIVE]: {
    label: 'LIVE PRODUCT',
    shortLabel: 'LIVE PRODUCT',
    description: 'Verified product listing with actual product image and available verified details.',
    className: 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200',
  },
  [SOURCE_TYPES.SEARCH]: {
    label: 'RETAILER SEARCH',
    shortLabel: 'RETAILER SEARCH',
    description: 'A search link to find matching products on the official retailer website.',
    className: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  },
  [SOURCE_TYPES.DEMO]: {
    label: 'DEMO',
    shortLabel: 'DEMO',
    description: 'Sample data used only for demonstration (not a live retailer listing).',
    className: 'border-gold-400/40 bg-gold-500/15 text-gold-200',
  },
});

export const AVAILABILITY_STATES = Object.freeze({
  IN_STOCK: 'in_stock',
  OUT_OF_STOCK: 'out_of_stock',
  LIMITED: 'limited',
  UNKNOWN: 'unknown',
});

export function calculateVerifiedDiscount(price, originalPrice) {
  if (
    typeof price !== 'number' ||
    typeof originalPrice !== 'number' ||
    !Number.isFinite(price) ||
    !Number.isFinite(originalPrice) ||
    price <= 0 ||
    originalPrice <= price
  ) {
    return null;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/**
 * Safely validates external http(s) URLs before storing or rendering.
 */
export function sanitizeExternalUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeProduct(raw) {
  const source = Object.values(SOURCE_TYPES).includes(raw.source)
    ? raw.source
    : SOURCE_TYPES.DEMO;

  const price =
    typeof raw.price === 'number' && Number.isFinite(raw.price) && raw.price > 0
      ? Math.round(raw.price)
      : null;

  const originalPrice =
    typeof raw.originalPrice === 'number' &&
    Number.isFinite(raw.originalPrice) &&
    raw.originalPrice > 0
      ? Math.round(raw.originalPrice)
      : null;

  const discountPercent =
    typeof raw.discountPercent === 'number' && raw.discountPercent > 0
      ? Math.round(raw.discountPercent)
      : calculateVerifiedDiscount(price, originalPrice);

  const productUrl = sanitizeExternalUrl(raw.productUrl);
  const searchUrl = sanitizeExternalUrl(raw.searchUrl);

  return {
    id: String(raw.id),
    name: String(raw.name || 'Untitled Gift').trim(),
    brand: raw.brand ? String(raw.brand).trim() : null,
    description: String(raw.description || '').trim(),
    image: sanitizeExternalUrl(raw.image),
    price,
    originalPrice,
    discountPercent,
    currency: 'INR',
    retailerId: String(raw.retailerId || 'demo'),
    retailerName: String(raw.retailerName || 'Curated Gift Idea'),
    productUrl,
    searchUrl,
    category: raw.category || (Array.isArray(raw.interests) ? raw.interests[0] : 'General'),
    interests: Array.isArray(raw.interests) ? raw.interests : [],
    giftType: raw.giftType || 'Practical',
    secondaryTypes: Array.isArray(raw.secondaryTypes) ? raw.secondaryTypes : [],
    relationships: Array.isArray(raw.relationships) ? raw.relationships : ['Other'],
    minAge: typeof raw.minAge === 'number' ? raw.minAge : 1,
    maxAge: typeof raw.maxAge === 'number' ? raw.maxAge : 99,
    availability: Object.values(AVAILABILITY_STATES).includes(raw.availability)
      ? raw.availability
      : AVAILABILITY_STATES.UNKNOWN,
    lastCheckedAt: raw.lastCheckedAt || null,
    source,
    isDirectProductLink: source === SOURCE_TYPES.LIVE && Boolean(productUrl),
    searchQuery: raw.searchQuery || null,
    note: raw.note || null,
  };
}

export function normalizeDemoCatalogue(gifts) {
  return gifts.map((gift) =>
    normalizeProduct({
      ...gift,
      brand: 'Curated Gift Idea',
      retailerId: 'demo',
      retailerName: 'Demo Catalogue',
      category: gift.category || gift.interests?.[0] || 'General',
      availability: AVAILABILITY_STATES.UNKNOWN,
      lastCheckedAt: null,
      source: SOURCE_TYPES.DEMO,
      productUrl: null,
      searchUrl: null,
    })
  );
}
