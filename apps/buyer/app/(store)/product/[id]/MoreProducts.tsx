'use client';
// third-party
import { useQuery } from '@apollo/client';
// custom
import Loader from '../../../../components/Loader';
import { ProductCard1 } from '../../../../components/cards/product-card-1';
// api
import { PRODUCTS_BY_SELLER_ID } from '../../../../graphql/queries/index';

export default function MoreProducts(props: any) {
  // Seller's other products: fetch via productsBySellerId (sellerId from getProduct.seller.id)
  const { data: sellerProductsData, loading: sellerProductsLoading } = useQuery(
    PRODUCTS_BY_SELLER_ID,
    {
      variables: {
        input: {
          sellerId: props?.sellerId,
          limit: 10,
        },
      },
      skip: !props?.sellerId || props?.tab !== 'seller-tab',
    }
  );

  const sellerProducts =
    sellerProductsData?.productsBySellerId?.items ?? [];

  // Related products: use moreProducts from getProduct (passed from parent), max 6
  const relatedProducts =
    props?.tab === 'product-tab'
      ? (props?.moreProducts ?? []).slice(0, 6)
      : [];

  const isSellerTab = props?.tab === 'seller-tab';
  const products = isSellerTab ? sellerProducts : relatedProducts;
  const loadingState = isSellerTab ? sellerProductsLoading : false;
  const hasProducts = Array.isArray(products) && products.length > 0;

  return (
    <>
      {loadingState ? (
        <Loader />
      ) : (
        <>
          <div className="d-flex justify-content-between">
            <h2 className="p-0 mb-5">
              {props.tab === 'seller-tab'
                ? `${props?.sellerName ?? ''} Other Products`
                : 'Related Products'}
            </h2>
          </div>

          <div className={`container-fluid ${!props?.limit && 'my-2'}`}>
            <div className="row">
              {hasProducts ? (
                products
                  .slice(0, !props?.limit ? 18 : props?.limit)
                  .map((item: any, index: any) => {
                    const cardItem =
                      props.tab === 'seller-tab'
                        ? {
                            id: item.id,
                            name: item.name,
                            image: item.image || item?.images?.[0]?.url,
                            unitPrice: item.unitPrice,
                            discountedPrice: item.discountedPrice,
                            minQuantity: item.minQuantity,
                            unitType: item.unitType,
                            rating: item.rating,
                          }
                        : item;
                    return (
                      <ProductCard1
                        limit={6}
                        key={item.id || index}
                        item={cardItem}
                      />
                    );
                  })
              ) : (
                <div className="d-flex justify-content-center align-items-center h-25">
                  <h3 className="m-0 text-muted py-4">
                    <i className="fa fa-warning me-2" />
                    No Product Available
                  </h3>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
