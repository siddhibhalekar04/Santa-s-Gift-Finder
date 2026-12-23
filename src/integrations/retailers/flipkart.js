import { AVAILABILITY_STATES, SOURCE_TYPES, normalizeProduct } from '../productNormalizer.js';
import { cleanRetailerKeyword } from '../queryGenerator.js';

export const flipkartAdapter = {
  id: 'flipkart',
  name: 'Flipkart',
  shortName: 'Flipkart',
  domain: 'flipkart.com',
  homepageUrl: 'https://www.flipkart.com/',
  accentColor: '#2874F0',
  mode: 'search',
  note: 'Opens official Flipkart search results. No affiliate tracking.',
  bestFor: ['Technology', 'Gaming', 'Fashion', 'Sports', 'Books', 'Home Decor'],

  buildSearchUrl(query) {
    const keyword = cleanRetailerKeyword(query);
    return `https://www.flipkart.com/search?q=${encodeURIComponent(keyword)}`;
  },

  async search({ query, criteria }) {
    const searchUrl = this.buildSearchUrl(query);
    const cleanQuery = query.trim();

    return {
      retailerId: this.id,
      status: 'SEARCH',
      message: 'Verified official Flipkart search link ready.',
      searchUrl,
      products: [
        normalizeProduct({
          id: `search-flipkart-${encodeURIComponent(cleanQuery.toLowerCase())}`,
          name: `Search "${cleanQuery}" on Flipkart`,
          brand: 'Flipkart.com',
          description:
            'Browse matching items directly on Flipkart to compare live prices, delivery timelines, offers, and ratings.',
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
          note: 'Price unavailable — check on Flipkart',
        }),
      ],
    };
  },
};
