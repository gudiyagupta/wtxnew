'use client';
import React, { useEffect, useState } from 'react';
import { NewArrivalsCard } from '../cards/NewArrivalsCard';
import { elasticSearchRequest } from 'apps/buyer/utils/functions';
import { FiArrowUpRight } from "react-icons/fi";

export default function NewArrivalProducts(props: any) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchElasticProducts = async () => {
      setLoading(true);
      try {
        const result = await elasticSearchRequest({
          query: {
            match: {
              active: true,
            },
          },
          from: 0,
          size: props?.limit || 10,
          sort: [
            {
              createdAt: {
                order: 'desc',
              },
            },
          ],
        });

        const hits = result?.hits?.hits || [];
        const products = hits.map((hit: any) => hit._source);
        setData(products);
      } catch (err) {
        console.error('ElasticSearch Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchElasticProducts();
  }, [props?.limit]);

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
        data?.length > 0 && (
          <>
            <div className="d-flex mx-3 justify-content-between mt-10">
              <h2 className="p-0 mb-5">New Arrivals</h2>
              <a className="text-primary mb-4" href="/new-arrivals">
                <u className="fw-bold py-1 py-md-3 text-decoration-none">
                  View All <FiArrowUpRight size={20} />
                </u>
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              <div className="row">
                {data
                  ?.slice(0, props?.limit || 4)
                  ?.map((p: any, index: number) => {
                    // Define different background colors for each card
                    const cardColors = [
                      '#fff5f5', // Light red/pink
                      '#f0f8ff', // Light blue
                      '#f0fff0', // Light green
                      '#fff8dc', // Light yellow/cream
                      '#f5f0ff', // Light purple
                      '#fff0f5', // Light pink
                      '#f0ffff', // Light cyan
                      '#f5fff5'  // Light mint
                    ];
                    
                    return (
                      <div key={p.id} className="col-lg-3 col-md-6 col-12 mb-4">
                        <NewArrivalsCard
                          id={p.id}
                          image={p.image}
                          title={p.name}
                          // category={p?.categoryName || 'Vegetables, Tomatoes'}
                          currentPrice={p?.discountedPrice}
                          originalPrice={p?.unitPrice}
                          minOrder={p.minQuantity ? `Min. order - ${p.minQuantity}` : ''}
                          rating={p.rating || p.averageRating}
                          href={`/product/${p.id}`}
                          unitType={p.unitType}
                          cardColor={cardColors[index % cardColors.length]}
                        />
                      </div>
                    );
                  })}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
