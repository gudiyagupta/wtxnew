'use client';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ButtonSpinner } from 'apps/buyer/components';
import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_SEARCH } from 'apps/buyer/constants/mix_panel_constant';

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
  return (
    <>
      <div>
        <form onSubmit={handleSearch}>
          <div className="position-relative">
            <input
              type="text"
              className={`w-100 ${pathname === '/' ? 'hero-section-search-input' : 'search-input'}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClick={() => searchQuery.trim()}
              placeholder={isAiEnabled ? "What you are looking ?" : "Search for products..."}
              aria-label="Search"
              style={{ paddingLeft: '45px' }}
              disabled={loading}
            />
            {
              pathname === '/'  &&
            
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
}
          </div>
          <button type="submit" className={`${pathname === '/' ? 'search-button-3' : 'search-btn-2'}`} disabled={loading}>
            {loading ? (
              <>
                <ButtonSpinner />
                {isAiEnabled ? ' Processing...' : ' Searching...'}
              </>
            ) : (
              <>
                {pathname === '/' ? (
                  <>
                    Ask AI
                    <div 
                      className="ms-2 d-inline-block"
                      style={{
                        width: '40px',
                        height: '20px',
                        background: isAiEnabled ? 'white' : '#ccc',
                        borderRadius: '10px',
                        position: 'relative',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        transition: 'background 0.3s ease',
                        opacity: loading ? 0.6 : 1
                      }}
                      onClick={(e) => {
                        if (loading) return;
                        e.stopPropagation();
                        setIsAiEnabled(!isAiEnabled);
                      }}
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
                  </>
                ) : (
                  <>
                    <Search className="me-1" size={16} /> Search
                  </>
                )}
              </>
            )}
          </button>
        </form>
      </div>

    </>
  );
};
export default AiSearchBar;





