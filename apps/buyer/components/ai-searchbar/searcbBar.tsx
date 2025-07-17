'use client';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ButtonSpinner } from 'apps/buyer/components';
import { Search } from 'lucide-react';

export const AiSearchBar = ({ id }: any) => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState<boolean>(false);
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(searchQuery, dispatch);
        const path =
          response?.source === 'elasticsearch'
            ? '/ai-product/'
            : '/ai-business-research';
        window.location.href = path;
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };
  return (
    <>
      <div>
        <form onSubmit={handleSearch}>
          <input
            type="text"
            className="search-input w-100"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClick={() => searchQuery.trim()}
            placeholder="Ask AI..."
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
    </>
  );
};
export default AiSearchBar;
