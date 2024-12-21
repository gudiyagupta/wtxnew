'use client';

import { useQuery } from '@apollo/client';
import Loader from '../../components/Loader';
import { SECONDARY_PRODUCT_LIST } from '../../graphql/queries/index';
import { SecondaryMarketCard } from '../cards/secondaryMarket-card';

export default function SecondaryMarket(props: any) {
  // const { data: listSecondaryProduct, loading } = useQuery(SECONDARY_PRODUCT_LIST, {
  //   variables: {
  //     input: {
  //       sort: { direction: 'desc', field: 'createdAt' },
  //       isHomePage: true,
  //     },
  //   },
  // });
  const { data: listSecondaryProduct, loading } = useQuery(
    SECONDARY_PRODUCT_LIST
  );

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        listSecondaryProduct?.secondaryProductList?.items?.length > 0 && (
          <>
            <div className="d-flex mx-3 justify-content-between">
              <h2 className="p-0 mb-5">Secondary Marketplace</h2>
              <a className="text-primary" href="/secondary-market">
                <u>View more</u>
                <img
                  src="/data/next.png"
                  alt="Grocery Ecommerce Template"
                  className="arrowRight1"
                />
              </a>
            </div>
            <div className={` ${!props?.limit && 'my-5'}`}>
              {!props?.limit && <h3 className="mb-4">Secondary Marketplace</h3>}
              <div className="d-flex gap-4 flex-wrap justify-content-center mx-10">
                {listSecondaryProduct?.secondaryProductList?.items
                  ?.slice(
                    0,
                    !props?.limit
                      ? listSecondaryProduct?.secondaryProductList?.items
                          ?.length
                      : props?.limit
                  )
                  .map((item: any, index: any) => {
                    const endTime = new Date();
                    endTime.setHours(endTime.getHours() + 2 + index);
                    return (
                      <SecondaryMarketCard
                        limit={4}
                        key={item.id}
                        item={item}
                        endTime={endTime}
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
