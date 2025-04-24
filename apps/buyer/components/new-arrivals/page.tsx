'use client';

import { useQuery } from '@apollo/client';
import Loader from '../../components/Loader';
import { SEARCH_PRODUCTS } from '../../graphql/queries/index';
import { useState } from 'react';
import { ProductCard1 } from '../cards/product-card-1';

export default function NewArrivalProducts(props: any) {
  const [show, setShow] = useState<any>([]);
  const { data: listTopRankings, loading } = useQuery(SEARCH_PRODUCTS, {
    variables: {
      input: {
        sort: { direction: 'desc', field: 'createdAt' },
        isHomePage: true,
      },
    },
  });

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        listTopRankings?.searchProducts?.items?.length > 0 && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">New Arrivals</h2>
              <a className="text-primary mb-4" href="/new-arrivals">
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
              {!props?.limit && <h3 className="mb-4">New Arrivals</h3>}
              <div className="row">
                {listTopRankings?.searchProducts?.items
                  ?.slice(0, !props?.limit ? 18 : props?.limit)
                  ?.map((item: any, index: any) => {
                    return <ProductCard1 limit={4} key={item.id} item={item} />;
                  })}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
