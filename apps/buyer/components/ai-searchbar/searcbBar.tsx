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
import Cookies from 'js-cookie';

export const AiSearchBar = ({ id, forceAiEnabled = false }: any) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isAiEnabled, setIsAiEnabled] = useState<boolean>(forceAiEnabled);
  
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (isAiEnabled || pathname !== '/') {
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
    if (!loading && !forceAiEnabled) {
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
          >
            <input
              type="text"
              className={`w-100 ${pathname === '/' ? 'hero-section-search-input' : 'search-input'}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClick={() => searchQuery.trim()}
              placeholder={isAiEnabled ? "How can I assist you today ?": ""}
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
                {searchQuery.length===0 && (<div className="home-product-slider-wrapper">
                  <ProductSlider />
                </div>)}
              </div>
            )}
            {pathname === '/' && (<Search 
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










