import { AVAILABILITY_STATES, SOURCE_TYPES, normalizeProduct } from '../productNormalizer.js';
import { cleanRetailerKeyword } from '../queryGenerator.js';

export const cromaAdapter = {
  id: 'croma',
  name: 'Croma',
  shortName: 'Croma',
  domain: 'croma.com',
  homepageUrl: 'https://www.croma.com/',
  accentColor: '#12DAA8',
  mode: 'search',
  note: 'Opens official Croma search results. No affiliate tracking.',
  bestFor: ['Technology', 'Gaming', 'Music', 'Fitness'],

  buildSearchUrl(query) {
    const keyword = cleanRetailerKeyword(query);
    return `https://www.croma.com/searchB?q=${encodeURIComponent(keyword)}`;
  },

  async search({ query, criteria }) {
    const searchUrl = this.buildSearchUrl(query);
    const cleanQuery = query.trim();

    return {
      retailerId: this.id,
      status: 'SEARCH',
      message: 'Verified official Croma search link ready.',
      searchUrl,
      products: [
        normalizeProduct({
          id: `search-croma-${encodeURIComponent(cleanQuery.toLowerCase())}`,
          name: `Search "${cleanQuery}" on Croma`,
          brand: 'Croma.com',
          description:
            'Explore genuine electronics, audio gear, gaming peripherals, and smartwatches directly on Croma with store-pickup and warranty options.',
          price: null,
          originalPrice: null,
          retailerId: this.id,
          retailerName: this.name,
          productUrl: null,
          searchUrl,
          category: criteria.interests?.[0] || 'Technology',
          interests: criteria.interests || [],
          giftType: criteria.giftType || 'Practical',
          relationships: [criteria.relationship || 'Other'],
          minAge: 1,
          maxAge: 99,
          availability: AVAILABILITY_STATES.UNKNOWN,
          lastCheckedAt: null,
          source: SOURCE_TYPES.SEARCH,
          searchQuery: cleanQuery,
          note: 'Price unavailable — check on Croma',
        }),
      ],
    };
  },
};
