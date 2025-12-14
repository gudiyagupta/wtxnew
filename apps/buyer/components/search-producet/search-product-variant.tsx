'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ProductSlider from '../product-slider/ProductSlider';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_SEARCH } from 'apps/buyer/constants/mix_panel_constant';
import { MdHistory } from "react-icons/md";
import { getAutocompleteSuggestions, addToRecentSearches, debounce } from 'apps/buyer/utils/elasticsearch';
import './search-dropdown.css';
import { usePathname } from 'next/navigation';

const SearchProduct = () => {
  const [search, setSearch] = useState<string>('');
  const [searchDrop, setSearchDrop] = useState<boolean>(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced function to fetch autocomplete suggestions
  const debouncedFetchSuggestions = useCallback(
    debounce(async (query: string) => {
      if (query.length >= 3) {
        setLoading(true);
        try {
          const { suggestions: fetchedSuggestions, recentSearches: fetchedRecent } = await getAutocompleteSuggestions(query);
          setSuggestions(fetchedSuggestions);
          setRecentSearches(fetchedRecent);
        } catch (error) {
          console.error('Error fetching suggestions:', error);
          setSuggestions([]);
          setRecentSearches([]);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
        setRecentSearches([]);
      }
    }, 300),
    []
  );
  const changeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    localStorage.setItem('searchValue', value);
    setSearch(value);
    setSearchDrop(true);
    setSelectedIndex(-1);
    debouncedFetchSuggestions(value);
  };
  // useEffect(() => {
  //   if (window !== undefined) {
  //     const SearchData = localStorage?.getItem('searchValue') || '';
  //     setSearch(SearchData);
  //   }
  // }, []);
  const onClickOutsideHandler = useCallback(
    (event: any) => {
      if (searchDrop && !inputRef?.current?.contains(event.target)) {
        inputRef.current?.blur();
        setSearchDrop(false);
        setSuggestions([]);
        setSelectedIndex(-1);
      }
    },
    [searchDrop]
  );

  const handleSuggestionClick = (suggestion: any) => {
    setSearch(suggestion.text);
    setSearchDrop(false);
    setSuggestions([]);
    setRecentSearches([]);
    setSelectedIndex(-1);
    addToRecentSearches(suggestion.text);
    window.location.href = `/search-page/${encodeURIComponent(suggestion.text)}`;
  };

  const handleRecentSearchClick = (searchTerm: string) => {
    setSearch(searchTerm);
    setSearchDrop(false);
    setSuggestions([]);
    setRecentSearches([]);
    setSelectedIndex(-1);
    addToRecentSearches(searchTerm);
    window.location.href = `/search-page/${encodeURIComponent(searchTerm)}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!searchDrop || (suggestions.length === 0 && recentSearches.length === 0)) {
      if (e.key === 'Enter' && search.length) {
        addToRecentSearches(search);
        window.location.href = `/search-page/${encodeURIComponent(search)}`;
      }
      return;
    }

    // Don't allow navigation if we're in loading state
    if (loading) {
      if (e.key === 'Enter' && search.length) {
        addToRecentSearches(search);
        window.location.href = `/search-page/${encodeURIComponent(search)}`;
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
        } else if (search.length) {
          window.location.href = `/search-page/${encodeURIComponent(search)}`;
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
    document.addEventListener('visibilitychange', onClickOutsideHandler);
    window.addEventListener('click', onClickOutsideHandler);

    return () => {
      document.removeEventListener('visibilitychange', onClickOutsideHandler);
      window.removeEventListener('click', onClickOutsideHandler);
    };
  }, [onClickOutsideHandler]);

  useEffect(() => {
    const escClose = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setSearch('');
        setSearchDrop(false);
        setSuggestions([]);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', escClose);
    return () => {
      window.removeEventListener('keydown', escClose);
    };
  }, []);
const pathname = usePathname();
  return (
    <section className="position-relative">
      {/* <form action='#'> */}
      <div className="search_bar">
        <div className="input-wrapper">
          <input
            className={`form-control rounded ${pathname?.includes("/app") || pathname?.includes("/search-page")  ? 'new-rfq-search' : ''}`}
           
            type="search"
            ref={inputRef}
            onKeyDown={handleKeyDown}
            onChange={changeHandler}
            onFocus={changeHandler}
            value={search}
            // placeholder="Search products..."
          />
          {search.length === 0 && (
            <div className="input-placeholder">
              <ProductSlider />
            </div>
          )}
        </div>
        <div
          className="search_icon cursor-pointer"
          onClick={() => {
            if (search.length) {
              addToRecentSearches(search);
              window.location.href = `/search-page/${search}`;
            }
            // trackMixpanelEvent(BUYER_PRODUCT_SEARCH,{

            //   searchKeyword:search
            // })
          }}
          // GTI
          // search.length && routerr.push(`/search-page/${search}`);
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#767676"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="feather feather-search"
          >
            <circle cx={11} cy={11} r={8} />
            <line x1={21} y1={21} x2="16.65" y2="16.65" />
          </svg>
            
        </div>
      </div>
      
      {/* Autocomplete Dropdown */}
      {searchDrop && search.length >= 2 && (
        <section className="search_dropdown notranslate">
          {loading && (
            <div className="suggestion-item-elastic loading">
              <span>Loading suggestions...</span>
            </div>
          )}
          
          {/* Product Suggestions */}
          {!loading && suggestions.length > 0 && (
            <>
              {suggestions.map((suggestion: any, index: number) => (
                <div
                  className={`suggestion-item-elastic notranslate ${selectedIndex === index ? 'selected' : ''}`}
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <span className="search-highlight notranslate">
                    {suggestion.text.substring(0, search.length)}
                  </span>
                  <span className="suggestion-completion notranslate">
                    {suggestion.text.substring(search.length)}
                  </span>
                </div>
              ))}
            </>
          )}
          
          {/* No Suggestions Found */}
          {!loading && suggestions.length === 0 && search.length >= 3 && (
            <div className="suggestion-item-elastic no-results">
              <span>No suggestions found for "{search}"</span>
            </div>
          )}
          
          {/* Recent Searches */}
          {!loading && recentSearches.length > 0 && (
            <>
              <div className="recent-searches-header">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <span className="notranslate">Recent Searches</span>
              </div>
              {recentSearches.map((searchTerm: string, index: number) => (
                <div
                  className="suggestion-item-elastic recent-search"
                  key={`recent-${index}`}
                  onClick={() => handleRecentSearchClick(searchTerm)}
                >
                  {/* <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                  </svg> */}
                  <MdHistory size={20}/>
                  <span className="notranslate">{searchTerm}</span>
                </div>
              ))}
            </>
          )}
        </section>
      )}
      {/* </form> */}
    </section>
  );
};

export default SearchProduct;
