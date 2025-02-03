'use client';

import { useQuery } from '@apollo/client';
import Loader from '../../components/Loader';
import { BROWSING_HISTORY } from '../../graphql/queries/index';
import { ProductCard1 } from '../cards/product-card-1';

export default function ViewBrowsingHistory(props: any) {
  const { data: getRecentlyViewedProducts, loading } =
    useQuery(BROWSING_HISTORY);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        getRecentlyViewedProducts?.getRecentlyViewedProducts?.items?.length >
          0 && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">Your browsing history</h2>
              <a className="text-primary mb-4" href="/browsing-history">
                <u className="btn btn-outline-dark rounded py-1 py-md-3 text-nowrap">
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
              {!props?.limit && <h3 className="mb-4">Your browsing history</h3>}
              <div className="row">
                {getRecentlyViewedProducts?.getRecentlyViewedProducts?.items
                  ?.slice(0, !props?.limit ? 18 : props?.limit)
                  .map((item: any, index: any) => {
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
