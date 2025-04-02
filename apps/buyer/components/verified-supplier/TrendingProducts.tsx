import { GRAPES, ONION, ORANGE } from 'apps/buyer/assets';
import React from 'react';

const products = [
  {
    name: 'Onion',
    image: ONION,
    link: '#',
    unit: 'Kilograms',
  },
  {
    name: 'Orange',
    image: ORANGE,
    link: '#',
    unit: 'Kilograms',
  },
  {
    name: 'Grapes',
    image: GRAPES,
    link: '#',
    unit: 'Kilograms',
  },
];

const TrendingProducts: React.FC = () => {
  return (
    <section className="container my-5">
      <div className="d-flex justify-content-between align-items-center pb-8">
        <h2 className="fs-1">Trending Products</h2>
        <button className="btn btn-outline-dark px-4 py-4">View More</button>
      </div>

      <div className="row mt-3">
        {products.map((product, index) => (
          <div key={index} className="col-md-4 col-sm-6 mb-4">
            <div className="card border rounded">
              <img
                src={product.image.src}
                className="card-img-top rounded"
                alt={product.name}
                style={{ height: '293px', objectFit: 'cover' }}
              />
              <div className="card-body text-center">
                <h5 className="fw-bold pt-4 text-start pb-4">{product.name}</h5>
                <div className="d-flex ">
                  <a href={product.link} className="text-success fw-bold me-2">
                    Click for current Price
                  </a>
                  <p className="text-muted p-0 m-0">Unit: {product.unit}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default TrendingProducts;
