'use client';
import { useQuery } from '@apollo/client';
import { GET_PRODUCT_SUBCATEGORY } from '../../../../graphql/queries';
import { ProductCard1 } from '../../../../components/cards/product-card-1';
import Loader from '../../../../components/Loader';
import NoDataFound from '../../../../components/no-data-found';
import { useEffect, useState } from 'react';

export default function SubCategories(props: any) {
  const id = props?.params?.id;
  const [subcategorySearch, setSubcategorySearch] = useState('');
  const [listData, setListData] = useState<any>([]);
  // const router = useRouter();

  const { data: subCategory, loading } = useQuery(GET_PRODUCT_SUBCATEGORY, {
    variables: {
      getProductSubCategoryId: id,
    },
  });
  useEffect(() => {
    if (subCategory) {
      if (subcategorySearch === '') {
        setListData(subCategory?.getProductSubCategory?.data?.products);
      } else {
        const filteredData =
          subCategory?.getProductSubCategory?.data?.products?.filter(
            (product: any) => {
              const searchTerm = subcategorySearch.toLowerCase();

              const matchesName = product.name
                .toLowerCase()
                .includes(searchTerm);

              return matchesName;
            }
          );
        setListData(filteredData);
      }
    }
  }, [subcategorySearch, subCategory]);
console.log("data")
  return (
    <>
      <div
        className={`container-fluid custom-tab-container ${
          !props?.limit && 'my-4'
        } px-7`}
      >
        <div
          className="top-banner-sub-category"
          style={{
            backgroundImage: `url(https://us.123rf.com/450wm/marya8340mailru/marya8340mailru2211/marya8340mailru221100003/195856356-eco-friendly-paper-shop-bag-with-raw-organic-green-vegetables-isolated-on-white-background-flat-lay.jpg?ver=6)`,
          }}
        >
          <h1 className="top-banner-sub-category-title">
            {subCategory?.getProductSubCategory?.data?.name}
          </h1>
          <h5 className="top-banner-sub-category-title1">
            Discover new and trending products
          </h5>
        </div>
        <div className="d-flex align-items-center w-100">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0 justify-content-end">
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form className="d-flex justify-content-end" role="search">
                  <input
                    className="form-control max-width-none"
                    type="search"
                    value={subcategorySearch}
                    placeholder="Search"
                    aria-label="Search"
                    onChange={(e) => setSubcategorySearch(e.target.value)}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          {loading ? (
            <Loader />
          ) : (
            <div className="row p-0">
              {listData?.length > 0 ? (
                listData?.map((item: any) => {
                  return (
                    <ProductCard1
                      subCategory={true}
                      key={item.key}
                      item={item}
                      limit={5}
                    />
                  );
                })
              ) : (
                <NoDataFound />
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
