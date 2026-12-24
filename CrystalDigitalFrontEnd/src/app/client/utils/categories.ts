import type { PublicCategory } from "../types/Public";

/**
 * Shared filter-pill logic for the category lists on the home and gallery
 * pages. Both pages used to carry their own hardcoded array of category names,
 * and the two lists had already drifted apart — a category could be offered in
 * the admin but have no pill, and a "Gifts" product could not be filtered at
 * all. The pills are now derived from GET /api/categories, so adding a category
 * in the admin is all it takes for it to appear on the site.
 */

export const ALL_FILTER = "All";

/**
 * Deleting a category in the admin clears the `cat` of every product and gallery
 * item that used it rather than deleting them, so "no category" is a normal
 * state those items can end up in. Without a pill for it, everything
 * uncategorized would be reachable only through "All".
 */
export const UNCATEGORIZED_FILTER = "Uncategorized";

/** Normalized lowercase form used for category config checks. */
export const normalizeCategory = (cat: string) => cat.trim().toLowerCase();

/**
 * Lowercase category names whose ?cat= view may keep its own canonical URL.
 * Empty by default: every new category collapses onto /products automatically,
 * so creating a category can never introduce duplicate SEO URLs.
 */
export const INDEXABLE_CATEGORIES = new Set<string>();

/**
 * The pills to render, in order: All, then every public admin category.
 * Hidden categories and Uncategorized are excluded by the API/this list, but
 * direct ?cat= links still filter.
 */
export function categoryFilters(categories: PublicCategory[]): string[] {
  return [ALL_FILTER, ...categories.map((c) => c.name)];
}

/** Whether an item's `cat` belongs under the given pill. */
export function inCategory(cat: string, filter: string): boolean {
  if (filter === ALL_FILTER) return true;
  if (filter === UNCATEGORIZED_FILTER) return !cat;
  return cat === filter;
}

/** What to show wherever a category is displayed — never an empty tag. */
export const catLabel = (cat: string) => cat || UNCATEGORIZED_FILTER;
