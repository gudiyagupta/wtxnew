import type { ParsedSearchIntent } from 'apps/buyer/components/ai-searchbar/AIFilterChips';
import type { FilterValues } from './FiltersSection';

// The whole search page state is kept in sessionStorage so a round trip to a product
// detail page (and back via the browser Back button, which remounts this route) returns
// the buyer to the exact page they left — same query, filters, results, page and scroll —
// instead of rebuilding a search from the URL, which rewrites the query with the
// AI-parsed product name.
const STORAGE_KEY = 'buyerSearchPageState';
const SCROLL_KEY = 'buyerSearchPageScroll';
const STATE_VERSION = 2;

type StoredPageInfo = {
  startCursor: string | null;
  endCursor: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type SearchPageSnapshot<TProduct> = {
  version: number;
  searchKey: string;
  pageLoadId: string;
  searchValue: string;
  appliedFilters: FilterValues;
  aiIntent: ParsedSearchIntent | null;
  aiSearchKeyword: string | null;
  // null while a search is in flight — the cached page would not match the cursor, so a
  // restore from such a snapshot re-runs the query instead of showing stale results.
  results: TProduct[] | null;
  totalResults: number;
  pageInfo: StoredPageInfo | null;
  cursor: string | null;
  direction: 'NEXT' | 'PREV';
  pageNumber: number;
  zeroResultMode: boolean;
  spellCorrection: string | null;
  showSpellCorrection: boolean;
};

export type SearchPageScroll = {
  searchKey: string;
  contentScrollTop: number;
  windowScrollY: number;
};

// Identifies this document instance; a full page load produces a new one. Every entry
// *into* the search page is a full load (window.location.href), while the product card
// navigates with router.push — so a snapshot carrying the current id can only have come
// from a client-side round trip within this document, i.e. the Back button.
const PAGE_LOAD_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// Covers the case where Back is served as a fresh document instead of a client-side pop.
// Navigation timing is fixed for the document's whole lifetime, so the allowance is
// consumed once — a later in-app push to another search must not revive an old snapshot.
let backForwardRestoreUsed = false;

const isBackForwardNavigation = () => {
  try {
    const [entry] = performance.getEntriesByType(
      'navigation'
    ) as PerformanceNavigationTiming[];
    return entry?.type === 'back_forward';
  } catch {
    return false;
  }
};

// One key per search term so going back to a *different* search never inherits
// another term's filters.
export const getSearchStateKey = (id: string) => id || '__all__';

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isValidFilterValues = (value: unknown): value is FilterValues => {
  if (!value || typeof value !== 'object') return false;
  const filters = value as Record<string, unknown>;
  return (
    typeof filters.minRating === 'string' &&
    typeof filters.minPrice === 'string' &&
    typeof filters.maxPrice === 'string' &&
    typeof filters.minOrder === 'string' &&
    typeof filters.unitType === 'string' &&
    isStringArray(filters.selectedCountries) &&
    isStringArray(filters.selectedStates) &&
    isStringArray(filters.selectedCities) &&
    typeof filters.listingType === 'string' &&
    typeof filters.productType === 'string' &&
    typeof filters.productCategory === 'string' &&
    typeof filters.wtxApprovedSeller === 'boolean' &&
    typeof filters.wtxApprovedFarm === 'boolean'
  );
};

export const saveSearchPageState = <TProduct>(
  snapshot: Omit<SearchPageSnapshot<TProduct>, 'version' | 'pageLoadId'>
) => {
  const stamped = {
    ...snapshot,
    version: STATE_VERSION,
    pageLoadId: PAGE_LOAD_ID,
  };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
  } catch (error) {
    // Most likely the cached result page pushed us over the storage quota. Keep the
    // lightweight part of the state — the restore just re-runs the query for the results.
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...stamped, results: null })
      );
    } catch {
      console.error('Error storing search page state', error);
    }
  }
};

export const readSearchPageState = <TProduct>(
  searchKey: string
): SearchPageSnapshot<TProduct> | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SearchPageSnapshot<TProduct>;
    if (
      !parsed ||
      parsed.version !== STATE_VERSION ||
      parsed.searchKey !== searchKey ||
      typeof parsed.searchValue !== 'string' ||
      !isValidFilterValues(parsed.appliedFilters) ||
      !(parsed.results === null || Array.isArray(parsed.results))
    ) {
      return null;
    }
    // A fresh search always arrives on a new document, so only reuse the snapshot when
    // the buyer came back to it rather than started over.
    if (parsed.pageLoadId !== PAGE_LOAD_ID) {
      if (backForwardRestoreUsed || !isBackForwardNavigation()) return null;
      backForwardRestoreUsed = true;
    }
    return parsed;
  } catch (error) {
    console.error('Error retrieving search page state:', error);
    return null;
  }
};

// Scroll lives under its own key so the (frequent) scroll writes never re-serialize the
// cached result page.
export const saveSearchPageScroll = (scroll: SearchPageScroll) => {
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scroll));
  } catch {
    // Scroll restoration is best-effort; never let it break the page.
  }
};

export const readSearchPageScroll = (searchKey: string): SearchPageScroll | null => {
  try {
    const raw = sessionStorage.getItem(SCROLL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SearchPageScroll;
    if (!parsed || parsed.searchKey !== searchKey) return null;
    return parsed;
  } catch {
    return null;
  }
};
