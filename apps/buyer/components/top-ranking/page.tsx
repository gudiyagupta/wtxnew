'use client';

import { useQuery } from '@apollo/client';
import { SEARCH_PRODUCTS } from '../../graphql/queries/index';
import Loader from '../../components/Loader';
import { useState } from 'react';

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
              <a
                className="text-primary"
                // href="/top-ranking"
                href="/register"
              >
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
                        className="col-xl-2 col-lg-3 col-sm-3 col-md-4 col-6 mb-4 m-0 p-1"
                      >
                        <a
                          // href={`/product/${item?.id}`}
                          href="/register"
                          className="text-decoration-none text-inherit"
                        >
                          <div className="card card-product">
                            <div className="card-body py-3 text-center">
                              <img
                                src={item?.image}
                                alt="Grocery Ecommerce Template"
                                className="mb-3 img-fluid"
                                style={{ height: '200px', objectFit: 'cover' }}
                              />
                              <p
                                className="text-truncate"
                                style={{ fontSize: '16px' }}
                              >
                                {item?.name}
                              </p>
                              <div
                                className="d-flex justify-content-center"
                                style={{ height: '50px' }}
                              >
                                {!show.includes(index) ? (
                                  <a
                                    style={{
                                      cursor: 'pointer',
                                      textAlign: 'left',
                                      fontSize: '12px',
                                      color: 'rgb(53,173,26)',
                                    }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      e.preventDefault();
                                      setShow([...show, index]);
                                    }}
                                  >
                                    Click for current price
                                  </a>
                                ) : (
                                  <p
                                    className="text-truncate me-3"
                                    style={{ fontSize: '14px' }}
                                  >
                                    USD: <a>{item?.listPrice}</a>
                                  </p>
                                )}
                                <p className="" style={{ fontSize: '14px' }}>
                                  Unit: {item?.unitType}
                                </p>
                              </div>
                            </div>
                          </div>
                        </a>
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
