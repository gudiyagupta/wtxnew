import React from 'react';

export const ProductCard1 = (props: any) => {
  const { item, limit, category, subCategory } = props;
  return (
    <div
      className={`${
        limit === 5 ? 'col-xl-2-3' : 'col-xl-2'
      } col-lg-4 col-md-6 col-12 mb-4 m-0 p-1`}
    >
      <a
        href={`${item?.id ? `/product/${item?.id}` : '#'}`}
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
              {/* {(category || subCategory) && (
                <p className="w-100 multiline-truncate font-size-14 fw-bold text-left">
                  Fresh Chinese garlic wholesale export prefential price and
                  fresh branded exports
                </p>
              )} */}
              <p className="text-truncate card-1-label1 w-100 text-left">
                {item?.name || 'Product Name'}
              </p>
              {item?.discountedPrice ? (
                <p className="card-1-label">
                  Price:{' '}
                  <span className="text-strike-through">
                    ${item?.unitPrice}
                  </span>
                  <span className="ms-2 fw-bold">${item?.discountedPrice}</span>
                </p>
              ) : (
                <p className="card-1-label">
                  {item?.unitPrice
                    ? `Price: $${item?.unitPrice}`
                    : 'Price: N/A'}
                </p>
              )}

              <p className="mb-0 font-size-14">
                Min. Order : {item?.minQuantity || 'N/A'}{' '}
              </p>
              {category && (
                <p className="mb-0 font-size-14">
                  Popularity Score: {item?.rating || 0}
                </p>
              )}
              {/* {category && (
                <p className="mb-0 font-size-14">14 days in top 3</p>
              )} */}
            </div>
          </div>
        </div>
      </a>
    </div>
  );
};
