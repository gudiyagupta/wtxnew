'use client';
import React, { useState, useEffect } from 'react';
import { Globe, Search } from 'lucide-react';
import { fetchAiQuery, GetAiHistory } from 'apps/buyer/utils/functions';
import { ButtonSpinner } from 'apps/buyer/components';
import TopRanking from '../../(todo)/new-arrivals/page';
import { clearAiQuery } from 'apps/buyer/utils/storage';
import './ai-page.css'; // Import your CSS file for styling
import { useDispatch, useSelector } from 'react-redux';

const SearchPage = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('auto');
  const [loading, setLoading] = useState<boolean>(false);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(searchQuery, dispatch);
        console.log('respo', response);
        const path =
          response?.source === 'gpt' ? '/ai-buisenessResearch' : '/ai-product/';
        window.location.href = path;
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };
  useEffect(() => {
    if (AiData?.length === 0) {
      GetAiHistory(dispatch);
    }
  }, [AiData]);
  console.log("AiData",AiData)
  const handleSearchTypeChange = (type: string) => {
    setSearchType(type);
    // setShowSuggestions(false);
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
                  onClick={() => searchQuery.trim()}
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
