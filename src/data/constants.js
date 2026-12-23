export const RELATIONSHIPS = [
  'Friend',
  'Mother',
  'Father',
  'Brother',
  'Sister',
  'Partner',
  'Child',
  'Other',
];

export const INTERESTS = [
  'Technology',
  'Gaming',
  'Books',
  'Fashion',
  'Sports',
  'Art',
  'Music',
  'Travel',
  'Fitness',
  'Beauty',
  'Home Decor',
];

export const GIFT_TYPES = [
  {
    value: 'Practical',
    label: 'Practical',
    description: 'Useful everyday essentials built to last.',
  },
  {
    value: 'Creative',
    label: 'Creative',
    description: 'Inspiring tools for makers and dreamers.',
  },
  {
    value: 'Fun',
    label: 'Fun',
    description: 'Playful picks that spark instant smiles.',
  },
  {
    value: 'Luxury',
    label: 'Luxury',
    description: 'Elevated keepsakes with festive indulgence.',
  },
  {
    value: 'Educational',
    label: 'Educational',
    description: 'Smart gifts that teach and enrich.',
  },
  {
    value: 'Surprise',
    label: 'Surprise',
    description: 'Unexpected delights with memorable charm.',
  },
];

export const DEFAULT_FORM_STATE = {
  recipientName: '',
  age: '',
  relationship: 'Friend',
  interests: [],
  minBudget: '500',
  maxBudget: '5000',
  giftType: 'Practical',
};

export const BUDGET_PRESETS = [
  { label: 'Under ₹1,500', min: 300, max: 1500 },
  { label: '₹1,500 – ₹4,000', min: 1500, max: 4000 },
  { label: '₹4,000 – ₹10,000', min: 4000, max: 10000 },
  { label: '₹10,000+', min: 10000, max: 30000 },
];

export const WISHLIST_STORAGE_KEY = 'santas-gift-finder-wishlist-v1';

export const SORT_OPTIONS = [
  { value: 'match', label: 'Best recommendation match' },
  { value: 'price_asc', label: 'Lowest price first' },
  { value: 'price_desc', label: 'Highest price first' },
  { value: 'retailer', label: 'Retailer (A–Z)' },
];

export const SHOPPING_CATEGORIES = [
  { id: 'All', label: 'All Suggestions' },
  { id: 'Technology', label: 'Technology' },
  { id: 'Fashion', label: 'Fashion' },
  { id: 'Accessories', label: 'Accessories' },
  { id: 'Books', label: 'Books' },
  { id: 'Toys', label: 'Toys & Gaming' },
  { id: 'Beauty', label: 'Beauty' },
  { id: 'Home Decor', label: 'Home Décor' },
  { id: 'Experiences', label: 'Experiences' },
  { id: 'Personalized Gifts', label: 'Personalized Gifts' },
];

export const MAX_COMPARE_ITEMS = 4;
