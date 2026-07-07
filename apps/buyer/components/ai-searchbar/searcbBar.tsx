'use client';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { useState, useCallback, useEffect, useRef } from 'react';
import { gql, useLazyQuery } from '@apollo/client';

const PARSE_SEARCH_INTENT = gql`
  query ParseSearchIntent($query: String!) {
    parseSearchIntent(query: $query)
  }
`;

import { useDispatch } from 'react-redux';
import { ButtonSpinner } from 'apps/buyer/components';
import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_SEARCH } from 'apps/buyer/constants/mix_panel_constant';
import ProductSlider from '../product-slider/ProductSlider';
import Cookies from 'js-cookie';
import { MdHistory } from "react-icons/md";
import { getRecentSearches, addToRecentSearches, debounce } from 'apps/buyer/utils/elasticsearch';
import { PPD_SEARCH_SUGGESTION } from 'apps/buyer/graphql/queries/ppd-search';
import { AUTOCOMPLETE_PRODUCTS } from 'apps/buyer/graphql/queries/product-search';
import '../search-producet/search-dropdown.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  searchBarVariants,
  dropdownVariants,
  suggestionItemVariants,
  SEARCH_BAR_HEIGHT,
} from 'apps/buyer/utils/motionVariants';

export const AiSearchBar = ({ id, forceAiEnabled = false, activeTab = 'product' }: any) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isAiEnabled, setIsAiEnabled] = useState<boolean>(forceAiEnabled);
  const [searchDrop, setSearchDrop] = useState<boolean>(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [fetchPpdSuggestions] = useLazyQuery(PPD_SEARCH_SUGGESTION, {
    context: { clientName: 'public' },
    fetchPolicy: 'network-only',
  });
  const [fetchAutocompleteProducts] = useLazyQuery(AUTOCOMPLETE_PRODUCTS, {
    context: { clientName: 'public' },
    fetchPolicy: 'network-only',
  });
  const [fetchParseSearchIntent] = useLazyQuery(PARSE_SEARCH_INTENT, {
    fetchPolicy: 'no-cache',
  });
  

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If seller tab is active and search is empty, redirect to seller search page
    if ((activeTab === 'seller' || activeTab === 'ppd') && !searchQuery.trim() && !isAiEnabled && pathname === '/') {
      window.location.href = activeTab === 'ppd' ? '/ppd-search-page' : '/seller-search-page';
      return;
    }
    
    if (searchQuery.trim()) {
      if (activeTab === 'product' && !isAiEnabled && pathname === '/') {
        // DEFAULT (Ask AI OFF, homepage hero): navigate straight to the results page with ai=1.
        // No parsing/animation happens on the home page — the search page runs the streaming
        // smart search (handleAiSearch) and plays the Deep Search animation there.
        trackMixpanelEvent(BUYER_PRODUCT_SEARCH, { searchKeyword: searchQuery });
        addToRecentSearches(searchQuery);
        window.location.href = `/search-page/${encodeURIComponent(searchQuery)}?ai=1`;
      } else if (isAiEnabled || pathname !== '/') {
        // ORIGINAL "Ask AI" feature (toggle ON, or any non-home AI searchbar e.g. /ai-source):
        // conversational AI pages (/ai-product | /ai-business-research) via fetchAiQuery.
        setLoading(true);
        try {
          const response = await fetchAiQuery(searchQuery, dispatch);
          // Store the search query in session storage for the AI pages
          // sessionStorage.setItem('aiSearchQuery', searchQuery);
          const path =
            response?.source === 'elasticsearch'
              ? '/ai-product/'
              : '/ai-business-research';

          // If user is not logged in, store redirect path for after login
          const token = Cookies.get('accessToken');
          if (!token && pathname === '/') {
            // Generate or get visitorTempId
            let visitorTempId = sessionStorage.getItem('visitorTempId');
            if (!visitorTempId) {
              visitorTempId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
              sessionStorage.setItem('visitorTempId', visitorTempId);
              // Set cookie with same ID
              document.cookie = `visitorTempId=${visitorTempId}; path=/; max-age=3600`; // 1 hour expiry
            }

            // Store redirect path
            sessionStorage.setItem('redirectPath', path);
          }

          window.location.href = path;
        } catch (error) {
          console.error('Error fetching data', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Seller / PPD plain search (Ask AI OFF on non-product tabs)
        if (activeTab === 'seller') {
          // Redirect to seller search page with product name
          window.location.href = `/seller-search-page?q=${encodeURIComponent(searchQuery)}`;
        } else if (activeTab === 'ppd') {
          window.location.href = `/ppd-search-page?q=${encodeURIComponent(searchQuery)}`;
        } else {
          // Product Search functionality
          trackMixpanelEvent(BUYER_PRODUCT_SEARCH, {
            searchKeyword: searchQuery
          });
          window.location.href = `/search-page/${searchQuery}`;
        }
      }
    }
  };

  const handleToggleAi = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!loading && !forceAiEnabled) {
      setIsAiEnabled(!isAiEnabled);
    }
  };

  // Debounced function to fetch autocomplete suggestions (only when AI is disabled and not on ai-source page)
  const debouncedFetchSuggestions = useCallback(
    debounce(async (query: string) => {
      // Don't show suggestions on ai-source page
      if (!isAiEnabled && pathname !== '/ai-source' && query.length >= 3) {
        setSuggestionsLoading(true);
        try {
          if (activeTab === 'ppd') {
            const result = await fetchPpdSuggestions({ variables: { prefix: query } });
            const values = result?.data?.ppdSearchSuggestion?.data || [];
            setSuggestions(values.map((item: { value: string }) => ({ text: item.value })));
            setRecentSearches([]);
          } else {
            const result = await fetchAutocompleteProducts({ variables: { prefix: query } });
            const fetchedSuggestions = result?.data?.autocompleteProducts?.suggestions || [];
            const fetchedRecent = getRecentSearches(query);
            setSuggestions(fetchedSuggestions);
            setRecentSearches(fetchedRecent);
          }
        } catch (error) {
          console.error('Error fetching suggestions:', error);
          setSuggestions([]);
          setRecentSearches([]);
        } finally {
          setSuggestionsLoading(false);
        }
      } else {
        setSuggestions([]);
        setRecentSearches([]);
      }
    }, 300),
    [isAiEnabled, pathname, activeTab, fetchPpdSuggestions]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSearchQuery(value);
    // Don't show suggestions on ai-source page
    if (!isAiEnabled && pathname !== '/ai-source') {
      setSearchDrop(true);
      setSelectedIndex(-1);
      debouncedFetchSuggestions(value);
    }
  };

  const onClickOutsideHandler = useCallback(
    (event: any) => {
      if (searchDrop && !isAiEnabled && inputRef?.current && !inputRef.current.contains(event.target)) {
        inputRef.current?.blur();
        setSearchDrop(false);
        setSuggestions([]);
        setSelectedIndex(-1);
      }
    },
    [searchDrop, isAiEnabled]
  );

  // Single exit for product searches. On the homepage hero (Ask AI OFF) append ?ai=1 so the
  // results page runs the streaming smart search and plays the Deep Search animation. Every
  // home entry point (Enter, suggestion click, recent-search click, search button) goes here.
  const goToProductResults = (term: string) => {
    const useAi = pathname === '/' && activeTab === 'product' && !isAiEnabled;
    window.location.href = `/search-page/${encodeURIComponent(term)}${useAi ? '?ai=1' : ''}`;
  };

  const handleSuggestionClick = (suggestion: any) => {
    setSearchQuery(suggestion.text);
    setSearchDrop(false);
    setSuggestions([]);
    setRecentSearches([]);
    setSelectedIndex(-1);
    addToRecentSearches(suggestion.text);
    if (activeTab === 'seller') {
      window.location.href = `/seller-search-page?q=${encodeURIComponent(suggestion.text)}`;
    } else if (activeTab === 'ppd') {
      window.location.href = `/ppd-search-page?q=${encodeURIComponent(suggestion.text)}`;
    } else {
      goToProductResults(suggestion.text);
    }
  };

  const handleRecentSearchClick = (searchTerm: string) => {
    setSearchQuery(searchTerm);
    setSearchDrop(false);
    setSuggestions([]);
    setRecentSearches([]);
    setSelectedIndex(-1);
    addToRecentSearches(searchTerm);
    if (activeTab === 'seller') {
      window.location.href = `/seller-search-page?q=${encodeURIComponent(searchTerm)}`;
    } else if (activeTab === 'ppd') {
      window.location.href = `/ppd-search-page?q=${encodeURIComponent(searchTerm)}`;
    } else {
      goToProductResults(searchTerm);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Don't handle keyboard navigation for suggestions if AI is enabled or on ai-source page
    if (isAiEnabled || pathname === '/ai-source') {
      return;
    }

    if (!searchDrop || (suggestions.length === 0 && recentSearches.length === 0)) {
      if (e.key === 'Enter') {
        // If seller tab and empty search, redirect to seller search page
        if (activeTab === 'seller' && !searchQuery.trim()) {
          window.location.href = '/seller-search-page';
          return;
        }
        if (activeTab === 'ppd' && !searchQuery.trim()) {
          window.location.href = '/ppd-search-page';
          return;
        }
        if (searchQuery.length) {
          addToRecentSearches(searchQuery);
          if (activeTab === 'seller') {
            window.location.href = `/seller-search-page?q=${encodeURIComponent(searchQuery)}`;
          } else if (activeTab === 'ppd') {
            window.location.href = `/ppd-search-page?q=${encodeURIComponent(searchQuery)}`;
          } else {
            goToProductResults(searchQuery);
          }
        }
      }
      return;
    }

    // Don't allow navigation if we're in loading state
    if (suggestionsLoading) {
      if (e.key === 'Enter') {
        // If seller tab and empty search, redirect to seller search page
        if (activeTab === 'seller' && !searchQuery.trim()) {
          window.location.href = '/seller-search-page';
          return;
        }
        if (activeTab === 'ppd' && !searchQuery.trim()) {
          window.location.href = '/ppd-search-page';
          return;
        }
        if (searchQuery.length) {
          addToRecentSearches(searchQuery);
          if (activeTab === 'seller') {
            window.location.href = `/seller-search-page?q=${encodeURIComponent(searchQuery)}`;
          } else if (activeTab === 'ppd') {
            window.location.href = `/ppd-search-page?q=${encodeURIComponent(searchQuery)}`;
          } else {
            goToProductResults(searchQuery);
          }
        }
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        } else {
          // If seller tab and empty search, redirect to seller search page
          if (activeTab === 'seller' && !searchQuery.trim()) {
            window.location.href = '/seller-search-page';
          } else if (activeTab === 'ppd' && !searchQuery.trim()) {
            window.location.href = '/ppd-search-page';
          } else if (searchQuery.length) {
            addToRecentSearches(searchQuery);
            if (activeTab === 'seller') {
              window.location.href = `/seller-search-page?q=${encodeURIComponent(searchQuery)}`;
            } else if (activeTab === 'ppd') {
              window.location.href = `/ppd-search-page?q=${encodeURIComponent(searchQuery)}`;
            } else {
              goToProductResults(searchQuery);
            }
          }
        }
        break;
      case 'Escape':
        setSearchDrop(false);
        setSuggestions([]);
        setSelectedIndex(-1);
        inputRef.current?.blur();
        break;
    }
  };

  useEffect(() => {
    if (!isAiEnabled && pathname !== '/ai-source') {
      document.addEventListener('visibilitychange', onClickOutsideHandler);
      window.addEventListener('click', onClickOutsideHandler);

      return () => {
        document.removeEventListener('visibilitychange', onClickOutsideHandler);
        window.removeEventListener('click', onClickOutsideHandler);
      };
    }
  }, [onClickOutsideHandler, isAiEnabled, pathname]);

  useEffect(() => {
    if (!isAiEnabled && pathname !== '/ai-source') {
      const escClose = (e: KeyboardEvent) => {
        if (e.code === 'Escape') {
          setSearchQuery('');
          setSearchDrop(false);
          setSuggestions([]);
          inputRef.current?.blur();
        }
      };
      window.addEventListener('keydown', escClose);
      return () => {
        window.removeEventListener('keydown', escClose);
      };
    }
  }, [isAiEnabled, pathname]);

  return (
    <>
      <style jsx>{`
        .home-product-slider-container .product {
          position: absolute !important;
          top: 50% !important;
          left: 0 !important;
          transform: translateY(-50%) !important;
          padding: 0 !important;
          color: #666 !important;
          opacity: 0 !important;
          pointer-events: none !important;
          white-space: nowrap !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          font-size: 1.2rem !important;
          font-weight: 500 !important;
          width: 100% !important;
          text-align: left !important;
        }

        .home-product-slider-container .product.animate {
          animation: homeSlideUp 4s ease-in-out forwards !important;
        }

        @keyframes homeSlideUp {
          0% {
            opacity: 0 !important;
            transform: translateY(-50%) !important;
          }
          20% {
            opacity: 1 !important;
            transform: translateY(-50%) !important;
          }
          50% {
            opacity: 1 !important;
            transform: translateY(-50%) !important;
          }
          100% {
            opacity: 0 !important;
            transform: translateY(-50%) !important;
          }
        }

        .home-product-slider-wrapper {
          position: relative !important;
          width: 100% !important;
          height: 100% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: flex-start !important;
        }

        .wtx-search-wrapper {
          transition: box-shadow 0.22s ease;
        }
      `}</style>
      <div>
        <form onSubmit={handleSearch}>
          {/* Stage 1: Search Bar activation — scale + shadow elevation */}
          <motion.div
            className="position-relative wtx-search-wrapper"
            variants={searchBarVariants}
            animate={isFocused ? 'focused' : 'idle'}
            style={{ borderRadius: '50px' }}
          >
            <input
              type="text"
              ref={inputRef}
              className={`w-100 ${pathname === '/' ? 'hero-section-search-input' : 'search-input'}`}
              value={searchQuery}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                setIsFocused(true);
                if (!isAiEnabled && pathname !== '/ai-source' && searchQuery.length >= 2) {
                  setSearchDrop(true);
                }
              }}
              onBlur={() => setIsFocused(false)}
              placeholder={isAiEnabled ? "How can I assist you today ?" : ""}
              aria-label="Search"
              style={{
                paddingLeft: '45px',
                paddingRight: pathname === '/' ? '200px' : '45px',
              }}
              disabled={loading}
            />

            {/* Product Slider for when AI is disabled */}
            {pathname === '/' && !isAiEnabled && (
              <div
                className="position-absolute home-product-slider-container"
                style={{
                  left: '46px',
                  top: '70%',
                  transform: 'translateY(-40%)',
                  pointerEvents: 'none',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  height: '100%',
                  width: 'calc(100% - 200px)',
                  justifyContent: 'flex-start'
                }}
              >
                {searchQuery.length === 0 && (
                  <div className="home-product-slider-wrapper">
                    <ProductSlider />
                  </div>
                )}
              </div>
            )}

            {pathname === '/' && (
              <Search
                className="position-absolute"
                size={20}
                style={{
                  left: '20px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#666',
                  pointerEvents: 'none'
                }}
              />
            )}

            {pathname === '/' && (
              <button
                type="submit"
                disabled={loading}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '8px',
                  bottom: '8px',
                  border: 'none',
                  borderRadius: '50px',
                  padding: '0 25px',
                  background: '#F3F0F0',
                  color: '#222',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minWidth: '145px',
                  gap: '0.5rem'
                }}
              >
                <span>
                  {loading ? <ButtonSpinner /> : 'Ask AI'}
                </span>

                <div
                  style={{
                    width: '40px',
                    height: '20px',
                    background: isAiEnabled ? 'white' : '#ccc',
                    borderRadius: '10px',
                    cursor: (loading || forceAiEnabled) ? 'not-allowed' : 'pointer',
                    transition: 'background 0.3s ease',
                    opacity: (loading || forceAiEnabled) ? 0.6 : 1,
                    position: 'relative',
                    flexShrink: 0
                  }}
                  onClick={handleToggleAi}
                >
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      background: 'black',
                      borderRadius: '50%',
                      position: 'absolute',
                      top: '2px',
                      left: isAiEnabled ? '22px' : '2px',
                      transition: 'left 0.3s ease',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                    }}
                  />
                </div>
              </button>
            )}

            {/* Stage 2: Suggestion Dropdown with staggered item emergence */}
            <AnimatePresence>
              {!isAiEnabled && pathname !== '/ai-source' && searchDrop && searchQuery.length >= 2 && (
                <motion.section
                  className="search_dropdown notranslate"
                  variants={dropdownVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  style={{ transformOrigin: 'top center' }}
                >
                  {suggestionsLoading && (
                    <motion.div
                      className="suggestion-item-elastic loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      <span>Loading suggestions...</span>
                    </motion.div>
                  )}

                  {/* Product Suggestions — staggered glide up */}
                  {!suggestionsLoading && suggestions.length > 0 && (
                    <>
                      {suggestions.map((suggestion: any, index: number) => (
                        <motion.div
                          className={`suggestion-item-elastic notranslate ${selectedIndex === index ? 'selected' : ''}`}
                          key={`${suggestion.text}-${index}`}
                          custom={index}
                          variants={suggestionItemVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          <span className="search-highlight notranslate">
                            {suggestion.text.substring(0, searchQuery.length)}
                          </span>
                          <span className="suggestion-completion notranslate">
                            {suggestion.text.substring(searchQuery.length)}
                          </span>
                        </motion.div>
                      ))}
                    </>
                  )}

                  {!suggestionsLoading && suggestions.length === 0 && searchQuery.length >= 3 && (
                    <motion.div
                      className="suggestion-item-elastic no-results"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      <span>No suggestions found for &quot;{searchQuery}&quot;</span>
                    </motion.div>
                  )}

                  {/* Recent Searches */}
                  {!suggestionsLoading && recentSearches.length > 0 && (
                    <>
                      <div className="recent-searches-header">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="11" cy="11" r="8"></circle>
                          <path d="m21 21-4.35-4.35"></path>
                        </svg>
                        <span className="notranslate">Recent Searches</span>
                      </div>
                      {recentSearches.map((searchTerm: string, index: number) => (
                        <motion.div
                          className="suggestion-item-elastic recent-search"
                          key={`recent-${index}`}
                          custom={suggestions.length + index}
                          variants={suggestionItemVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          onClick={() => handleRecentSearchClick(searchTerm)}
                        >
                          <MdHistory size={20} />
                          <span className="notranslate">{searchTerm}</span>
                        </motion.div>
                      ))}
                    </>
                  )}
                </motion.section>
              )}
            </AnimatePresence>
          </motion.div>

          {pathname !== '/' && (
            <button type="submit" className="search-btn-2" disabled={loading}>
              {loading ? <ButtonSpinner /> : <><Search className="me-1" size={16} /> Search</>}
            </button>
          )}
        </form>
      </div>
    </>
  );
};
export default AiSearchBar;








