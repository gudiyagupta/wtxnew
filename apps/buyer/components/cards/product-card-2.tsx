import React from 'react';

const ProductCard2 = (props: any) => {
  const { item } = props;
  return (
    <div className="card card-product card-2">
      <div className="container h-100">
        <div className="row p-0 h-100">
          <div className="col-5 p-0 h-100">
            <img
              src={item.image}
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
    </div>
  );
};

export default ProductCard2;
