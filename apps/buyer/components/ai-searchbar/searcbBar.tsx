'use client';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ButtonSpinner } from 'apps/buyer/components';
import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_SEARCH } from 'apps/buyer/constants/mix_panel_constant';
import ProductSlider from '../product-slider/ProductSlider';

export const AiSearchBar = ({ id }: any) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isAiEnabled, setIsAiEnabled] = useState<boolean>(true);
  
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (isAiEnabled) {
        // AI Search functionality
        setLoading(true);
        try {
          const response = await fetchAiQuery(searchQuery, dispatch);
          // Store the search query in session storage for the AI pages
          // sessionStorage.setItem('aiSearchQuery', searchQuery);
          const path =
            response?.source === 'elasticsearch'
              ? '/ai-product/'
              : '/ai-business-research';
          window.location.href = path;
        } catch (error) {
          console.error('Error fetching data', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Product Search functionality
        trackMixpanelEvent(BUYER_PRODUCT_SEARCH, {
          searchKeyword: searchQuery
        });
        window.location.href = `/search-page/${searchQuery}`;
      }
    }
  };

  const handleToggleAi = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!loading) {
      setIsAiEnabled(!isAiEnabled);
    }
  };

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
      `}</style>
      <div>
        <form onSubmit={handleSearch}>
          <div 
            className="position-relative"
            style={{
              width: '100%',
              maxWidth: '800px',
              position: 'relative',
              borderRadius: '50px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
              margin: '0 auto',
              overflow: 'visible'
            }}
          >
            <input
              type="text"
              className={`w-100 ${pathname === '/' ? 'hero-section-search-input' : 'search-input'}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClick={() => searchQuery.trim()}
              placeholder={isAiEnabled ? "What you are looking ?" : ""}
              aria-label="Search"
              style={{ 
                paddingLeft: '45px',
                paddingRight: pathname === '/' ? '200px' : '45px'
              }}
              disabled={loading}
            />
            
            {/* Product Slider for when AI is disabled */}
            {pathname === '/' && !isAiEnabled && (
              <div 
                className="position-absolute home-product-slider-container"
                style={{
                  left: '10px',
                  top: '74%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  zIndex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  height: '100%',
                  width: 'calc(100% - 200px)',
                  justifyContent: 'flex-start'
                }}
              >
                <div className="home-product-slider-wrapper">
                  <ProductSlider />
                </div>
              </div>
            )}
            {pathname === '/' && isAiEnabled && (<Search 
              className="position-absolute"
              size={20}
              style={{
                left: '20px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#666',
                pointerEvents: 'none'
              }}
            />)}
            
            {pathname === '/' && (
              <button 
                type="submit" 
                disabled={loading}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '8px',
                  bottom: '8px',
                  border: '1px solid black',
                  borderRadius: '50px',
                  padding: '0 25px',
                  background: 'linear-gradient(90deg, #94f477 0%, #53e3ed 100%)',
                  color: '#222',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minWidth: '180px',
                  gap: '0.5rem'
                }}
              >
                <span>
                  {loading ? (
                    <>
                      <ButtonSpinner />
                    </>
                  ) : (
                    'Ask AI'
                  )}
                </span>
                
                <div 
                  style={{
                    width: '40px',
                    height: '20px',
                    background: isAiEnabled ? 'white' : '#ccc',
                    borderRadius: '10px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'background 0.3s ease',
                    opacity: loading ? 0.6 : 1,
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
          </div>
          
          {pathname !== '/' && (
            <button type="submit" className="search-btn-2" disabled={loading}>
              {loading ? (
                <>
                  <ButtonSpinner />
                </>
              ) : (
                <>
                  <Search className="me-1" size={16} /> Search
                </>
              )}
            </button>
          )}
        </form>
      </div>

    </>
  );
};
export default AiSearchBar;










