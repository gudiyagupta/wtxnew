'use client';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Package, Building2, Search, SlidersHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import './productStyle.css'; // Import your CSS file for styling
import { clearAiQuery, getAiQuery } from 'apps/buyer/utils/storage';
import { fetchAiQuery, GetAiHistory } from 'apps/buyer/utils/functions';
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';
import { useDispatch, useSelector } from 'react-redux';
import { Send } from 'lucide-react';

const ProductSearch = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const AiData = useSelector((state: any) => state?.AiQueryData);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(searchInput, dispatch);
        if (response?.source === 'gpt')
          window.location.href = '/ai-buisenessResearch';
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };
  useEffect(() => {
    GetAiHistory();
  }, []);
  const navigateToBusinessSearch = () => {
    router.push('/ai-buisenessResearch');
  };

  return (
    <>
      <div className="mt-14">
        <div className="container py-4">
          {/* Search Tabs */}
          <div className="search-tabs">
            <div className="search-tab active">
              <Package size={20} /> Product search
            </div>
            <div className="search-tab" onClick={navigateToBusinessSearch}>
              <Building2 size={20} /> Business research
            </div>
          </div>

          {/* Search Input */}

          {/* Products List Header */}
          <div className="mb-4">
            <h4 className="mb-0">
              <span className="text-success me-2">◆</span> All products
            </h4>
          </div>

          {loading && <CenteredLoader message="Finding Products..." />}
          {/* Products List */}

          <div className="products-list">
            {AiData?.length > 0 &&
              !loading &&
              AiData?.map((product: any, index: any) => {
                return (
                  product?.source === 'elasticsearch' && (
                    <>
                      <h2 className="w-100">{product?.query}</h2>
                      {product?.response?.map((item: any, index: any) => {
                        console.log('item', item);
                        return (
                          <>
                            <div key={index} className="product-card">
                              <img
                                onError={({ currentTarget }) => {
                                  currentTarget.onerror = null; // prevents looping
                                  currentTarget.src =
                                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                                }}
                                src={
                                  item?._source?.image ||
                                  'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                                }
                                alt="Grocery Ecommerce Template"
                                className="product-img-2"
                              />

                              <div className="product-details">
                                <div className="product-match">
                                  Matches all{' '}
                                  {item?._source?.keywords?.length || 0}{' '}
                                  requirements
                                </div>
                                <div className="product-title">
                                  {item?._source?.name}
                                </div>
                              </div>
                            </div>
                          </>
                        );
                      })}
                    </>
                  )
                );
              })}
          </div>

          <div className="search-input-container">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for products..."
              />
              <button type="submit" className="text-dark">
                <Search size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductSearch;
