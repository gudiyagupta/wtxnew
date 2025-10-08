'use client';
// third-party
import { useLazyQuery, useQuery } from '@apollo/client';
import { useCallback, useEffect, useState } from 'react';
// custom
import Loader from '../../../../components/Loader';
import { ProductCard1 } from '../../../../components/cards/product-card-1';
import { elasticSearchRequest } from 'apps/buyer/utils/functions';
// api
import {
  GET_PRODUCT,
  SEARCH_PRODUCT_LIST_DATA,
} from '../../../../graphql/queries/index';

export default function MoreProducts(props: any) {

  const [loading, setLoading] = useState<boolean>(false);
  // const [lastKey, setLastKey] = useState<string | null>(null);
  const [ProductListData, setProductListData] = useState<any>([]);
  // const [ListProducts] = useLazyQuery(SEARCH_PRODUCT_LIST_DATA);

  const { data } = useQuery(GET_PRODUCT, {
    variables: { getProductId: props?.sellerId },
    skip: !props?.sellerId || props?.tab !== 'seller-tab'
  });

  const product = data?.getProduct?.data?.moreProducts;
  // const getProductList = async (isLoadMore: any = false) => {
  //   setLoading(true);
  //   try {
  //     const { data } = await ListProducts({
  //       variables: {
  //         input: {
  //           productCategoryId: props?.ProductDetail?.productCategoryId,
  //           productSubCategoryId: props?.ProductDetail?.productSubCategoryId,
  //           active: true,
  //           lastKey: isLoadMore ? lastKey : null,
  //         },
  //       },
  //     });

  //     if (data?.listProducts?.success) {
  //       const list = data?.listProducts?.items?.map((item: any) => {
  //         return {
  //           name: item?.name,
  //           unitPrice: `$ ${item?.unitPrice}`,
  //           minQuantity: item?.minQuantity,
  //           discountedPrice: `$ ${item?.discountedPrice}`,
  //           rating: item?.rating,
  //           id: item?.id,
  //           image: item?.image,
  //         };
  //       });
  //       const FilteredData = list?.filter(
  //         (newItem: any) => newItem.id!== props?.ProductDetail?.id
  //       );

  //       setProductListData((prevData: any) =>
  //         isLoadMore ? [...prevData, ...FilteredData] : FilteredData
  //       );
  //       setLastKey(data?.listProducts?.lastKey || null);
  //       // setProductListData(list);

  //       setLoading(false);
  //     } else {
  //       // toast.error(data?.ListProducts?.message);
  //       setLoading(false);
  //     }
  //   } catch (err: any) {
  //     console.log(err);
  //     // toast.error(err.message);
  //     setLoading(false);
  //   }
  // };


  // const handleScroll = useCallback(() => {
  //   const { scrollTop, scrollHeight, clientHeight } = document.documentElement;

  //   // Check if the user has scrolled to the bottom (or near the bottom)
  //   if (scrollTop + clientHeight >= scrollHeight - 10 && lastKey && !loading) {
  //     console.log('Reached bottom, loading more items...');
  //     getProductList(true); // Load more products if lastKey exists
  //   }
  // }, [loading, lastKey]);
  // useEffect(() => {
  //   getProductList();
  // }, []);
  // useEffect(() => {
  //   window.addEventListener('scroll', handleScroll);
  //   return () => window.removeEventListener('scroll', handleScroll);
  // }, [handleScroll]);
  const getProductList = async () => {
    if (props.tab === 'seller-tab') return;

    setLoading(true);
    try {
      const body = {
        from: 0,
        size: 5,
        query: {
          bool: {
            must: [
              { term: { active: true } },
              {
                term: {
                  'productCategoryId.keyword': props?.ProductDetail?.productCategoryId,
                },
              },
            ],
          },
        },
        sort: [
          {
            createdAt: {
              order: 'desc',
            },
          },
        ],
      };


      const res = await elasticSearchRequest(body);

      const list = res?.hits?.hits?.map((hit: any) => {
        const item = hit._source;
        return {
          name: item?.name,
          unitPrice: item?.unitPrice,
          minQuantity: item?.minQuantity,
          unitType: item?.unitType,
          discountedPrice: item?.discountedPrice,
          rating: item?.rating,
          id: item?.id,
          image: item?.image,
        };
      });

      setProductListData(list);
    } catch (err: any) {
      console.error('Elasticsearch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProductList();
  }, []);

  return (
    <>
      {loading ? (
        <Loader />
      ) : (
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
              {props.tab == 'seller-tab' ? (
                product?.length > 0 ? (
                  product
                    ?.slice(0, !props?.limit ? 18 : props?.limit)
                    ?.map((item: any, index: any) => {
                      return (
                        <ProductCard1 limit={6} key={item.id} item={item} />
                      );
                    })
                ) : (
                  <>
                    <div className="d-flex justify-content-center align-items-center h-25">
                      <h3 className="m-0 text-muted py-4">
                        <i className="fa fa-warning me-2" />
                        No Product Available
                      </h3>
                    </div>
                  </>
                )
              ) : ProductListData?.length > 0 ? (
                ProductListData?.slice(
                  0,
                  !props?.limit ? 18 : props?.limit
                )?.map((item: any, index: any) => {
                  return <ProductCard1 limit={6} key={item.id} item={item} />;
                })
              ) : (
                <>
                  <div className="d-flex justify-content-center align-items-center h-25">
                    <h3 className="m-0 text-muted py-4">
                      <i className="fa fa-warning me-2" />
                      No Product Available
                    </h3>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
