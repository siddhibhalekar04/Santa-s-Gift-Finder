import { AVAILABILITY_STATES, SOURCE_TYPES, normalizeProduct } from '../productNormalizer.js';
import { cleanRetailerKeyword, slugifyQuery } from '../queryGenerator.js';

export const myntraAdapter = {
  id: 'myntra',
  name: 'Myntra',
  shortName: 'Myntra',
  domain: 'myntra.com',
  homepageUrl: 'https://www.myntra.com/',
  accentColor: '#FF3F6C',
  mode: 'search',
  note: 'Opens official Myntra search results. No affiliate tracking.',
  bestFor: ['Fashion', 'Beauty', 'Sports', 'Travel', 'Home Decor'],

  buildSearchUrl(query) {
    const keyword = cleanRetailerKeyword(query);
    const slug = slugifyQuery(keyword);
    return `https://www.myntra.com/${slug}?rawQuery=${encodeURIComponent(keyword)}`;
  },

  async search({ query, criteria }) {
    const searchUrl = this.buildSearchUrl(query);
    const cleanQuery = query.trim();

    return {
      retailerId: this.id,
      status: 'SEARCH',
      message: 'Verified official Myntra search link ready.',
      searchUrl,
      products: [
        normalizeProduct({
          id: `search-myntra-${encodeURIComponent(cleanQuery.toLowerCase())}`,
          name: `Search "${cleanQuery}" on Myntra`,
          brand: 'Myntra.com',
          description:
            'Browse fashion, accessories, fragrances, and lifestyle gifts directly on Myntra with official size charts and live pricing.',
          price: null,
          originalPrice: null,
          retailerId: this.id,
          retailerName: this.name,
          productUrl: null,
          searchUrl,
          category: criteria.interests?.[0] || 'Fashion',
          interests: criteria.interests || [],
          giftType: criteria.giftType || 'Luxury',
          relationships: [criteria.relationship || 'Other'],
          minAge: 1,
          maxAge: 99,
          availability: AVAILABILITY_STATES.UNKNOWN,
          lastCheckedAt: null,
          source: SOURCE_TYPES.SEARCH,
          searchQuery: cleanQuery,
          note: 'Price unavailable — check on Myntra',
        }),
      ],
    };
  },
};
