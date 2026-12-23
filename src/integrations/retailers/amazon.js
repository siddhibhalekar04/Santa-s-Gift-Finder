import { AVAILABILITY_STATES, SOURCE_TYPES, normalizeProduct } from '../productNormalizer.js';
import { cleanRetailerKeyword } from '../queryGenerator.js';

export const amazonAdapter = {
  id: 'amazon',
  name: 'Amazon India',
  shortName: 'Amazon',
  domain: 'amazon.in',
  homepageUrl: 'https://www.amazon.in/',
  accentColor: '#FF9900',
  mode: 'search',
  note: 'Opens official Amazon India search results. No affiliate tracking.',
  bestFor: ['Technology', 'Gaming', 'Books', 'Home Decor', 'Fitness', 'Beauty', 'Travel'],

  buildSearchUrl(query) {
    const keyword = cleanRetailerKeyword(query);
    return `https://www.amazon.in/s?k=${encodeURIComponent(keyword)}`;
  },

  async search({ query, criteria }) {
    const searchUrl = this.buildSearchUrl(query);
    const cleanQuery = query.trim();

    return {
      retailerId: this.id,
      status: 'SEARCH',
      message: 'Verified official Amazon.in search link ready.',
      searchUrl,
      products: [
        normalizeProduct({
          id: `search-amazon-${encodeURIComponent(cleanQuery.toLowerCase())}`,
          name: `Search "${cleanQuery}" on Amazon India`,
          brand: 'Amazon.in',
          description:
            'Explore matching products directly on Amazon India to view actual prices, customer reviews, delivery dates, and availability.',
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
          note: 'Price unavailable — check on Amazon.in',
        }),
      ],
    };
  },
};
