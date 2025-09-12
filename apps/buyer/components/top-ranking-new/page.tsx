'use client';

import { useQuery } from '@apollo/client';
import { TopRankings } from '../../graphql/queries/index';
import Loader from '../../components/Loader';
import { useState, useEffect } from 'react';
import { FiArrowUpRight } from "react-icons/fi";
import { ArrowUpRight } from 'lucide-react';

export default function TopRanking(props: any) {
  const { data: listTopRankings, loading } = useQuery(TopRankings, {
    variables: {
      isCallFromHome: true,
    },
  });

  // Get categories from API data, limit to 4
  const categories = listTopRankings?.topRankingProducts?.items?.slice(0, 4) || [];
  const tabs = categories.map((cat: any) => cat.categoryName);
  const [activeTab, setActiveTab] = useState('');

  // Set initial active tab when data loads
  useEffect(() => {
    if (tabs.length > 0 && !activeTab) {
      setActiveTab(tabs[0]);
    }
  }, [tabs, activeTab]);
  
  return (
    <>
      {loading ? (
        <div className="row">
          {Array.from({ length: props?.limit || 4 }).map((_, i) => (
            <div key={i} className="col-lg-3 col-md-6 col-12 mb-4">
            <div className="new-arrivals-card-skeleton">
              <div className="skeleton-image"></div>
              <div className="skeleton-content">
                <div className="skeleton-line skeleton-title"></div>
                <div className="skeleton-line skeleton-category"></div>
                <div className="skeleton-line skeleton-price"></div>
                <div className="skeleton-line skeleton-min-order"></div>
              </div>
            </div>
          </div>
          ))}
        </div>
      ) : (
        listTopRankings?.topRankingProducts?.items && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <h2 className="fw-bold mb-0">Top Ranking</h2>
              <a className="text-primary" href="/top-ranking">
              <u className="fw-bold py-1 py-md-3 text-decoration-none">
                  View All <FiArrowUpRight size={20} />
                </u>
              </a>
            </div>
            
            {/* Tabs */}
            <div className="d-flex justify-content-end gap-4 mb-2">
              {tabs.map((tab: string) => (
                <button
                  key={tab}
                  className={`btn btn-link p-0 text-decoration-none fw-semibold ${
                    activeTab === tab ? 'text-success' : 'text-dark'
                  }`}
                  onClick={() => setActiveTab(tab)}
                  style={{ 
                    border: 'none',
                    background: 'none',
                    fontSize: '16px',
                    paddingBottom: '8px',
                    position: 'relative'
                  }}
                >
                  {tab}
                  {activeTab === tab && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '0',
                        left: '0',
                        right: '0',
                        height: '2px',
                        backgroundColor: '#28a745',
                        borderRadius: '0'
                      }}
                    />
                  )}
                </button>
              ))}
            </div>

            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              <div className="row g-4">
                {(() => {
                  // Find the active category
                  const activeCategory = categories.find((cat: any) => cat.categoryName === activeTab);
                  if (!activeCategory) return null;
                  
                  // Get products from active category, limit to 4
                  const products = activeCategory.products?.slice(0, 4) || [];
                  
                  return products.map((p: any) => (
                    <div key={p.id} className="col-lg-3 col-md-6 col-12">
                      <TopRankingCard
                        id={p.id}
                        image={p.image}
                        title={p.name}
                        rating={p.averageRating?.toFixed(1) || "4.0"}
                        href={`/product/${p.id}`}
                      />
                    </div>
                  ));
                })()}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}

// New TopRankingCard component
const TopRankingCard = ({ id, image, title, rating, href }: any) => {
  const onClick = (e: React.MouseEvent) => {
    if (!href) return;
    e.preventDefault();
    window.location.href = href;
  };

  return (
    <a href={href || '#'} onClick={onClick} className="text-decoration-none text-inherit">
      <div 
        className="position-relative rounded-3 overflow-hidden"
        style={{
          height: '350px',
          cursor: 'pointer',
          transition: 'transform 0.3s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.02)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        {/* Product Image */}
        <div 
          className="position-relative w-100 h-100"
          style={{
            backgroundImage: `url(${image || 'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          {/* Rating Badge */}
          <div 
            className="position-absolute top-0 end-0 m-3"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              padding: '4px 8px',
              fontSize: '12px',
              fontWeight: 'bold'
            }}
          >
            {rating} ★
          </div>

          {/* Gradient Overlay */}
          <div 
            className="position-absolute bottom-0 start-0 w-100"
            style={{
              background: 'linear-gradient(transparent, rgba(0, 0, 0, 0.7))',
              height: '60px'
            }}
          />

          {/* Product Title and Arrow */}
          <div 
            className="position-absolute bottom-0 start-0 w-100 d-flex justify-content-between align-items-center p-3"
          >
            <span 
              className="text-white fw-semibold"
              style={{ fontSize: '16px' }}
            >
              {title}
            </span>
            <ArrowUpRight 
              size={16} 
              className="text-white"
            />
          </div>
        </div>
      </div>
    </a>
  );
};
