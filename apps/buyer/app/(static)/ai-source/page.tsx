'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Search, Package, Building2 } from 'lucide-react';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { ButtonSpinner } from 'apps/buyer/components';
import TopRanking from '../../(todo)/new-arrivals/page';
import { clearAiQuery, setAiQuery } from 'apps/buyer/utils/storage';
import './ai-page.css'; // Import your CSS file for styling

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('auto');
  const [loading, setLoading] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const router = useRouter();
  // const [suggestions, setSuggestions] = useState<
  //   Array<{ type: string; text: string }>
  // >([]);

  // useEffect(() => {
  //   if (searchQuery.trim()) {
  //     const loweredQuery = searchQuery.toLowerCase();

  //     const productSuggestions = [
  //       'smart watches',
  //       'electronics',
  //       'machinery',
  //       'furniture',
  //       'textiles',
  //       'automotive parts',
  //       'medical supplies',
  //       'packaging materials',
  //       'chemicals',
  //       'construction materials',
  //     ].filter((item) => item.includes(loweredQuery));

  //     const businessSuggestions = [
  //       'market trends',
  //       'supplier evaluation',
  //       'logistics solutions',
  //       'trade regulations',
  //       'industry analysis',
  //       'competitive landscape',
  //       'market entry strategy',
  //       'supply chain optimization',
  //       'risk assessment',
  //     ].filter((item) => item.includes(loweredQuery));

  //     setSuggestions(
  //       [
  //         ...productSuggestions.map((text) => ({ type: 'ai-product', text })),
  //         ...businessSuggestions.map((text) => ({
  //           type: 'ai-buisenessResearch',
  //           text,
  //         })),
  //       ].slice(0, 5)
  //     ); // Limit to 5 suggestions

  //     setShowSuggestions(true);
  //   } else {
  //     setShowSuggestions(false);
  //   }
  // }, [searchQuery]);

  useEffect(() => {
    clearAiQuery();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(searchQuery);
        console.log('respo', response);
        // store query in session storage
        setAiQuery(searchQuery);
        // Navigate to appropriate page based on response type
        const path =
          response?.type === 'buisness-research'
            ? '/ai-buisenessResearch'
            : '/ai-product/';
        window.location.href = path;
        // router.push(path);
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };

  // const handleSuggestionClick = (suggestion: {
  //   type: string;
  //   text: string;
  // }) => {
  //   setSearchQuery(suggestion.text);
  //   window.location.href = `/${suggestion.type}/${encodeURIComponent(
  //     suggestion.text
  //   )}`;
  // };

  const handleSearchTypeChange = (type: string) => {
    setSearchType(type);
    setShowSuggestions(false);
  };

  return (
    <>
      <div className="search-page gradient-background">
        <div className="container py-5 text-center">
          <div className="tagline-container mb-3">
            <div className="pill-badge mb-4 mx-auto">
              <Globe size={16} /> The Future of Global B2B Commerce
            </div>
          </div>

          <h1 className="display-4 text-white fw-bold mb-3">
            WorldTradeX AI Assistant
          </h1>
          <p className="lead text-white mb-5">
            Your intelligent guide to global trade, procurement, manufacturing,
            and logistics
          </p>

          <div className="search-container-wrapper">
            <div className="search-container-main bg-white position-relative mx-auto">
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  className="search-input w-100"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={() => searchQuery.trim() && setShowSuggestions(true)}
                  placeholder="Describe your needs..."
                  aria-label="Search"
                />
                <button type="submit" className="search-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <ButtonSpinner />
                    </>
                  ) : (
                    <>
                      <Search className="me-1" size={16} />
                      Search
                    </>
                  )}
                </button>
              </form>

              {/* {showSuggestions && suggestions.length > 0 && (
                <div className="search-suggestions">
                  <div className="suggestions-list">
                    {suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion.type === 'product' ? (
                          <Package size={16} className="suggestion-icon" />
                        ) : (
                          <Building2 size={16} className="suggestion-icon" />
                        )}
                        <span>{suggestion.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )} */}
            </div>

            <div className="search-type-selector mx-auto mt-3">
              <div className="d-flex justify-content-center">
                <div
                  className={`search-type-option ${
                    searchType === 'auto' ? 'selected' : ''
                  }`}
                  onClick={() => handleSearchTypeChange('auto')}
                >
                  <span>Auto</span>
                  <input
                    type="radio"
                    checked={searchType === 'auto'}
                    onChange={() => {}}
                  />
                </div>
                <div
                  className={`search-type-option ${
                    searchType === 'product' ? 'selected' : ''
                  }`}
                  onClick={() => handleSearchTypeChange('product')}
                >
                  <span>Product search</span>
                  <input
                    type="radio"
                    checked={searchType === 'product'}
                    onChange={() => {}}
                  />
                </div>
                <div
                  className={`search-type-option ${
                    searchType === 'business' ? 'selected' : ''
                  }`}
                  onClick={() => handleSearchTypeChange('business')}
                >
                  <span>Business research</span>
                  <input
                    type="radio"
                    checked={searchType === 'business'}
                    onChange={() => {}}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="search-examples mt-4 text-white">
            <p>
              Examples: "Find suppliers in Asia" • "Import regulations for
              electronics" • "Shipping costs calculator"
            </p>
          </div>
        </div>
      </div>
      <TopRanking />
    </>
  );
};

export default SearchPage;
