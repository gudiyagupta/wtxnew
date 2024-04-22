/* eslint-disable react/no-unescaped-entities */
'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import Link from 'next/link';
import { SEARCH_PRODUCTS } from '../../../../graphql/queries';
import { TableHeader } from '@wtx/shared/ui';
import { ProductCard1 } from '../../../../components/cards/product-card-1';
import { useRouter } from 'next/navigation';

export default function TopRanking(props: any) {
  const router = useRouter();
  const { data } = useQuery(SEARCH_PRODUCTS, {
    variables: {
      sort: { direction: 'asc', field: 'rating' },
    },
  });

  const listTopRankings = data?.searchProducts?.items;

  return (
    <>
      <div
        className={`container-fluid custom-tab-container ${
          !props?.limit && 'my-4'
        } px-7`}
      >
        <div className="d-flex align-items-center w-100">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0">
              <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
                <img
                  src="/data/backButton.png"
                  alt="back"
                  className="back-button1 cursor-pointer"
                  onClick={() => router.back()}
                />
                <h2 className="m-0 p-0 ms-2">Top Ranking : Fresh Garlic</h2>
              </div>
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form
                  className="d-flex justify-content-end"
                  role="search"
                  // onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control max-width-none"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* {!props?.limit && <h3 className="mb-4 text-start">Top Rankings</h3>} */}
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="row p-0">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9]
              ?.slice(0, !props?.limit ? 18 : props?.limit)
              .map((item: any) => {
                return (
                  <ProductCard1
                    category={true}
                    key={item}
                    item={{
                      image:
                        'https://cdn.pixabay.com/photo/2018/05/21/21/23/garlic-3419544_1280.jpg',
                    }}
                    limit={5}
                  />
                );
              })}
          </div>
        </div>
      </div>
    </>
  );
}
