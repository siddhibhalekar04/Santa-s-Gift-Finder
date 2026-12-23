/**
 * Retailer Registry & Independent Multi-Store Discovery
 * -------------------------------------------------------
 * Pure frontend registry for 6 Indian shopping websites.
 * Zero affiliate registration, zero tracking IDs, zero commission links.
 * New retailers can be plugged in via `src/integrations/retailers/`.
 */

import { amazonAdapter } from './retailers/amazon.js';
import { flipkartAdapter } from './retailers/flipkart.js';
import { meeshoAdapter } from './retailers/meesho.js';
import { blinkitAdapter } from './retailers/blinkit.js';
import { myntraAdapter } from './retailers/myntra.js';
import { cromaAdapter } from './retailers/croma.js';

export const RETAILERS = [
  amazonAdapter,
  flipkartAdapter,
  cromaAdapter,
  myntraAdapter,
  meeshoAdapter,
  blinkitAdapter,
];

const RETAILER_MAP = new Map(RETAILERS.map((r) => [r.id, r]));

export function getRetailerById(id) {
  return RETAILER_MAP.get(id) || null;
}

export function getAllRetailerIds() {
  return RETAILERS.map((r) => r.id);
}

/**
 * Generates direct, verified official search URLs across every retailer
 * for any specific gift title or keyword (zero affiliate params).
 */
export function buildStoreLinksForQuery(query) {
  return RETAILERS.map((retailer) => ({
    id: retailer.id,
    name: retailer.name,
    shortName: retailer.shortName,
    domain: retailer.domain,
    url: retailer.buildSearchUrl(query),
  }));
}

/**
 * Queries all registered retailers using Promise.allSettled for fault isolation.
 * Supports optional verified public feed/API adapters in the future without
 * changing the UI or recommendation engine.
 */
export async function searchAllRetailers({
  query,
  minBudget,
  maxBudget,
  criteria,
  retailerIds = getAllRetailerIds(),
}) {
  const activeAdapters = retailerIds
    .map((id) => RETAILER_MAP.get(id))
    .filter(Boolean);

  const settled = await Promise.allSettled(
    activeAdapters.map((adapter) =>
      adapter.search({ query, minBudget, maxBudget, criteria })
    )
  );

  const liveProducts = [];
  const searchFallbacks = [];
  const storeStatuses = [];

  settled.forEach((outcome, idx) => {
    const adapter = activeAdapters[idx];
    if (outcome.status === 'rejected') {
      storeStatuses.push({
        retailerId: adapter.id,
        retailerName: adapter.name,
        shortName: adapter.shortName,
        status: 'ERROR',
        message: 'Could not generate search link.',
        searchUrl: adapter.buildSearchUrl(query),
        liveCount: 0,
        fallbackCount: 0,
      });
      return;
    }

    const res = outcome.value;
    const isVerified = res.status === 'LIVE';
    const items = Array.isArray(res.products) ? res.products : [];

    if (isVerified) {
      liveProducts.push(...items);
    } else {
      searchFallbacks.push(...items);
    }

    storeStatuses.push({
      retailerId: adapter.id,
      retailerName: adapter.name,
      shortName: adapter.shortName,
      status: res.status,
      message: res.message,
      searchUrl: res.searchUrl || adapter.buildSearchUrl(query),
      liveCount: isVerified ? items.length : 0,
      fallbackCount: !isVerified ? items.length : 0,
    });
  });

  return {
    query,
    liveProducts,
    searchFallbacks,
    storeStatuses,
    fetchedAt: new Date().toISOString(),
  };
}
