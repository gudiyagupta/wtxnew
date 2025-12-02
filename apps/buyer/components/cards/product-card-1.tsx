import { BUYER_PRODUCT_VIEWED } from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import React from 'react';
import "./prod-card.css"
import { useConvertedPrice } from 'apps/buyer/utils/currency';

export const ProductCard1 = (props: any) => {
  const { item, limit, category, subCategory } = props;
  const { convertPrice } = useConvertedPrice();
  return (
    <div
    ref={props?.prodref}
      className={`${
        limit === 5 ? 'col-xl-2-3' : 'col-xl-3'
      } col-lg-4 col-md-6 col-12 mb-4 m-0 p-1`}
    >
      <a
        onClick={(e) => {
          e.preventDefault();
          if (item?.id) {
            // Mixpanel tracking
            trackMixpanelEvent(BUYER_PRODUCT_VIEWED, {
              product_id: item.id,
            });

            // Navigate to the product page
            window.location.href = `/product/${item.id}`;
          }
        }}
        href="#"
        className="text-decoration-none text-inherit"
      >
        <div className="card card-product card-1">
          <div className="card-body text-center py-3 text-center bg-transparent">
            <img
              onError={({ currentTarget }) => {
                currentTarget.onerror = null; // prevents looping
                currentTarget.src =
                  'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
              }}
              src={
                item?.image ||
                'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
              }
              alt="Grocery Ecommerce Template"
              className="mb-3 img-fluid card-1-image"
            />
            <div className="d-flex flex-column align-items-start">
              <p className="text-truncate card-1-label1 w-100 text-left">
                {item?.name || 'Product Name'}
              </p>

              {/* {item?.discountedPrice!==null ? ( */}

              {/* <p className="card-1-label">
                  Price:{' '}
                  <span className="text-strike-through">
                    ${item?.unitPrice}
                  </span>
                  <span className="ms-2 fw-bold">${item?.discountedPrice && item?.discountedPrice}</span>
                </p> */}
              {/* ) : ( */}
                   <div className="price-section">
  {item?.discountedPrice > 0 ? (
    <>
      <span className="current-price">{convertPrice(item?.discountedPrice)}</span>
      {item?.unitPrice && (
        <span className="original-price">{convertPrice(item?.unitPrice)}</span>
      )}
    </>
  ) : (
    item?.unitPrice && (
      <span className="current-price">{convertPrice(item?.unitPrice)}</span>
    )
  )}
  <span className="price-unit">Per {item?.unitType}</span>
</div>
                {/* <p className="card-1-label">
                  {item?.unitPrice
                    ? `Price: $${item?.unitPrice}`
                    : 'Price: N/A'}
                </p> */}
              {/* )}  */}

              <p className="mb-0 font-size-14">
                Min. Order : {item?.minQuantity || '0'}{' '}
              </p>
              {category && (
                <p className="mb-0 font-size-14">
                  Review Score: {item?.rating || 0}
                </p>
              )}
            </div>
          </div>
        </div>
      </a>
    </div>
  );
};
