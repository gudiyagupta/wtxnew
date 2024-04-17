'use client';

import { useQuery } from '@apollo/client';
import { SEARCH_PRODUCTS } from '../../graphql/queries/index';
import Loader from '../../components/Loader';
import { useState } from 'react';
import ProductCard2 from '../cards/product-card-2';

export default function TopRanking(props: any) {
  const [show, setShow] = useState<any>([]);
  const { data: listTopRankings, loading } = useQuery(SEARCH_PRODUCTS, {
    variables: {
      sort: { direction: 'desc', field: 'rating' },
    },
  });

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        listTopRankings?.searchProducts?.items && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">Top Ranking</h2>
              <a className="text-primary" href="/top-ranking">
                <u>View more</u>
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              {!props?.limit && (
                <h3 className="mb-4 text-start">Top Rankings</h3>
              )}
              <div className="row">
                {listTopRankings?.searchProducts?.items
                  ?.filter((item1: any) => item1.rating)
                  .slice(0, !props?.limit ? 18 : props?.limit)
                  .map((item: any, index: any) => {
                    return (
                      <div
                        key={item.id}
                        className="col-xl-3 col-lg-3 col-md-6 col-12 mb-4 m-0 p-1"
                      >
                        <div className="card card-2-container">
                          <div className="card-body py-3">
                            <div className="card-2-header">
                              <p className="text-truncate card-1-label1">
                                {item?.name}
                              </p>
                            </div>
                            <div>
                              {[1, 2, 3].map(() => (
                                <ProductCard2 key={index} item={item} />
                              ))}
                            </div>
                          </div>
                        </div>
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
