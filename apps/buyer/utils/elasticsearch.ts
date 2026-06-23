import axios from 'axios';
import { ELASTIC_SEARCH_PRODUCT_URL } from 'apps/buyer/constants/env';
 
// Create authorization token for Elasticsearch
const getAuthToken = () => {
  return Buffer.from(
    `${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`,
    'utf8'
  ).toString('base64');
};
 
// Generic Elasticsearch request function
export const elasticSearchRequest = async (query: any) => {
  const token = getAuthToken();
 
  const config = {
    headers: {
      Authorization: `Basic ${token}`,
      'Content-Type': 'application/json',
    },
  };
 
  try {
    if (!ELASTIC_SEARCH_PRODUCT_URL) {
      throw new Error('ELASTIC_SEARCH_PRODUCT_URL is not defined');
    }
    const response = await axios.post(ELASTIC_SEARCH_PRODUCT_URL, query, config);
    return response.data;
  } catch (error) {
    console.error('Elasticsearch request error:', error);
    throw error;
  }
};
 
// Autocomplete suggestions using completion suggester
export const getAutocompleteSuggestions = async (query: string) => {
  if (!query || query.length < 3) return { suggestions: [], recentSearches: [] };
 
  const autocompleteQuery = {
    suggest: {
      "product-suggest": {
        prefix: query,
        completion: {
          field: "searchableName.suggest",
          skip_duplicates: true,
          size: 5
        }
      }
    }
  };
 
  try {
    const response = await elasticSearchRequest(autocompleteQuery);
    const suggestions = response.suggest?.["product-suggest"]?.[0]?.options || [];
   
    console.log('Raw autocomplete response:', {
      query,
      suggestions: suggestions.map((s: any) => s.text)
    });
   
    // Remove duplicate suggestions based on text and ensure we have valid product names
    const uniqueSuggestions = suggestions.reduce((acc: any[], current: any) => {
      const existing = acc.find(item => item.text === current.text);
      if (!existing && current.text && current.text.trim()) {
        acc.push(current);
      }
      return acc;
    }, []);
 
    // Filter out suggestions that don't start with the search query (case insensitive)
    const filteredSuggestions = uniqueSuggestions.filter((option: any) => {
      return option.text.toLowerCase().startsWith(query.toLowerCase());
    });
 
    console.log('Filtered suggestions:', {
      query,
      filtered: filteredSuggestions.map((s: any) => s.text)
    });
 
    // Get recent searches from localStorage
    const recentSearches = getRecentSearches(query);
 
    return {
      suggestions: filteredSuggestions.slice(0, 5).map((option: any) => ({
        text: option.text,
        score: option._score,
        source: option._source,
        id: option._id
      })),
      recentSearches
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
              should: [
                {
                  wildcard: {
                    name: {
                      value: `*${searchQuery.toLowerCase()}*`,
                      case_insensitive: true,
                      boost: 100,
                    },
                  },
                },
                { match_phrase: { name: { query: searchQuery, boost: 40 } } },
                { match_phrase: { searchableName: { query: searchQuery, boost: 30 } } },
                {
                  multi_match: {
                    query: searchQuery,
                    fields: ['name^8', 'searchableName^6'],
                    operator: 'and',
                    fuzziness: 1,
                    prefix_length: 2,
                    boost: 10,
                  },
                },
              ],
              minimum_should_match: 1,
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

// Product search with fuzzy matching and spell correction
export const searchProducts = async (searchQuery: string, filters: any = {}) => {
  const query = buildProductSearchQuery(searchQuery, filters);

  try {
    const response = await elasticSearchRequest(query);   
    // Process results
    const products = response.hits?.hits?.map((hit: any) => hit._source) || [];
    const totalHits = response.hits?.total?.value || 0;
   
    // Process spell correction suggestions
    const suggestions = response.suggest?.["did_you_mean"]?.[0]?.options || [];
    // Only suggest spell correction if:
    // 1. We have suggestions
    // 2. The suggested word is different from the original search query
    // 3. The suggestion has a reasonable confidence score (optional)
    let spellCorrection = null;
    if (suggestions.length > 0) {
      const bestSuggestion = suggestions[0];
      if (bestSuggestion.text.toLowerCase() !== searchQuery.toLowerCase()) {
        spellCorrection = bestSuggestion.text;
      }
    }
 
    return {
      products,
      totalHits,
      spellCorrection,
      suggestions: suggestions.map((option: any) => ({
        text: option.text,
        score: option.score,
        freq: option.freq
      })),
      rawResponse: response // Include raw response for debugging if needed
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
 
