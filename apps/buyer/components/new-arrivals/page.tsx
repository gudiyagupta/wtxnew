'use client';
import React, { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { ProductCard1 } from '../cards/product-card-1';
import { elasticSearchRequest } from 'apps/buyer/utils/functions';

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
        <Loader />
      ) : (
        data?.length > 0 && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">New Arrivals</h2>
              <a className="text-primary mb-4" href="/new-arrivals">
                <u className="btn btn-outline-dark rounded py-1 py-md-3">
                  View more
                </u>
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              {!props?.limit && <h3 className="mb-4">New Arrivals</h3>}
              <div className="row">
                {data
                  ?.slice(0, !props?.limit ? 18 : props?.limit)
                  ?.map((item: any) => (
                    <ProductCard1 key={item.id} item={item} limit={4} />
                  ))}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
