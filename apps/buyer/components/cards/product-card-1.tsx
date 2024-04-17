import React from 'react';

export const ProductCard1 = (props: any) => {
  const { item, limit } = props;
  return (
      <div
        key={item.id}
        className={`${limit === 5 ? 'col-xl-2-3' : 'col-xl-2'} col-lg-4 col-md-6 col-12 mb-4 m-0 p-1`}
      >
        <a
          href={`/product/${item?.id}`}
          className="text-decoration-none text-inherit"
        >
          <div className="card card-product card-1">
            <div className="card-body text-center py-3 text-center bg-transparent">
              <img
                src={item?.image || '/data/NoImage.png'}
                alt="Grocery Ecommerce Template"
                className="mb-3 img-fluid card-1-image"
              />
              <div className="d-flex flex-column align-items-start">
                <p className="text-truncate card-1-label1 w-100">
                  {item?.name || 'N/A'}
                </p>
                <p className="card-1-label">{ item.listPrice ? `Price: $${item.listPrice}` : 'N/A'}</p>
                <p className="" style={{ fontSize: '14px' }}>
                  Min Order : 10 tons
                </p>
              </div>
            </div>
          </div>
        </a>
      </div>
  );
};
