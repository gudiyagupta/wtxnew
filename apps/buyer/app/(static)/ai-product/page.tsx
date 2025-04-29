'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Package, Building2, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import './productStyle.css'; // Import your CSS file for styling
import { fetchAiQuery, GetAiHistory } from 'apps/buyer/utils/functions';
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';
import { useDispatch, useSelector } from 'react-redux';

const ProductSearch = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [searchInput, setSearchInput] = useState('');
  const [productData, setProductDats] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const data: any = sessionStorage.getItem('LocalAiData');
  const LocalAiData = data && JSON?.parse(data);
  const latestResultRef = useRef<HTMLDivElement | null>(null);
  console.log('latestResultRef', latestResultRef);

  const getLoggedUser = () => {
    return window.localStorage.getItem('accessToken') || '';
  };
  const elasticProducts = productData?.filter(
    (product: any) => product.source === 'elasticsearch'
  );
  useEffect(() => {
    const token = getLoggedUser();
    if (token) {
      if (AiData?.length > 0) {
        setProductDats(AiData);
      }
    } else {
      setProductDats(LocalAiData || []);
    }
  }, [AiData, data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading && latestResultRef.current) {
      latestResultRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [productData, loading]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(searchInput, dispatch);
        if (response?.source !== 'elasticsearch')
          window.location.href = '/ai-buisenessResearch';
        setLoading(false);
        setSearchInput('');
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

          <div className="mb-4">
            <h4 className="mb-0">
              <span className="text-success me-2">◆</span> All products
            </h4>
          </div>

          {loading && <CenteredLoader message="Finding Products..." />}

          {elasticProducts?.length === 0 && !loading && (
            <>
              <h2 className="text-center">No product has been searched yet</h2>
            </>
          )}

          {/* Products List */}
          <div className="products-list">
            {productData?.length > 0 &&
              !loading &&
              productData?.map((product: any, index: any) => {
                return (
                  product?.source === 'elasticsearch' && (
                    <>
                      <h2 className="w-100 my-5">{product?.query}</h2>
                      {product?.response?.map((item: any, index: any) => {
                        return (
                          <>
                            <div
                              key={index}
                              ref={latestResultRef}
                              className="product-card cursor-pointer"
                              onClick={() => {
                                window.location.href = `/product/${item?._id}`;
                              }}
                            >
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
                                {/* <div className="product-match">
                                  Matches all{' '}
                                  {item?._source?.keywords?.length || 0}{' '}
                                  requirements
                                </div> */}
                                <div className="product-title">
                                  {item?._source?.name}
                                </div>
                                <p className="card-1-label">
                                  {item?._source?.unitPrice &&
                                    `Price: $${item?._source?.unitPrice}`}
                                </p>
                                {/* )}  */}

                                <p className="mb-0 font-size-14">
                                  Min. Order :{' '}
                                  {item?._source?.minQuantity || '0'}{' '}
                                </p>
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
