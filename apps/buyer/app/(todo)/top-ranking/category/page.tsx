/* eslint-disable react/no-unescaped-entities */
'use client';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import Link from 'next/link';
import { SEARCH_PRODUCTS } from '../../../../graphql/queries';
import { TableHeader } from '@wtx/shared/ui';
import { ProductCard1 } from '../../../../components/cards/product-card-1';

export default function TopRanking(props: any) {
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
          !props?.limit && 'my-5'
        } px-7`}
      >
        <TableHeader
          searchPlaceholder="Search"
          // onChange={(e: any) => {
          //   setSearchParam(e.target.value);
          // }}
          // handleChange={(e: any) => setSelectFilter(e.target.value)}
        />

        {/* {!props?.limit && <h3 className="mb-4 text-start">Top Rankings</h3>} */}
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="row p-0">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9]
              ?.slice(0, !props?.limit ? 18 : props?.limit)
              .map((item: any) => {
                return (
                 <ProductCard1 category={true} key={item} limit={5} />
                );
              })}
          </div>
        </div>
      </div>
    </>
  );
}
