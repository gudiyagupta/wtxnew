'use client';

import { useQuery } from '@apollo/client';
import { TopRankings } from '../../graphql/queries/index';
import Loader from '../../components/Loader';
import { useState } from 'react';
import ProductCard2 from '../cards/product-card-2';

export default function TopRanking(props: any) {
  const { data: listTopRankings, loading } = useQuery(TopRankings, {
    variables: {
      isCallFromHome: true,
    },
  });
  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        listTopRankings?.topRankingProducts?.items && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">Top Ranking</h2>
              <a className="text-primary mb-3" href="/top-ranking">
                <u className="btn btn-outline-dark rounded py-1 py-md-3">
                  View more
                </u>
                {/* <img
                  src="/data/next.png"
                  alt="Grocery Ecommerce Template"
                  className="arrowRight1"
                /> */}
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              {!props?.limit && (
                <h3 className="mb-4 text-start">Top Rankings</h3>
              )}
              <div className="row">
                {listTopRankings?.topRankingProducts?.items.map(
                  (item: any, index: any) => {
                    return (
                      <div
                        key={item.id}
                        className="col-xl-3 col-lg-3 col-md-6 col-12 mb-4 m-0 p-1"
                      >
                        <div className="card card-2-container">
                          <div className="card-body py-3">
                            <div className="card-2-header">
                              <p className="text-truncate card-1-label1">
                                {item?.subcategoryName}
                              </p>
                            </div>
                            <div>
                              {item?.products?.map((item1: any) => (
                                <ProductCard2 key={index} item={item1} />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
