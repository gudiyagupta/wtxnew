'use client';

import { useQuery } from '@apollo/client';
import Loader from '../../components/Loader';
import { BROWSING_HISTORY } from '../../graphql/queries/index';
import { ProductTile } from '../cards/ProductTile';
import { FiArrowUpRight } from "react-icons/fi";


export default function ViewBrowsingHistory(props: any) {
  const { data: getRecentlyViewedProducts, loading } =
    useQuery(BROWSING_HISTORY);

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
        getRecentlyViewedProducts?.getRecentlyViewedProducts?.items?.length >
          0 && (
          <>
            <div className="d-flex mx-3 mt-10 justify-content-between">
              <h2 className="p-0 mb-5">Your browsing history</h2>
              <a className="text-primary mb-4" href="/browsing-history">
              <u className="fw-bold py-1 py-md-3 text-decoration-none">
                  View All <FiArrowUpRight size={20} />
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
                  ?.slice(0, props?.limit || 4)
                  .map((p: any) => (
                    <div key={p.id} className="col-lg-3 col-md-6 col-12 mb-4">
                      <ProductTile
                        id={p.id}
                        image={p.image}
                        title={p.name}
                        priceLabel={p.unitPrice ? `$${p.unitPrice}` : undefined}
                        discountedPrice={p.discountedPrice ? `$${p.discountedPrice}` : undefined}
                        unitType={p.unitType}
                        rating={p.rating?.toFixed(1)}
                        meta={p.productCategoryName && p.productSubCategoryName 
                          ? `${p.productCategoryName}, ${p.productSubCategoryName}` 
                          : p.productCategoryName || p.productSubCategoryName || undefined}
                        minOrder={p.minQuantity ? `Min. order - ${p.minQuantity}` : undefined}
                        href={`/product/${p.id}`}
                        variant="compact"
                      />
                    </div>
                  ))}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
