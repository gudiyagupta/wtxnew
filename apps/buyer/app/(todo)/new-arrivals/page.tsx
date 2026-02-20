'use client';
// third-party
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
// graphql queries
import { LIST_PRODUCT_CATEGORIES } from '../../../graphql/queries';
// custom
import Tabs from '../../../components/custom-tab/index';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { ProductCard1 } from '../../../components/cards/product-card-1';
import { elasticSearchRequest } from 'apps/buyer/utils/functions';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';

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
  const debouncedSubcategorySearch = useDebounce(subcategorySearch, 1000);
  const [listData, setListData] = useState<Product[]>([]);
  const [page, setPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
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
  const shouldClause = useMemo(() => {
    const search = debouncedSubcategorySearch?.trim();
    if (!search) return [];

    return [
      {
        query_string: {
          query: `*${search}*`,
          fields: ['name', 'id'],
          default_operator: 'AND',
        },
      },
    ];
  }, [debouncedSubcategorySearch]);

  const fetchProducts = async (reset = false) => {
    setLoading(true);
    try {
      const mustConditions: any[] = [{ match: { active: true } }];

      if (selectedCategory) {
        mustConditions.push({ match: { productCategoryId: selectedCategory } });
      }

      const body: any = {
        query: {
          bool: {
            must: mustConditions,
            ...(shouldClause.length > 0 && {
              should: shouldClause,
              minimum_should_match: 1,
            }),
          },
        },
        from: reset ? 0 : page * (props?.limit || 10),
        size: props?.limit || 10,
        sort: [{ createdAt: { order: 'desc' } }],
      };

      const res = await elasticSearchRequest(body);
      const hits = res?.hits?.hits || [];
      const newItems = hits.map((h: any) => ({ key: h._id, ...h._source }));

      setListData((prev) => (reset ? newItems : [...prev, ...newItems]));
      setHasMore(hits.length === (props?.limit || 10));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(true);
  }, [selectedCategory, debouncedSubcategorySearch]);

  useEffect(() => {
    if (page === 0) return;
    fetchProducts();
  }, [page]);

  useEffect(() => {
    if (productCategories?.listProductCategories?.items?.length) {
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
    setActiveTabIndex(index);
    const updatedStatus = options.map((opt: Category, index1: number) => {
      if (index === index1) {
        setSelectedCategory(opt.id || '');
        return { ...opt, status: true };
      } else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  const lastElementRef = useCallback(
    (node: any) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );

  return (
    <>
      <div
        className={`container-fluid custom-tab-container-1 mt-15 ${
          !props?.limit && 'my-5'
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
                <h2 className="m-0 p-0 ms-2">New Arrivals</h2>
              </div>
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
        <div className="overflow-hidden t-scroll">
          <Tabs options={options} updateState={updateOptions} activeIndex={activeTabIndex}/>
        </div>
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="row p-0">
          {listData?.map((item: Product, index: number) => {
              if (listData?.length === index + 1) {
                return (
                  // <div ref={lastElementRef} key={item.key}>
                    <ProductCard1
                      subCategory={true}
                      item={item}
                      limit={5}
                      key={item.key}
                      prodref={lastElementRef}
                    />
                  // </div>
                );
              } else {
                return (
                  <ProductCard1
                    subCategory={true}
                    key={item.key}
                    item={item}
                    limit={5}
                  />
                );
              }
            })}
          </div>
        </div>
        {loading && <Loader />}
        {!loading && !listData?.length && <NoDataFound type="Data" />}
      </div>
    </>
  );
}
