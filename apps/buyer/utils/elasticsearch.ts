import axios from 'axios';
import { ELASTIC_SEARCH_PRODUCT_URL, ELASTIC_SEARCH_FARM_URL } from 'apps/buyer/constants/env';
 
// Create authorization token for Elasticsearch
const getAuthToken = () => {
  return Buffer.from(
    `${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`,
    'utf8'
  ).toString('base64');
};

// Generic Elasticsearch request function
export const elasticSearchRequest = async (
  query: any,
  url: string | undefined = ELASTIC_SEARCH_PRODUCT_URL
) => {
  const token = getAuthToken();

  const config = {
    headers: {
      Authorization: `Basic ${token}`,
      'Content-Type': 'application/json',
    },
  };

  try {
    if (!url) {
      throw new Error('Elasticsearch URL is not defined');
    }
    const response = await axios.post(url, query, config);
    return response.data;
  } catch (error) {
    console.error('Elasticsearch request error:', error);
    throw error;
  }
};

// Autocomplete suggestions using completion suggester
export const getAutocompleteSuggestions = async (query: string) => {
  if (!query || query.length < 3) return { suggestions: [], recentSearches: [] };

  try {
    // Autocomplete now sources product names from the searchProductsElastic GraphQL API
    // instead of hitting Elasticsearch directly. A larger size is fetched so that after the
    // prefix filter below we still have enough to fill the 5-item dropdown.
    const { products } = await searchProducts(query, { size: 10 });

    // Build suggestion objects from product names, removing duplicates by text.
    const uniqueSuggestions = (products || []).reduce((acc: any[], current: any) => {
      const text = current?.name;
      const existing = acc.find((item) => item.text === text);
      if (!existing && text && text.trim()) {
        acc.push({
          text,
          score: current?._score,
          source: current,
          id: current?.id || current?._id,
        });
      }
      return acc;
    }, []);

    // Filter out suggestions that don't start with the search query (case insensitive) so the
    // dropdown's prefix highlight (text.substring(0, query.length)) stays correct.
    const filteredSuggestions = uniqueSuggestions.filter((option: any) => {
      return option.text.toLowerCase().startsWith(query.toLowerCase());
    });

    // Get recent searches from localStorage
    const recentSearches = getRecentSearches(query);

    return {
      suggestions: filteredSuggestions.slice(0, 5),
      recentSearches,
    };
  } catch (error) {
    console.error('Autocomplete error:', error);
    return { suggestions: [], recentSearches: [] };
  }
};

// Recent searches functionality
export const getRecentSearches = (currentQuery: string) => {
  try {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    // Filter out current query and return last 5 searches
    return recentSearches
      .filter((search: string) => search.toLowerCase() !== currentQuery.toLowerCase())
      .slice(0, 5);
  } catch (error) {
    console.error('Error getting recent searches:', error);
    return [];
  }
};

export const addToRecentSearches = (query: string) => {
  if (!query || query.trim().length < 2) return;

  try {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');

    // Remove if already exists and add to beginning
    const filtered = recentSearches.filter((search: string) => search !== query);
    filtered.unshift(query);

    // Keep only last 10 searches
    const updated = filtered.slice(0, 10);

    localStorage.setItem('recentSearches', JSON.stringify(updated));
  } catch (error) {
    console.error('Error adding to recent searches:', error);
  }
};

export const clearRecentSearches = () => {
  try {
    localStorage.removeItem('recentSearches');
  } catch (error) {
    console.error('Error clearing recent searches:', error);
  }
};
 
 
// Map a US state (full name OR 2-letter abbreviation, any case) to its uppercase 2-letter
// code, because the farm index stores `location.state` as codes (e.g. "NY"). Returns
// undefined for anything not recognised as a US state (non-US states are left to other paths).
const US_STATE_TO_CODE: Record<string, string> = {
  'alabama': 'AL', 'al': 'AL', 'alaska': 'AK', 'ak': 'AK', 'arizona': 'AZ', 'az': 'AZ',
  'arkansas': 'AR', 'ar': 'AR', 'california': 'CA', 'ca': 'CA', 'colorado': 'CO', 'co': 'CO',
  'connecticut': 'CT', 'ct': 'CT', 'delaware': 'DE', 'de': 'DE', 'florida': 'FL', 'fl': 'FL',
  'georgia': 'GA', 'ga': 'GA', 'hawaii': 'HI', 'hi': 'HI', 'idaho': 'ID', 'id': 'ID',
  'illinois': 'IL', 'il': 'IL', 'indiana': 'IN', 'in': 'IN', 'iowa': 'IA', 'ia': 'IA',
  'kansas': 'KS', 'ks': 'KS', 'kentucky': 'KY', 'ky': 'KY', 'louisiana': 'LA', 'la': 'LA',
  'maine': 'ME', 'me': 'ME', 'maryland': 'MD', 'md': 'MD', 'massachusetts': 'MA', 'ma': 'MA',
  'michigan': 'MI', 'mi': 'MI', 'minnesota': 'MN', 'mn': 'MN', 'mississippi': 'MS', 'ms': 'MS',
  'missouri': 'MO', 'mo': 'MO', 'montana': 'MT', 'mt': 'MT', 'nebraska': 'NE', 'ne': 'NE',
  'nevada': 'NV', 'nv': 'NV', 'new hampshire': 'NH', 'nh': 'NH', 'new jersey': 'NJ', 'nj': 'NJ',
  'new mexico': 'NM', 'nm': 'NM', 'new york': 'NY', 'ny': 'NY', 'north carolina': 'NC', 'nc': 'NC',
  'north dakota': 'ND', 'nd': 'ND', 'ohio': 'OH', 'oh': 'OH', 'oklahoma': 'OK', 'ok': 'OK',
  'oregon': 'OR', 'or': 'OR', 'pennsylvania': 'PA', 'pa': 'PA', 'rhode island': 'RI', 'ri': 'RI',
  'south carolina': 'SC', 'sc': 'SC', 'south dakota': 'SD', 'sd': 'SD', 'tennessee': 'TN', 'tn': 'TN',
  'texas': 'TX', 'tx': 'TX', 'utah': 'UT', 'ut': 'UT', 'vermont': 'VT', 'vt': 'VT',
  'virginia': 'VA', 'va': 'VA', 'washington': 'WA', 'wa': 'WA', 'west virginia': 'WV', 'wv': 'WV',
  'wisconsin': 'WI', 'wi': 'WI', 'wyoming': 'WY', 'wy': 'WY',
  'district of columbia': 'DC', 'washington dc': 'DC', 'dc': 'DC',
};

export const mapStateToCode = (value: string): string | undefined => {
  if (!value) return undefined;
  return US_STATE_TO_CODE[String(value).trim().toLowerCase()];
};

// Build product search DSL. AI search has stricter eligibility than the legacy search:
// a curated keyword can boost a named product, but cannot admit a differently named one.
export const buildProductSearchQuery = (searchQuery: string, filters: any = {}) => {
  const searchTerms: any[] = [];
  const filterTerms: any[] = [];
  const geoBoostTerms: any[] = [];
 
  // Add enhanced search with wildcard and keywords matching
  if (searchQuery && searchQuery.trim()) {
    const strictAiSearch = filters.searchMode === 'ai-strict';
    searchTerms.push(
      strictAiSearch
        ? {
            bool: {
              // Admission requires a TOKEN match: "mango" matches "Mango" / "Tasty Mango" /
              // "Dried Mango" but NOT "Mangosteen" (a substring wildcard would wrongly admit
              // ~29k Mangosteen docs). The wildcard below is demoted to a ranking-only boost.
              must: [
                {
                  bool: {
                    should: [
                      { match_phrase: { name: { query: searchQuery, boost: 40 } } },
                      { match_phrase: { searchableName: { query: searchQuery, boost: 30 } } },
                      {
                        multi_match: {
                          query: searchQuery,
                          fields: ['name^8', 'searchableName^6'],
                          operator: 'and',
                          fuzziness: 'AUTO',
                          prefix_length: 1,
                          boost: 10,
                        },
                      },
                    ],
                    minimum_should_match: 1,
                  },
                },
              ],
              // Ranking only (does not admit on its own): exact-substring names rank higher.
              should: [
                {
                  wildcard: {
                    name: {
                      value: `*${searchQuery.toLowerCase()}*`,
                      case_insensitive: true,
                      boost: 5,
                    },
                  },
                },
              ],
            },
          }
        : {
            bool: {
              should: [
                // Exact phrase match ranks highest (e.g. "mango" in "Tasty Mango").
                { match_phrase: { name: { query: searchQuery, boost: 20 } } },
                // Stemmed/fuzzy match so plural<->singular and minor typos still hit
                // (e.g. "mangoes" -> "Mango"). fuzziness AUTO gives edit distance 2 for
                // terms of 6+ chars, which a fixed fuzziness of 1 missed.
                {
                  multi_match: {
                    query: searchQuery,
                    fields: ['name^3', 'searchableName^2'],
                    operator: 'and',
                    fuzziness: 'AUTO',
                    prefix_length: 1,
                    boost: 5,
                  },
                },
                // Substring wildcard kept, but de-boosted so it no longer dominates _score.
                {
                  bool: {
                    must: [{ wildcard: { name: `*${searchQuery.toLowerCase()}*` } }],
                    must_not: [{ term: { isSellerSuspended: true } }],
                    boost: 10,
                  },
                },
                { match: { keywords: { query: searchQuery, operator: 'or', boost: 1 } } },
                { match: { description: { query: searchQuery, operator: 'or', boost: 0.5 } } },
                {
                  match: {
                    searchableName: {
                      query: searchQuery,
                      fuzziness: 'AUTO',
                      prefix_length: 1,
                      operator: 'and',
                      boost: 0.5,
                    },
                  },
                },
              ],
              minimum_should_match: 1,
            },
          }
    );
  }

  // Add filters
  const minPrice = filters.minPrice !== undefined && filters.minPrice !== '' ? parseFloat(String(filters.minPrice)) : undefined;
  const maxPrice = filters.maxPrice !== undefined && filters.maxPrice !== '' ? parseFloat(String(filters.maxPrice)) : undefined;
  if ((minPrice !== undefined && !isNaN(minPrice)) || (maxPrice !== undefined && !isNaN(maxPrice))) {
    filterTerms.push({
      bool: {
        should: [
          {
            range: {
              discountedPrice: {
                ...(minPrice !== undefined && !isNaN(minPrice) && { gte: minPrice }),
                ...(maxPrice !== undefined && !isNaN(maxPrice) && { lte: maxPrice }),
              },
            },
          },
          {
            range: {
              price: {
                ...(minPrice !== undefined && !isNaN(minPrice) && { gte: minPrice }),
                ...(maxPrice !== undefined && !isNaN(maxPrice) && { lte: maxPrice }),
              },
            },
          },
        ],
        minimum_should_match: 1,
      },
    });
  }

  if (filters.minOrder && filters.minOrder > 0) {
    filterTerms.push({
      range: {
        minQuantity: {
          gte: filters.minOrder,
        }
      }
    });
  }

  if (filters.unitType) {
    const normalizedUnitType = filters.unitType.toLowerCase();
    filterTerms.push(
      normalizedUnitType === "liters" || normalizedUnitType === "litres"
        ? {
            bool: {
              should: [
                { term: { "unitType": "liters" } },
                { term: { "unitType": "litres" } },
              ],
              minimum_should_match: 1,
            },
          }
        : normalizedUnitType === "head" || normalizedUnitType === "heads"
        ? {
            bool: {
              should: [
                { term: { "unitType": "head" } },
                { term: { "unitType": "heads" } },
              ],
              minimum_should_match: 1,
            },
          }
        : { term: { "unitType": filters.unitType } }
    );
  }

  if (filters.averageRating && filters.averageRating > 0) {
    filterTerms.push({
      term: {
        averageRating: filters.averageRating,
      }
    });
  }

  if (filters.countries && filters.countries.length > 0) {
    filterTerms.push({
      terms: {
        country: filters.countries,
      }
    });
  }

  // Hard geo filter from the product↔farm join: when the keyword-narrowed farm lookup has
  // resolved the exact farms in the requested state/city, restrict products to them. (state/
  // city live only on the farm index; see resolveGeoFarmIds + searchProducts.)
  if (filters.farmIds && filters.farmIds.length > 0) {
    filterTerms.push({ terms: { farmId: filters.farmIds } });
  }

  // Geo: state/city are applied as ranking BOOSTS (soft), not hard filters. The product
  // index does not currently carry state/city values, so a hard filter would exclude every
  // result. This is forward-compatible: the day state/city are backfilled (or new products
  // are indexed with them), matching products automatically start ranking higher with no
  // further code change. Country stays a hard filter (below) since it IS populated.
  if (filters.states && filters.states.length > 0) {
    geoBoostTerms.push({ terms: { state: filters.states, boost: 8 } });
  }

  if (filters.cities && filters.cities.length > 0) {
    geoBoostTerms.push({ terms: { city: filters.cities, boost: 6 } });
  }
 
  // Add future harvest filter
  if (filters.listingType && filters.listingType !== 'all') {
    filterTerms.push({
      term: {
        isFutureHarvest: filters.listingType === 'future'
      }
    });
  }

  // Add harvest status filter
  if (filters.productType && filters.productType !== 'all') {
    filterTerms.push({
      term: {
        "futureHarvestStatus.status":
          filters.productType === 'harvested' ? 'harvested' : 'pending'
      }
    });
  }

  // Add product category filter
  if (filters.productCategory && filters.productCategory !== 'all') {
    const selectedProductType =
      filters.productCategory === 'agricultural' ? 'Agricultural' : 'Livestock';

    filterTerms.push({
      bool: {
        should: [
          { term: { "productType.keyword": selectedProductType } },
          { term: { "productType": selectedProductType } },
          { term: { "productType": selectedProductType.toLowerCase() } },
          { match_phrase: { productType: selectedProductType } }
        ],
        minimum_should_match: 1,
      },
    });
  }

  // Add supplier feature filters
  if (filters.wtxApprovedFarm === true) {
    filterTerms.push({
      term: {
        wtxApprovedFarm: true
      }
    });
  }

  if (filters.wtxApprovedSeller === true) {
    filterTerms.push({
      term: {
        wtxApprovedSeller: true
      }
    });
  }

  // Build the main query
  // track_total_hits: true so total count is accurate beyond ES default cap of 10,000
  // relevanceSort (AI search only): rank by _score so exact product matches surface first,
  // then fall back to the default createdAt/isRealProduct order. Normal search keeps the
  // legacy date-first ordering untouched.
  const sort = filters.relevanceSort
    ? [
        { _score: { order: "desc" } },
        { createdAt: { order: "desc" } },
        { isRealProduct: { order: "desc", missing: "_last" } },
      ]
    : [
        { createdAt: { order: "desc" } },
        { isRealProduct: { order: "desc", missing: "_last" } },
      ];
  const query: any = {
    from: filters.from || 0,
    size: filters.size || 10,
    track_total_hits: true,
    sort,
  };
  // Combine geo ranking boosts (state/city) with the ai-strict keyword boost into one
  // should clause. No minimum_should_match is set, so these only influence ranking — they
  // never exclude results.
  const shouldClauses: any[] = [...geoBoostTerms];
  if (filters.searchMode === 'ai-strict' && searchQuery.trim()) {
    shouldClauses.push({ match: { keywords: { query: searchQuery, operator: 'or', boost: 1 } } });
  }
 query.query = {
    bool: {
      must: [{ term: { active: true } }, ...searchTerms],
      ...(filterTerms.length > 0 && { filter: filterTerms }),
      ...(filters.searchMode === 'ai-strict' && {
        must_not: [{ term: { isSellerSuspended: true } }],
      }),
      ...(shouldClauses.length > 0 && { should: shouldClauses }),
    },
  };
 
  // Add spell correction suggestions if we have a search query
  if (searchQuery && searchQuery.trim()) {
    query.suggest = {
      "did_you_mean": {
        text: searchQuery,
        term: {
          field: "searchableName",
          suggest_mode: "always"
        }
      }
    };
  }
 
  return query;
};

// Resolve the farm ids that (a) have products matching the current keyword/country/product
// filters and (b) sit in the requested state/city. Narrowing by the product keyword first
// keeps the id set tiny (e.g. mango∩Texas ≈ 2.4k) so it stays well under ES's term limits.
// Returns the id list (possibly empty = hard miss) or null when the geo could not be mapped
// to the farm index (caller then falls back to the standard query).
const FARM_GEO_MAX = 10000;
const resolveGeoFarmIds = async (
  searchQuery: string,
  filters: any
): Promise<string[] | null> => {
  // Step 1: candidate farms = farms behind products matching keyword + country + product
  // filters (state/city are excluded here; they are matched on the farm index in step 2).
  const candidateQuery = buildProductSearchQuery(searchQuery, {
    ...filters,
    states: undefined,
    cities: undefined,
    farmIds: undefined,
  });
  candidateQuery.size = 0;
  delete candidateQuery.suggest;
  candidateQuery.aggs = { farms: { terms: { field: 'farmId', size: 65536 } } };

  let candidateFarmIds: string[] = [];
  try {
    const resp = await elasticSearchRequest(candidateQuery);
    candidateFarmIds = (resp.aggregations?.farms?.buckets || [])
      .map((b: any) => b.key)
      // Drop empty/null farmIds — an empty value makes the farm `ids` query throw.
      .filter((id: any) => id != null && String(id).trim() !== '');
  } catch (error) {
    console.error('Geo join: candidate farm lookup failed:', error);
    return null;
  }
  if (candidateFarmIds.length === 0) return [];

  // Step 2: intersect the candidate farms with the requested geo on the farm index.
  const geoFilter: any[] = [];
  // Farm `location.state` is inconsistent: mostly 2-letter codes ("NY") but some docs store
  // the full name ("New York"). Match BOTH forms so neither is missed.
  const stateValues: string[] = [];
  for (const s of filters.states || []) {
    if (!s) continue;
    stateValues.push(String(s).trim());
    const code = mapStateToCode(s);
    if (code) stateValues.push(code);
  }
  const uniqueStates = Array.from(new Set(stateValues));
  if (uniqueStates.length > 0) {
    geoFilter.push({ terms: { 'location.state': uniqueStates } });
  }
  const cities: string[] = filters.cities || [];
  if (cities.length === 1) {
    geoFilter.push({ match_phrase: { 'location.city': cities[0] } });
  } else if (cities.length > 1) {
    geoFilter.push({
      bool: { should: cities.map((c) => ({ match_phrase: { 'location.city': c } })), minimum_should_match: 1 },
    });
  }
  // Geo present but nothing mappable to the farm index (e.g. a non-US state with no city) —
  // signal the caller to fall back rather than return a bogus empty (hard-miss) set.
  if (geoFilter.length === 0) return null;

  const farmQuery = {
    size: FARM_GEO_MAX,
    _source: ['id'],
    query: { bool: { filter: [{ ids: { values: candidateFarmIds } }, ...geoFilter] } },
  };
  try {
    const resp = await elasticSearchRequest(farmQuery, ELASTIC_SEARCH_FARM_URL);
    return (resp.hits?.hits || [])
      .map((h: any) => h._source?.id || h._id)
      .filter((id: any) => id != null && String(id).trim() !== '');
  } catch (error) {
    console.error('Geo join: farm intersect failed:', error);
    return null;
  }
};

// Product search via GraphQL searchProductsElastic API
export const searchProducts = async (searchQuery: string, filters: any = {}) => {
  const graphqlEndpoint =
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
      : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD;

  const input: any = {
    searchQuery: searchQuery || '',
    size: filters.size || 10,
  };

  // Cursor pagination only activates when the caller opts in by passing `direction`
  // (see cursor-pagination-fe-integration-guide.md). Callers that never paginate
  // (e.g. the new-arrivals widget) keep using `from` and get the old offset behavior.
  if (filters.direction) {
    input.direction = filters.direction;
    input.cursor = filters.cursor ?? null;
  } else {
    input.from = filters.from || 0;
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    input.minPrice = parseFloat(String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    input.maxPrice = parseFloat(String(filters.maxPrice));
  }
  if (filters.minOrder && Number(filters.minOrder) > 0) {
    input.minOrder = Number(filters.minOrder);
  }
  if (filters.unitType) {
    input.unitType = filters.unitType;
  }
  if (filters.averageRating && Number(filters.averageRating) > 0) {
    input.averageRating = Number(filters.averageRating);
  }
  // Location values come from the parse-search-intent response. Always send all three as
  // arrays, falling back to null for any field that is missing (per the searchProductsElastic
  // contract, e.g. { countries: ["United States"], states: ["New York"], cities: null }).
  input.countries = filters.countries && filters.countries.length > 0 ? filters.countries : null;
  input.states = filters.states && filters.states.length > 0 ? filters.states : null;
  input.cities = filters.cities && filters.cities.length > 0 ? filters.cities : null;
  if (filters.listingType && filters.listingType !== 'all') {
    input.listingType = filters.listingType;
  }
  if (filters.productType && filters.productType !== 'all') {
    input.productType = filters.productType;
  }
  if (filters.productCategory && filters.productCategory !== 'all') {
    input.productCategory = filters.productCategory;
  }
  if (filters.productCategoryId) {
    input.productCategoryId = filters.productCategoryId;
  }
  if (filters.wtxApprovedFarm === true) {
    input.wtxApprovedFarm = true;
  }
  if (filters.wtxApprovedSeller === true) {
    input.wtxApprovedSeller = true;
  }

  const gqlQuery = `
    query SearchProductsElastic($input: ProductSearchInput!) {
      searchProductsElastic(input: $input) {
        products
        totalHits
        spellCorrection
        suggestions {
          text
          score
          freq
        }
        pageInfo {
          startCursor
          endCursor
          hasNextPage
          hasPreviousPage
        }
      }
    }
  `;

  try {
    const response = await fetch(graphqlEndpoint as string, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': (typeof window !== 'undefined' ? (await import('js-cookie')).default.get('accessToken') : '') || '',
        'IdToken': (typeof window !== 'undefined' ? (await import('js-cookie')).default.get('idToken') : '') || '',
      },
      body: JSON.stringify({
        query: gqlQuery,
        variables: { input },
      }),
    });

    const json = await response.json();

    if (json.errors) {
      console.error('GraphQL errors:', json.errors);
      throw new Error(json.errors[0]?.message || 'GraphQL error');
    }

    const data = json.data?.searchProductsElastic;
    const products = data?.products || [];
    const totalHits = data?.totalHits || 0;
    const spellCorrection = data?.spellCorrection || null;
    const suggestions = data?.suggestions || [];
    const pageInfo = data?.pageInfo || null;

    return {
      products,
      totalHits,
      spellCorrection,
      suggestions,
      pageInfo,
    };
  } catch (error) {
    console.error('Search error:', error);
    throw error;
  }
};

// Debounce utility for search input
export const debounce = (func: (...args: any[]) => void, wait: number) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: any[]) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
