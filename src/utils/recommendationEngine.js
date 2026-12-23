/**
 * Smart Rule-Based Gift Recommendation Engine
 * -------------------------------------------
 * Deterministic, transparent weighted scoring across:
 *   - Interests match:      up to 35 pts
 *   - Age compatibility:    up to 25 pts
 *   - Relationship fit:     up to 15 pts
 *   - Budget sweet spot:    up to 15 pts (hard-filtered by [minBudget, maxBudget])
 *   - Gift type alignment:  up to 10 pts
 * Total possible score:     100 pts
 */

function isAgeStrictlyEligible(gift, age) {
  // Prevent wildly inappropriate suggestions (e.g., kids' toys for adults,
  // or adult skincare/tech gear for very young children).
  if (age < 13 && gift.minAge >= 18) return false;
  if (age >= 21 && gift.maxAge <= 12) return false;
  return age >= gift.minAge - 4 && age <= gift.maxAge + 8;
}

function computeBudgetScore(price, minBudget, maxBudget) {
  const span = maxBudget - minBudget;
  if (span <= 0) return 15;
  const midpoint = minBudget + span * 0.55;
  const maxDist = Math.max(midpoint - minBudget, maxBudget - midpoint);
  const closeness = 1 - Math.min(Math.abs(price - midpoint) / (maxDist || 1), 1);
  return Math.round(9 + closeness * 6);
}

function computeAgeScore(gift, age) {
  if (age >= gift.minAge && age <= gift.maxAge) {
    return { score: 25, status: 'exact' };
  }
  const distance = age < gift.minAge ? gift.minAge - age : age - gift.maxAge;
  if (distance <= 2) return { score: 17, status: 'near' };
  if (distance <= 5) return { score: 9, status: 'acceptable' };
  return { score: 3, status: 'stretch' };
}

function computeInterestScore(gift, selectedInterests) {
  const matchedInterests = gift.interests.filter((item) =>
    selectedInterests.includes(item)
  );
  if (matchedInterests.length === 0) {
    return { score: 0, matchedInterests };
  }
  const coverageRatio =
    matchedInterests.length /
    Math.min(selectedInterests.length, gift.interests.length);
  const multiMatchBonus = Math.min((matchedInterests.length - 1) * 5, 10);
  const score = Math.min(35, Math.round(coverageRatio * 27 + multiMatchBonus));
  return { score, matchedInterests };
}

function computeRelationshipScore(gift, relationship) {
  if (gift.relationships.includes(relationship)) {
    return { score: 15, exact: true };
  }
  if (gift.relationships.includes('Other')) {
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
    reasons.push(`Matches ${matchedInterests.join(' & ')} interest${matchedInterests.length > 1 ? 's' : ''}`);
  } else {
    reasons.push(`Popular crossover pick in ${gift.interests[0]}`);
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

  const priceRange = criteria.maxBudget - criteria.minBudget;
  if (priceRange > 0 && gift.price <= criteria.minBudget + priceRange * 0.45) {
    reasons.push('Great value within your budget');
  } else {
    reasons.push('Fits cleanly inside your budget');
  }

  return reasons;
}

export function getRecommendations(gifts, rawCriteria) {
  const age = Number(rawCriteria.age);
  const minBudget = Number(rawCriteria.minBudget);
  const maxBudget = Number(rawCriteria.maxBudget);
  const criteria = {
    recipientName: rawCriteria.recipientName?.trim() || '',
    age,
    relationship: rawCriteria.relationship,
    interests: rawCriteria.interests,
    minBudget,
    maxBudget,
    giftType: rawCriteria.giftType,
  };

  const evaluate = (gift) => {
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

    const primaryReason = reasons.slice(0, 2).join(' • ');

    return {
      ...gift,
      matchScore: total,
      matchedInterests: interestResult.matchedInterests,
      reasons,
      primaryReason,
      scoreBreakdown: {
        interests: { score: interestResult.score, max: 35 },
        age: { score: ageResult.score, max: 25 },
        relationship: { score: relResult.score, max: 15 },
        budget: { score: budget, max: 15 },
        giftType: { score: typeResult.score, max: 10 },
      },
    };
  };

  const eligible = gifts
    .filter(
      (gift) =>
        gift.price >= minBudget &&
        gift.price <= maxBudget &&
        isAgeStrictlyEligible(gift, age)
    )
    .map(evaluate)
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      if (b.matchedInterests.length !== a.matchedInterests.length) {
        return b.matchedInterests.length - a.matchedInterests.length;
      }
      return a.price - b.price;
    });

  // Require at least some relevance when there are enough options;
  // otherwise keep budget+age-eligible picks ranked cleanly so users see honest results.
  const strongMatches = eligible.filter(
    (item) => item.matchedInterests.length > 0 || item.matchScore >= 58
  );

  const recommendations =
    strongMatches.length > 0 ? strongMatches : eligible;

  // Helpful fallback suggestions strictly labeled separately when 0 primary matches exist.
  let nearBudgetHints = [];
  if (recommendations.length === 0) {
    nearBudgetHints = gifts
      .filter((gift) => isAgeStrictlyEligible(gift, age))
      .map((gift) => {
        const evaluated = evaluate(gift);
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
