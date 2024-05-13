'use client';

import { useQuery } from '@apollo/client';
import Loader from '../../components/Loader';
import { SEARCH_PRODUCTS } from '../../graphql/queries/index';
import { ProductCard1 } from '../cards/product-card-1';

export default function ViewBrowsingHistory(props: any) {
  const { data: listTopRankings, loading } = useQuery(SEARCH_PRODUCTS, {
    variables: {
      input: {
        sort: { direction: 'desc', field: 'createdAt' },
      },
    },
  });

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        listTopRankings?.searchProducts?.items && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">Your browsing history</h2>
              <a className="text-primary" href="/browsing-history">
                <u>View more</u>
                <img
                  src="/data/next.png"
                  alt="Grocery Ecommerce Template"
                  className="arrowRight1"
                />
              </a>
            </div>
            <div className={`container-fluid ${!props?.limit && 'my-5'}`}>
              {!props?.limit && <h3 className="mb-4">Your browsing history</h3>}
              <div className="row">
                {listTopRankings?.searchProducts?.items
                  ?.slice(0, !props?.limit ? 18 : props?.limit)
                  .map((item: any, index: any) => {
                    return (
                      <ProductCard1
                        limit={6}
                        key={item.id}
                        item={{
                          image:
                            'https://t4.ftcdn.net/jpg/01/33/97/33/360_F_133973378_UVcL2YBMV6bzaZTEE6rfVeEcIHZpRDIl.jpg',
                        }}
                      />
                    );
                  })}
              </div>
            </div>
          </>
        )
      )}
    </>
  );
}
