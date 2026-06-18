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
 
 
// Product search via GraphQL searchProductsElastic API
export const searchProducts = async (searchQuery: string, filters: any = {}) => {
  const graphqlEndpoint =
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_DEV
      : process.env.NEXT_PUBLIC_GRAPHQL_END_POINT_URL_PROD;

  const input: any = {
    searchQuery: searchQuery || '',
    from: filters.from || 0,
    size: filters.size || 10,
  };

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
  if (filters.countries && filters.countries.length > 0) {
    input.countries = filters.countries;
  }
  if (filters.states && filters.states.length > 0) {
    input.states = filters.states;
  }
  if (filters.cities && filters.cities.length > 0) {
    input.cities = filters.cities;
  }
  if (filters.listingType && filters.listingType !== 'all') {
    input.listingType = filters.listingType;
  }
  if (filters.productType && filters.productType !== 'all') {
    input.productType = filters.productType;
  }
  if (filters.productCategory && filters.productCategory !== 'all') {
    input.productCategory = filters.productCategory;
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

    return {
      products,
      totalHits,
      spellCorrection,
      suggestions,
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
 
