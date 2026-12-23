import { AVAILABILITY_STATES, SOURCE_TYPES, normalizeProduct } from '../productNormalizer.js';
import { cleanRetailerKeyword } from '../queryGenerator.js';

export const meeshoAdapter = {
  id: 'meesho',
  name: 'Meesho',
  shortName: 'Meesho',
  domain: 'meesho.com',
  homepageUrl: 'https://www.meesho.com/',
  accentColor: '#9F2089',
  mode: 'search',
  note: 'Opens official Meesho search results. No affiliate tracking.',
  bestFor: ['Fashion', 'Home Decor', 'Beauty', 'Art'],

  buildSearchUrl(query) {
    const keyword = cleanRetailerKeyword(query);
    return `https://www.meesho.com/search?q=${encodeURIComponent(keyword)}`;
  },

  async search({ query, criteria }) {
    const searchUrl = this.buildSearchUrl(query);
    const cleanQuery = query.trim();

    return {
      retailerId: this.id,
      status: 'SEARCH',
      message: 'Verified official Meesho search link ready.',
      searchUrl,
      products: [
        normalizeProduct({
          id: `search-meesho-${encodeURIComponent(cleanQuery.toLowerCase())}`,
          name: `Search "${cleanQuery}" on Meesho`,
          brand: 'Meesho.com',
          description:
            'Explore budget-friendly gift finds directly on Meesho. Verify current pricing, delivery timeline, and seller ratings on the website.',
          price: null,
          originalPrice: null,
          retailerId: this.id,
          retailerName: this.name,
          productUrl: null,
          searchUrl,
          category: criteria.interests?.[0] || 'Gifts',
          interests: criteria.interests || [],
          giftType: criteria.giftType || 'Practical',
          relationships: [criteria.relationship || 'Other'],
          minAge: 1,
          maxAge: 99,
          availability: AVAILABILITY_STATES.UNKNOWN,
          lastCheckedAt: null,
          source: SOURCE_TYPES.SEARCH,
          searchQuery: cleanQuery,
          note: 'Price unavailable — check on Meesho',
        }),
      ],
    };
  },
};
