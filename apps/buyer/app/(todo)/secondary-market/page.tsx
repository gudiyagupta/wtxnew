'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useQuery, useLazyQuery, ApolloQueryResult } from '@apollo/client';
import {
  LIST_PRODUCT_CATEGORIES,
  SEARCH_PRODUCTS,
} from '../../../graphql/queries';
import Tabs from '../../../components/custom-tab/index';
import { useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { ProductCard1 } from '../../../components/cards/product-card-1';
import { SecondaryMarketCard } from 'apps/buyer/components/cards/secondaryMarket-card';

interface Product {
  key: string;
  name: string;
  // Add other product fields as needed
}

interface Category {
  name: string;
  id: string;
  status: boolean;
}

interface ProductData {
  searchProducts: {
    items: Product[];
    lastKey: string | null;
  };
}

interface CategoryData {
  listProductCategories: {
    items: Category[];
  };
}

export default function TopRanking(props: any) {
  const router = useRouter();
  const [options, setOptions] = useState<any>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [subcategorySearch, setSubcategorySearch] = useState<string>('');
  const [listData, setListData] = useState<Product[]>([]);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const observer = useRef<IntersectionObserver>();

  const { data: productCategories } = useQuery<CategoryData>(
    LIST_PRODUCT_CATEGORIES,
    {
      variables: {
        input: {
          // limit: 100,
        },
      },
    }
  );

  const [fetchProducts, { data, loading, fetchMore }] =
    useLazyQuery<ProductData>(SEARCH_PRODUCTS, {
      variables: {
        input: {
          sort: { direction: 'desc', field: 'createdAt' },
          categoryId: selectedCategory || '',
          lastKey: null,
        },
      },
    });

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts, selectedCategory]);

  useEffect(() => {
    if (productCategories?.listProductCategories?.items.length) {
      const categories = productCategories.listProductCategories.items.map(
        (item: any) => ({
          name: item?.name,
          id: item?.id,
          status: false,
        })
      );

      setOptions([
        {
          name: 'All',
          status: true,
        },
        ...categories,
      ]);
    }
  }, [productCategories]);

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: Category, index1: number) => {
      if (index === index1) {
        setSelectedCategory(opt.id);
        return { ...opt, status: true };
      } else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  useEffect(() => {
    if (data) {
      const newData = data?.searchProducts?.items || [];
      setListData((prevData) => [...prevData, ...newData]);
      setLastKey(data?.searchProducts?.lastKey);
    }
  }, [data]);

  const lastElementRef = useCallback(
    (node: any) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && lastKey) {
          fetchMore({
            variables: {
              input: {
                sort: { direction: 'desc', field: 'createdAt' },
                categoryId: selectedCategory || '',
                lastKey,
              },
            },
          }).then((fetchMoreResult: ApolloQueryResult<ProductData>) => {
            const newData = fetchMoreResult.data.searchProducts.items || [];
            setListData((prevData) => [...prevData, ...newData]);
            setLastKey(fetchMoreResult.data.searchProducts.lastKey);
          });
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, lastKey, fetchMore, selectedCategory]
  );

  useEffect(() => {
    if (subcategorySearch === '') {
      setListData(data?.searchProducts?.items || []);
    } else {
      const filteredData = data?.searchProducts?.items?.filter(
        (product: Product) => {
          const searchTerm = subcategorySearch.toLowerCase();
          const matchesName = product.name.toLowerCase().includes(searchTerm);
          return matchesName;
        }
      );
      setListData(filteredData || []);
    }
  }, [subcategorySearch, data]);

  return (
    <>
      <div
        className={`container-fluid custom-tab-container-1 ${
          !props?.limit && 'my-8'
        } px-7`}
      >
        <div className="d-flex align-items-center w-100 mb-8">
          <div className="container p-0 m-0 max-width-none">
            <div className="row p-0 m-0">
              <div className="col-lg-8 col-md-6 col-12 p-0 d-flex align-items-center">
                <img
                  src="/data/backButton.png"
                  alt="back"
                  className="back-button1 cursor-pointer"
                  onClick={() => router.back()}
                />
                <h2 className="m-0 p-0 ms-2">
                  Products on Secondary Marketplace
                </h2>
              </div>
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form className="d-flex justify-content-evenly" role="search">
                  <select
                    className="form-select me-2"
                    aria-label="Filter by Price Type"
                    // onChange={(e) => handleDropdownChange(e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="fixed">On Fixed Price</option>
                    <option value="auction">On Auction</option>
                  </select>
                  <input
                    className="form-control "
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
        <div className="d-flex justify-content-end">
          <button
            onClick={() => (window.location.href = '/list-order')}
            className="btn btn-primary"
          >
            List Your Product
          </button>
        </div>
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="d-flex flex-wrap gap-8 my-5 mx-12">
            {listData?.map((item: Product, index: number) => {
              const endTime = new Date();
              endTime.setHours(endTime.getHours() + 2 + index);
              const isAuction = index % 2 === 0;
              if (listData.length === index + 1) {
                return (
                  <div ref={lastElementRef} key={item.key}>
                    <SecondaryMarketCard
                      subCategory={true}
                      item={item}
                      limit={5}
                      endTime={endTime}
                      isAuction={isAuction}
                    />
                  </div>
                );
              } else {
                return (
                  <SecondaryMarketCard
                    subCategory={true}
                    key={item.key}
                    item={item}
                    limit={5}
                    endTime={endTime}
                    isAuction={isAuction}
                  />
                );
              }
            })}
          </div>
        </div>
        {loading && <Loader />}
        {!loading && !listData.length && <NoDataFound />}
      </div>
    </>
  );
}
