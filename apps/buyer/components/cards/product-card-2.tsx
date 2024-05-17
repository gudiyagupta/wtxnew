import React from 'react';

const ProductCard2 = (props: any) => {
  const { item } = props;
  return (
    <a className="card card-2" href={`/product/${item.id}`}>
      <div className="container h-100">
        <div className="row p-0 h-100">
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
          <div className="col-7 p-0  d-flex justify-content-center align-items-center">
            <p className="ms-2 card-2-label">
              Best-reviewed score : {item.rating}
            </p>
          </div>
        </div>
      </div>
    </a>
  );
};

export default ProductCard2;
