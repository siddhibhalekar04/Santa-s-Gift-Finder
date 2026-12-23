import { AVAILABILITY_STATES, SOURCE_TYPES, normalizeProduct } from '../productNormalizer.js';
import { cleanRetailerKeyword } from '../queryGenerator.js';

export const blinkitAdapter = {
  id: 'blinkit',
  name: 'Blinkit',
  shortName: 'Blinkit',
  domain: 'blinkit.com',
  homepageUrl: 'https://blinkit.com/',
  accentColor: '#F8CB46',
  mode: 'search',
  note: 'Opens official Blinkit search. Availability depends on your pincode.',
  bestFor: ['Beauty', 'Home Decor', 'Books', 'Art', 'Fitness'],

  buildSearchUrl(query) {
    const keyword = cleanRetailerKeyword(query);
    return `https://blinkit.com/s/?q=${encodeURIComponent(keyword)}`;
  },

  async search({ query, criteria }) {
    const searchUrl = this.buildSearchUrl(query);
    const cleanQuery = query.trim();

    return {
      retailerId: this.id,
      status: 'SEARCH',
      message: 'Verified official Blinkit search link ready.',
      searchUrl,
      products: [
        normalizeProduct({
          id: `search-blinkit-${encodeURIComponent(cleanQuery.toLowerCase())}`,
          name: `Search "${cleanQuery}" on Blinkit`,
          brand: 'Blinkit.com',
          description:
            'Helpful for last-minute gifts delivered quickly in serviceable areas. Set your pincode on Blinkit to see local stock and live prices.',
          price: null,
          originalPrice: null,
          retailerId: this.id,
          retailerName: this.name,
          productUrl: null,
          searchUrl,
          category: criteria.interests?.[0] || 'Gifts',
          interests: criteria.interests || [],
          giftType: criteria.giftType || 'Surprise',
          relationships: [criteria.relationship || 'Other'],
          minAge: 1,
          maxAge: 99,
          availability: AVAILABILITY_STATES.UNKNOWN,
          lastCheckedAt: null,
          source: SOURCE_TYPES.SEARCH,
          searchQuery: cleanQuery,
          note: 'Price unavailable — depends on your pincode',
        }),
      ],
    };
  },
};
