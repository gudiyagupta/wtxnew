import { formatDecimalPrice } from 'apps/buyer/app/app/rfq/accepted-action-needed';
import React from 'react';

const ProductCard2 = (props: any) => {
  const { item } = props;
  return (
    <a className="card card-2" href={`/product/${item.id}`}>
      <div className="container h-100">
        <div className="row p-0 h-auto">
          <div className="col-5 p-0 h-100">
            <img
              onError={({ currentTarget }) => {
                currentTarget.onerror = null; // prevents looping
                currentTarget.src =
                  'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
              }}
              src={
                item.image ||
                'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
              }
              alt="Grocery Ecommerce Template"
              className="card-2-image"
            />
          </div>
          <div className="col-7 p-0  d-flex flex-column">
            <p className="text-truncate card-1-label1 w-100 ms-2 mb-1">
              {item.name}
            </p>
            <p className="ms-2 card-2-label">
              Best-reviewed score: 
              {Number.isInteger(item.rating)
                ? item.rating
                : item.rating?.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </a>
  );
};

export default ProductCard2;
