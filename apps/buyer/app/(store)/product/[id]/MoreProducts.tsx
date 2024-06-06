'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import Loader from '../../../../components/Loader';
import {
  BROWSING_HISTORY,
  GET_PRODUCT,
} from '../../../../graphql/queries/index';
import { ProductCard1 } from '../../../../components/cards/product-card-1';

export default function MoreProducts(props: any) {
  // const [loggedIn,setLoggedIn] = useState(false)

  // useEffect(() => {
  //   // getCurrentUser()
  //   checkAuth()
  // }, [])

  // async function checkAuth() {
  //   try {
  //     const token = window.localStorage.getItem("accessToken")
  //     if(token)
  //     setLoggedIn(true)

  //     // else{
  //     //   window.location.href = "/login"
  //     // }
  //   } catch (error) {
  //     console.log(error)
  //   }
  // }

  const { data: getRecentlyViewedProducts, loading } =
    useQuery(BROWSING_HISTORY);

  const { data } = useQuery(GET_PRODUCT, {
    variables: { getProductId: props?.sellerId },
  });

  const product = data?.getProduct?.data?.moreProducts;

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        getRecentlyViewedProducts?.getRecentlyViewedProducts?.items?.length && (
          <>
            <div className="d-flex justify-content-between">
              <h2 className="p-0 mb-5">
                {' '}
                {props.tab == 'seller-tab'
                  ? 'More from seller'
                  : 'Other recommendations for your business'}
              </h2>
            </div>

            <div className={`container-fluid ${!props?.limit && 'my-2'}`}>
              <div className="row">
                {props.tab == 'seller-tab'
                  ? product
                      ?.slice(0, !props?.limit ? 18 : props?.limit)
                      ?.map((item: any, index: any) => {
                        return (
                          <ProductCard1 limit={6} key={item.id} item={item} />
                        );
                      })
                  : getRecentlyViewedProducts?.getRecentlyViewedProducts?.items
                      ?.slice(0, !props?.limit ? 18 : props?.limit)
                      ?.map((item: any, index: any) => {
                        return (
                          <ProductCard1 limit={6} key={item.id} item={item} />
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
