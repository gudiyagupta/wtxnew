'use client';
// third party
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Building2, Search } from 'lucide-react';
// custom
import { fetchAiQuery, GetAiHistory } from 'apps/buyer/utils/functions';
import { useDispatch, useSelector } from 'react-redux';
import { NO_IMG_ICON } from 'apps/buyer/assets';
// css
import './productStyle.css';
import Cookies from 'js-cookie';

const ProductSkeletonRow: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="d-flex flex-wrap gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="ai-skeleton-card">
        <div className="ai-skeleton-img" />
        <div className="product-details">
          <div className="ai-skeleton-line w-75" />
          <div className="ai-skeleton-line w-50" />
        </div>
      </div>
    ))}
  </div>
);

const AiProduct = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const latestRef = useRef<HTMLDivElement | null>(null);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const elasticProducts = chatHistory?.filter(
    (product: any) => product?.source === 'elasticsearch'
  );
  
const getLoggedUser = () => typeof window !== 'undefined' ? Cookies.get('accessToken')  : '';

 useEffect(() => {
  const token = getLoggedUser();
  const source = token ? AiData : JSON.parse(sessionStorage.getItem('LocalAiData') || '[]');
  if (source?.length > 0) setChatHistory(source);
  setLoading(false);
}, [AiData]);

  useEffect(() => {
    const token = getLoggedUser();
    const source = token
      ? AiData
      : JSON.parse(sessionStorage.getItem('LocalAiData') || '[]');
    if (source?.length > 0) setChatHistory(source);
    setLoading(false);
  }, [AiData]);

  useEffect(() => {
    if (latestRef?.current) {
      latestRef?.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [chatHistory, isPending]);

  useEffect(() => {
    GetAiHistory();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim();
    if (!query) return;

    setSearchInput('');
    const tempMessage = {
      query,
      response: [],
      source: 'elasticsearch',
      loading: true,
    };
    setChatHistory((prev) => [...prev, tempMessage]);
    setIsPending(true);

    try {
      const result = await fetchAiQuery(query, dispatch, undefined, true);
      if (result?.source !== 'elasticsearch') {
        router.push('/ai-business-research');
        return;
      }

      const formattedResult = {
        query,
        response: result?.hits?.hits ?? [],
        // The API's own `response` field is a text message (e.g. "no products found"),
        // separate from the hits array above which reuses the same key name here.
        message: result?.response,
        source: result?.source,
        SessionId: result?.sessionId,
        intent: result?.intent,
      };

      setChatHistory((prev) => {
        const updated = [...prev];
        updated[updated?.length - 1] = formattedResult;
        return updated;
      });
    } catch (err) {
      setChatHistory((prev) => {
        const updated = [...prev];
        updated[updated?.length - 1] = {
          query,
          response: [],
          source: 'elasticsearch',
          error: true,
        };
        return updated;
      });
    } finally {
      setIsPending(false);
    }
  };

  const navigateToBusinessSearch = () => router.push('/ai-business-research');

  return (
    <div className="mt-16 mt-md-14">
      <div className="container py-4">
        {/* Tabs */}
        <div className="search-tabs">
          <div className="search-tab active">
            <Package size={20} /> Product Search
          </div>
          <div className="search-tab" onClick={navigateToBusinessSearch}>
            <Building2 size={20} /> Business Research
          </div>
        </div>

        <div className="mb-4">
          <h4 className="mb-0">
            <span className="text-success me-2">◆</span> All Products
          </h4>
        </div>

        {/* Loader */}
        {loading && <ProductSkeletonRow count={6} />}

        {/* Empty State */}
        {!loading && elasticProducts?.length === 0 && (
          <h2 className="text-center">No product has been searched yet</h2>
        )}

        {/* Product Results */}
        <div className="products-list">
          {!loading &&
            chatHistory?.map((item, idx) => {
              const isLast = idx === chatHistory?.length - 1;
              if (item?.loading) {
                return (
                  <div
                    key={idx}
                    className="my-4"
                    ref={isLast ? latestRef : null}
                  >
                    <h2>{item?.query}</h2>
                    <ProductSkeletonRow count={3} />
                  </div>
                );
              }

              if (item?.error) {
                return (
                  <div
                    key={idx}
                    className="my-4"
                    ref={isLast ? latestRef : null}
                  >
                    <h2>{item?.query}</h2>
                    <div className="text-danger">
                      Something went wrong. Please try again.
                    </div>
                  </div>
                );
              }

              if (item?.source !== 'elasticsearch') return null;

              return (
                <div
                  key={idx}
                  ref={isLast ? latestRef : null}
                  className="d-flex flex-wrap gap-5"
                >
                  <h2 className="w-100 my-4">{item?.query}</h2>
                  {item?.response?.length === 0 && item?.message && (
                    <p className="w-100 text-center">{item.message}</p>
                  )}
                  {item?.response?.map((prod: any, prodIdx: number) => (
                    <div
                      key={prod?._id || prodIdx}
                      className="product-card-2 cursor-pointer"
                      onClick={() => router.push(`/product/${prod?._id}`)}
                    >
                      <img
                        src={prod?._source?.image || NO_IMG_ICON}
                        alt="Product"
                        className="product-img-2"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            NO_IMG_ICON;
                        }}
                      />
                      <div className="product-details">
                        <div className="product-title">
                          {prod?._source?.name}
                        </div>
                        <p className="card-1-label">
                          {prod?._source?.unitPrice &&
                            `Price: $${prod._source.unitPrice}`}
                        </p>
                        <p className="mb-0 font-size-14">
                          Min. Order: {prod?._source?.minQuantity || '0'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
        </div>

        {/* Input Form */}
        <form className="search-input-container" onSubmit={handleSearch}>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search for products..."
          />
          <button type="submit" className="bg-dark">
            <Search size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiProduct;
