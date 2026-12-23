/**
 * Dynamic Search Query Generator
 * ------------------------------
 * Builds relevant, India-ready e-commerce search queries from recipient
 * age, relationship, interests, INR budget, and gift type.
 * Strictly rule-based (no AI claims).
 */

const INTEREST_KEYWORDS = {
  Technology: ['wireless headphones', 'smartwatch', 'bluetooth speaker', 'portable charger', 'smart desk lamp'],
  Gaming: ['gaming mouse', 'mechanical keyboard', 'gaming headset', 'wireless controller', 'gaming accessories'],
  Books: ['bestselling books', 'collector hardcover book', 'reading lamp', 'journal notebook', 'kindle accessories'],
  Fashion: ['winter scarf', 'leather wallet', 'analog watch', 'polarized sunglasses', 'tote bag'],
  Sports: ['running shoes', 'gym duffel bag', 'badminton racket', 'insulated water bottle', 'sports accessories'],
  Art: ['watercolor paint set', 'sketchbook kit', 'clay pottery kit', 'calligraphy set', 'art supplies gift'],
  Music: ['bluetooth speaker', 'wireless earbuds', 'vinyl record player', 'ukulele starter kit', 'studio headphones'],
  Travel: ['passport holder set', 'cabin backpack', 'travel coffee maker', 'neck pillow', 'packing cubes'],
  Fitness: ['yoga mat kit', 'fitness tracker', 'insulated flask', 'resistance bands set', 'massage gun'],
  Beauty: ['skincare gift set', 'perfume gift set', 'lip balm set', 'aromatherapy set', 'grooming kit'],
  'Home Decor': ['scented candle gift set', 'throw blanket', 'table lamp', 'ceramic vase', 'loose leaf tea set'],
};

const GIFT_TYPE_MODIFIERS = {
  Practical: 'best value',
  Creative: 'DIY kit',
  Fun: 'gift',
  Luxury: 'premium gift',
  Educational: 'learning kit',
  Surprise: 'gift box',
};

const AGE_QUALIFIERS = (age) => {
  if (!Number.isFinite(age)) return '';
  if (age <= 6) return 'for toddlers kids';
  if (age <= 12) return 'for kids';
  if (age <= 17) return 'for teens';
  return '';
};

const RELATIONSHIP_HINTS = {
  Mother: 'gift for mom',
  Father: 'gift for dad',
  Partner: 'romantic gift',
  Child: 'kids gift',
  Brother: 'gift for brother',
  Sister: 'gift for sister',
  Friend: 'gift for friend',
  Other: 'christmas gift',
};

function formatBudgetPhrase(maxBudget) {
  const num = Number(maxBudget);
  if (!Number.isFinite(num) || num <= 0) return '';
  return `under ₹${Math.round(num)}`;
}

/**
 * Generates up to 6 clean, deduplicated search queries tailored to the form values.
 */
export function generateSearchQueries(criteria) {
  const age = Number(criteria?.age);
  const interests = Array.isArray(criteria?.interests) ? criteria.interests : [];
  const maxBudget = Number(criteria?.maxBudget);
  const giftType = criteria?.giftType || 'Practical';
  const relationship = criteria?.relationship || 'Friend';

  const budgetPhrase = formatBudgetPhrase(maxBudget);
  const ageQualifier = AGE_QUALIFIERS(age);
  const typeMod = GIFT_TYPE_MODIFIERS[giftType] || '';
  const relHint = RELATIONSHIP_HINTS[relationship] || 'gift';

  const queries = [];
  const seen = new Set();

  const pushQuery = (text) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) return;
    seen.add(key);
    queries.push(clean);
  };

  // 1. Primary interest + budget queries
  interests.forEach((interest, idx) => {
    const terms = INTEREST_KEYWORDS[interest] || [interest.toLowerCase()];
    const primary = terms[0];
    const secondary = terms[1];

    if (idx === 0) {
      pushQuery([primary, ageQualifier, budgetPhrase].filter(Boolean).join(' '));
      if (secondary) {
        pushQuery([secondary, budgetPhrase].filter(Boolean).join(' '));
      }
    } else if (idx < 3) {
      pushQuery([primary, budgetPhrase].filter(Boolean).join(' '));
    }
  });

  // 2. Combined interests / style query
  if (interests.length >= 2) {
    const t1 = (INTEREST_KEYWORDS[interests[0]] || [interests[0].toLowerCase()])[2] || INTEREST_KEYWORDS[interests[0]]?.[0];
    const t2 = (INTEREST_KEYWORDS[interests[1]] || [interests[1].toLowerCase()])[2] || INTEREST_KEYWORDS[interests[1]]?.[0];
    if (t1) pushQuery([t1, typeMod].filter(Boolean).join(' '));
    if (t2) pushQuery([t2, budgetPhrase].filter(Boolean).join(' '));
  } else if (interests.length === 1) {
    const terms = INTEREST_KEYWORDS[interests[0]] || [];
    if (terms[2]) pushQuery(terms[2]);
    if (terms[3]) pushQuery([terms[3], typeMod].filter(Boolean).join(' '));
  }

  // 3. Relationship-focused gift fallback query
  const leadInterest = interests[0] ? interests[0].toLowerCase() : '';
  pushQuery([leadInterest, relHint, budgetPhrase].filter(Boolean).join(' '));

  return queries.slice(0, 6);
}

/**
 * Generates concise search URL slug for path-based retailers like Myntra.
 */
export function slugifyQuery(query) {
  return String(query || '')
    .toLowerCase()
    .replace(/₹/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60) || 'gifts';
}

/**
 * Builds a clean search keyword suitable for retailer query parameters
 * (strips ₹ symbol when retailers handle plain numbers better, keeps readability).
 */
export function cleanRetailerKeyword(query) {
  return String(query || '')
    .replace(/₹\s*/g, 'Rs ')
    .replace(/\s+/g, ' ')
    .trim();
}
