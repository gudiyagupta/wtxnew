/* eslint-disable react/no-unescaped-entities */
'use client';
import {useQuery } from '@apollo/client';
import Link from 'next/link';
import { SEARCH_PRODUCTS } from '../../../graphql/queries';

export default function TopRanking(props: any) {
  
  const { data } = useQuery(SEARCH_PRODUCTS, {
    variables: {
        sort: { direction: 'asc', field: 'rating' },
      },
  });

  const listTopRankings =  data?.searchProducts?.items

  return (
    <>
      <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
        {!props?.limit && <h3 className="mb-4 text-start">Top Rankings</h3>}
        <div className="row">
          {listTopRankings
            ?.slice(0, !props?.limit ? 18 : props?.limit)
            .map((item: any) => {
              return (
                <div className="col-xl-2 col-lg-3 col-sm-3 col-md-4 col-6 mb-4 m-0 p-1" key={item?.index}>
                  <Link
                    href={`/product/${item?.id}`}
                    className="text-decoration-none text-inherit"
                  >
                    <div className="card card-product">
                      <div className="card-body py-3 text-center">
                        <img
                          src={item?.image}
                          alt="Grocery Ecommerce Template"
                          className="mb-3 img-fluid"
                          style={{ height: '200px', objectFit: 'contain' }}
                        />
                        <p
                          className="text-truncate"
                          style={{ fontSize: '16px' }}
                        >
                          {item?.name}
                        </p>
                        <div className="d-flex justify-content-center">
                          <p
                            className="text-truncate me-3"
                            style={{ fontSize: '14px' }}
                          >
                            USD: {item?.listPrice}
                          </p>
                          <p
                            className="text-truncate"
                            style={{ fontSize: '14px' }}
                          >
                            Unit: {item?.unitType}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
        </div>
      </div>
    </>
  );
}
