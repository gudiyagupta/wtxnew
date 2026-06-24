'use client';
import React from 'react';
import { useQuery } from '@apollo/client';
import { formatUnit } from '@wtx/helper';
import { TopRankings } from 'apps/buyer/graphql/queries';

const TrendingProducts: React.FC = () => {
  const { data: listTopRankings, loading } = useQuery(TopRankings, {
    variables: {
      isCallFromHome: true,
    },
  });

  if (loading) {
    return <div className="text-center fs-2 my-4">Loading...</div>;
  }

  return (
    <section className="container my-5">
      <div className="d-flex justify-content-between align-items-center pb-8">
        <h2 className="fs-1">Trending Products</h2>
        <a className="text-primary mb-3" href="/top-ranking">
          <u className="btn btn-outline-dark rounded py-1 py-md-3">View more</u>
        </a>{' '}
      </div>

      <div className="row mt-3">
        {listTopRankings?.topRankingProducts?.items?.slice(0,4).flatMap((item: any) =>
          item?.products?.slice(0,3).map((product: any, index: number) => (
            <div key={product.id || index} className="col-md-4 col-sm-6 mb-4" onClick={()=>{
              window.location.href=`/product/${product?.id}`
            }}>
              <div className="card border rounded cursor-pointer">
                <img
                  src={product.image}
                  className="card-img-top rounded"
                  alt={product.name}
                  style={{ height: '293px', objectFit: 'cover' }}
                />
                <div className="card-body text-center">
                  <h5 className="fw-bold pt-4 text-start pb-4">
                    {product.name}
                  </h5>
                  <div className="d-flex ">
                    <p className="text-muted p-0 m-0 me-2">
                      Price: ${product.unitPrice}
                    </p>
                    <p className="text-muted p-0 m-0">
                      Unit: {formatUnit(product.unitType)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default TrendingProducts;
