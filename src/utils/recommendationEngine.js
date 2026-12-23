/**
 * Smart Rule-Based Gift Recommendation Engine
 * -------------------------------------------
 * Deterministic, transparent weighted scoring across:
 *   - Interests match:      up to 35 pts
 *   - Age compatibility:    up to 25 pts
 *   - Relationship fit:     up to 15 pts
 *   - Budget sweet spot:    up to 15 pts (hard-filtered by [minBudget, maxBudget] when priced)
 *   - Gift type alignment:  up to 10 pts
 * Total possible score:     100 pts
 *
 * Supports normalized products from:
 *   - LIVE_PRODUCT    (authorized retailer APIs)
 *   - RETAILER_SEARCH (verified store search fallback links)
 *   - DEMO_PRODUCT    (curated local sample catalogue)
 */

import { SOURCE_TYPES, normalizeDemoCatalogue } from '../integrations/productNormalizer.js';

function isAgeStrictlyEligible(gift, age) {
  if (gift.source === SOURCE_TYPES.SEARCH || gift.source === SOURCE_TYPES.LIVE) {
    return true;
  }
  if (age < 13 && gift.minAge >= 18) return false;
  if (age >= 18 && gift.maxAge <= 14) return false;
  if (age >= 21 && gift.maxAge <= 16) return false;
  return age >= gift.minAge - 3 && age <= gift.maxAge + 5;
}

function computeBudgetScore(price, minBudget, maxBudget) {
  if (price === null || typeof price !== 'number') {
    // Search links have no verified live price — assign neutral midpoint weight
    return 8;
  }
  const span = maxBudget - minBudget;
  if (span <= 0) return 15;
  if (price < minBudget || price > maxBudget) return 4;
  const midpoint = minBudget + span * 0.55;
  const maxDist = Math.max(midpoint - minBudget, maxBudget - midpoint);
  const closeness = 1 - Math.min(Math.abs(price - midpoint) / (maxDist || 1), 1);
  return Math.round(9 + closeness * 6);
}

function computeAgeScore(gift, age) {
  if (gift.source === SOURCE_TYPES.SEARCH) {
    return { score: 18, status: 'general' };
  }
  if (age >= gift.minAge && age <= gift.maxAge) {
    return { score: 25, status: 'exact' };
  }
  const distance = age < gift.minAge ? gift.minAge - age : age - gift.maxAge;
  if (distance <= 2) return { score: 17, status: 'near' };
  if (distance <= 5) return { score: 9, status: 'acceptable' };
  return { score: 3, status: 'stretch' };
}

function computeInterestScore(gift, selectedInterests) {
  const matchedInterests = (gift.interests || []).filter((item) =>
    selectedInterests.includes(item)
  );
  if (matchedInterests.length === 0) {
    // For live API items, also check keyword presence in title/description/category
    const haystack = `${gift.name} ${gift.description} ${gift.category || ''}`.toLowerCase();
    const keywordMatches = selectedInterests.filter((interest) =>
      haystack.includes(interest.toLowerCase())
    );
    if (keywordMatches.length > 0) {
      return { score: Math.min(30, 18 + keywordMatches.length * 6), matchedInterests: keywordMatches };
    }
    return { score: 0, matchedInterests: [] };
  }
  const coverageRatio =
    matchedInterests.length /
    Math.min(selectedInterests.length, Math.max(gift.interests.length, 1));
  const multiMatchBonus = Math.min((matchedInterests.length - 1) * 5, 10);
  const score = Math.min(35, Math.round(coverageRatio * 27 + multiMatchBonus));
  return { score, matchedInterests };
}

function computeRelationshipScore(gift, relationship) {
  if ((gift.relationships || []).includes(relationship)) {
    return { score: 15, exact: true };
  }
  if ((gift.relationships || []).includes('Other')) {
    return { score: 7, exact: false };
  }
  return { score: 2, exact: false };
}

function computeGiftTypeScore(gift, giftType) {
  if (gift.giftType === giftType) {
    return { score: 10, level: 'exact' };
  }
  if (gift.secondaryTypes?.includes(giftType)) {
    return { score: 6, level: 'secondary' };
  }
  return { score: 2, level: 'other' };
}

function buildReasons({
  gift,
  criteria,
  matchedInterests,
  ageResult,
  relResult,
  typeResult,
}) {
  const reasons = [];

  if (matchedInterests.length > 0) {
    reasons.push(
      `Matches ${matchedInterests.join(' & ')} interest${matchedInterests.length > 1 ? 's' : ''}`
    );
  } else if (gift.category) {
    reasons.push(`Related pick in ${gift.category}`);
  }

  if (gift.source === SOURCE_TYPES.SEARCH) {
    reasons.push(`Verified ${gift.retailerName} search for your preferences`);
  } else if (gift.source === SOURCE_TYPES.LIVE) {
    reasons.push(`Live listing from ${gift.retailerName}`);
  }

  if (relResult.exact) {
    reasons.push(`Suited for a ${criteria.relationship}`);
  }

  if (ageResult.status === 'exact') {
    reasons.push(`Age-appropriate (${gift.minAge}–${gift.maxAge} yrs)`);
  } else if (ageResult.status === 'near') {
    reasons.push(`Close fit for age ${criteria.age}`);
  }

  if (typeResult.level === 'exact') {
    reasons.push(`Exact ${criteria.giftType.toLowerCase()} gift style`);
  } else if (typeResult.level === 'secondary') {
    reasons.push(`Also feels ${criteria.giftType.toLowerCase()}`);
  }

  if (typeof gift.price === 'number') {
    const priceRange = criteria.maxBudget - criteria.minBudget;
    if (priceRange > 0 && gift.price <= criteria.minBudget + priceRange * 0.45) {
      reasons.push('Great value within your budget');
    } else if (gift.price >= criteria.minBudget && gift.price <= criteria.maxBudget) {
      reasons.push('Fits cleanly inside your budget');
    }
  } else {
    reasons.push('Open retailer link to confirm live INR price');
  }

  return reasons;
}

export function evaluateProduct(gift, rawCriteria) {
  const age = Number(rawCriteria.age);
  const minBudget = Number(rawCriteria.minBudget);
  const maxBudget = Number(rawCriteria.maxBudget);
  const criteria = {
    recipientName: rawCriteria.recipientName?.trim() || '',
    age,
    relationship: rawCriteria.relationship,
    interests: rawCriteria.interests || [],
    minBudget,
    maxBudget,
    giftType: rawCriteria.giftType,
  };

  const budget = computeBudgetScore(gift.price, minBudget, maxBudget);
  const ageResult = computeAgeScore(gift, age);
  const interestResult = computeInterestScore(gift, criteria.interests);
  const relResult = computeRelationshipScore(gift, criteria.relationship);
  const typeResult = computeGiftTypeScore(gift, criteria.giftType);

  const total = Math.min(
    99,
    budget +
      ageResult.score +
      interestResult.score +
      relResult.score +
      typeResult.score
  );

  const reasons = buildReasons({
    gift,
    criteria,
    matchedInterests: interestResult.matchedInterests,
    ageResult,
    relResult,
    typeResult,
  });

  return {
    ...gift,
    matchScore: total,
    matchedInterests: interestResult.matchedInterests,
    reasons,
    primaryReason: reasons.slice(0, 2).join(' • '),
    scoreBreakdown: {
      interests: { score: interestResult.score, max: 35 },
      age: { score: ageResult.score, max: 25 },
      relationship: { score: relResult.score, max: 15 },
      budget: { score: budget, max: 15 },
      giftType: { score: typeResult.score, max: 10 },
    },
  };
}

export function getRecommendations(rawGifts, rawCriteria) {
  // Ensure existing demo catalogue items are properly normalized & tagged
  const gifts =
    rawGifts.length > 0 && rawGifts[0].source
      ? rawGifts
      : normalizeDemoCatalogue(rawGifts);

  const age = Number(rawCriteria.age);
  const minBudget = Number(rawCriteria.minBudget);
  const maxBudget = Number(rawCriteria.maxBudget);
  const criteria = {
    recipientName: rawCriteria.recipientName?.trim() || '',
    age,
    relationship: rawCriteria.relationship,
    interests: rawCriteria.interests || [],
    minBudget,
    maxBudget,
    giftType: rawCriteria.giftType,
  };

  const eligible = gifts
    .filter((gift) => {
      if (gift.price !== null && (gift.price < minBudget || gift.price > maxBudget)) {
        return false;
      }
      return isAgeStrictlyEligible(gift, age);
    })
    .map((gift) => evaluateProduct(gift, criteria))
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      if (b.matchedInterests.length !== a.matchedInterests.length) {
        return b.matchedInterests.length - a.matchedInterests.length;
      }
      return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
    });

  const strongMatches = eligible.filter(
    (item) => item.matchedInterests.length > 0 || item.matchScore >= 58
  );

  const recommendations = strongMatches.length > 0 ? strongMatches : eligible;

  let nearBudgetHints = [];
  if (recommendations.length === 0) {
    nearBudgetHints = gifts
      .filter((gift) => gift.price !== null && isAgeStrictlyEligible(gift, age))
      .map((gift) => {
        const evaluated = evaluateProduct(gift, criteria);
        const budgetDistance =
          gift.price < minBudget
            ? minBudget - gift.price
            : gift.price > maxBudget
              ? gift.price - maxBudget
              : 0;
        return { ...evaluated, budgetDistance };
      })
      .filter((item) => item.matchedInterests.length > 0)
      .sort((a, b) => a.budgetDistance - b.budgetDistance || b.matchScore - a.matchScore)
      .slice(0, 3);
  }

  return {
    criteria,
    recommendations,
    nearBudgetHints,
  };
}

/**
 * Dynamic multi-store filtering & sorting applied client-side.
 */
export function filterAndSortProducts(items, filters, sortBy = 'match') {
  const {
    retailers = [],
    categories = [],
    recipient = '',
    brand = '',
    minPrice = '',
    maxPrice = '',
    inStockOnly = false,
  } = filters || {};

  const minNum = minPrice === '' ? null : Number(minPrice);
  const maxNum = maxPrice === '' ? null : Number(maxPrice);
  const brandQuery = brand.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (retailers.length > 0 && !retailers.includes(item.retailerId)) {
      return false;
    }
    if (categories.length > 0) {
      const catMatch =
        categories.includes(item.category) ||
        (item.interests || []).some((interest) => categories.includes(interest)) ||
        (categories.includes('Toys') && (item.category === 'Toys' || (item.interests || []).includes('Gaming')));
      if (!catMatch) return false;
    }
    if (recipient && !(item.relationships || []).includes(recipient)) {
      return false;
    }
    if (brandQuery && !(item.brand || '').toLowerCase().includes(brandQuery)) {
      return false;
    }
    if (minNum !== null && Number.isFinite(minNum)) {
      if (item.price === null || item.price < minNum) return false;
    }
    if (maxNum !== null && Number.isFinite(maxNum)) {
      if (item.price === null || item.price > maxNum) return false;
    }
    if (inStockOnly && item.availability !== 'in_stock') {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price_asc') {
      return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER);
    }
    if (sortBy === 'price_desc') {
      return (b.price ?? -1) - (a.price ?? -1);
    }
    if (sortBy === 'retailer') {
      return a.retailerName.localeCompare(b.retailerName) || (b.matchScore ?? 0) - (a.matchScore ?? 0);
    }
    return (b.matchScore ?? 0) - (a.matchScore ?? 0);
  });
}

export function validateGiftForm(values) {
  const errors = {};

  const trimmedAge = String(values.age ?? '').trim();
  const ageNum = Number(trimmedAge);
  if (!trimmedAge || Number.isNaN(ageNum)) {
    errors.age = 'Please enter the recipient’s age.';
  } else if (!Number.isInteger(ageNum) || ageNum < 1 || ageNum > 110) {
    errors.age = 'Enter a whole age between 1 and 110.';
  }

  if (!values.relationship) {
    errors.relationship = 'Select a relationship.';
  }

  if (!Array.isArray(values.interests) || values.interests.length === 0) {
    errors.interests = 'Select at least one interest to personalize matches.';
  }

  const minNum = Number(values.minBudget);
  const maxNum = Number(values.maxBudget);
  if (values.minBudget === '' || Number.isNaN(minNum) || minNum < 0) {
    errors.minBudget = 'Enter a valid minimum budget (₹0 or more).';
  }
  if (values.maxBudget === '' || Number.isNaN(maxNum) || maxNum <= 0) {
    errors.maxBudget = 'Enter a valid maximum budget greater than ₹0.';
  } else if (!Number.isNaN(minNum) && maxNum < minNum) {
    errors.maxBudget = 'Maximum budget must be at least the minimum budget.';
  } else if (maxNum < 300) {
    errors.maxBudget = 'Try a maximum budget of at least ₹300.';
  }

  if (!values.giftType) {
    errors.giftType = 'Choose a preferred gift type.';
  }

  return errors;
}
