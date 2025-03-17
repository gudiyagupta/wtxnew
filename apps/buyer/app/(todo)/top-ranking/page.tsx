'use client';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { LIST_PRODUCT_CATEGORIES, TopRankings } from '../../../graphql/queries';
import Tabs from '../../../components/custom-tab/index';
import { useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';

export default function TopRanking(props: any) {
  const router = useRouter();
  const [options, setOptions] = useState<any>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>();
  const [subcategorySearch, setSubcategorySearch] = useState('');
  const [listData, setListData] = useState<any>([]);

  const { data, loading } = useQuery(TopRankings, {
    variables: {
      categoryId: selectedCategory ? selectedCategory : '',
    },
  });

  const { data: productCategories } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        // limit: 100,
      },
    },
  });

  useEffect(() => {
    if (productCategories?.listProductCategories?.items.length) {
      const categories = productCategories?.listProductCategories?.items.map(
        (item: any) => {
          return {
            name: item?.name,
            id: item?.id,
            status: false,
          };
        }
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
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) {
        setSelectedCategory(opt.id);
        return { ...opt, status: true };
      } else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };
  useEffect(() => {
    if (data) {
      if (subcategorySearch === '') {
        setListData(data?.topRankingProducts?.items);
      } else {
        const filteredData = data?.topRankingProducts?.items?.filter(
          (product: any) => {
            const searchTerm = subcategorySearch.toLowerCase();

            const matchesName = product.subcategoryName
              .toLowerCase()
              .includes(searchTerm);

            return matchesName;
          }
        );
        setListData(filteredData);
      }
    }
  }, [subcategorySearch, data]);
  // const listTopRankings = data?.topRankingProducts?.items;

  return (
    <>
      <div
        className={`container-fluid custom-tab-container mt-15 ${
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
                <h2 className="m-0 p-0 ms-2">Top Ranking</h2>
              </div>
              <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                <form
                  className="d-flex justify-content-end"
                  role="search"
                  // onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control max-width-none"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    value={subcategorySearch}
                    onChange={(e) => setSubcategorySearch(e.target.value)}
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="overflow-hidden">
          <Tabs options={options} updateState={updateOptions} />
        </div>
        {listData?.length > 0 ? (
          <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
            <div className="row p-0">
              {listData?.map((item: any) => {
                return (
                  <div
                    key={item}
                    className="col-xl-4 col-lg-6 col-md-6 col-12 p-0"
                  >
                    <div className="card card-3 overflow-y-scroll">
                      <div
                        className="d-flex justify-content-between"
                        style={{ height: '50px' }}
                      >
                        <p className="text-truncate card-3-label1">
                          {item?.subcategoryName}
                        </p>
                        <img
                          src="/data/next.png"
                          onClick={() =>
                            router.push(
                              `/top-ranking/category/${item?.subcategoryId}`
                            )
                          }
                          alt="Grocery Ecommerce Template"
                          className="arrowRight"
                        />
                      </div>
                      <div
                        className="container p-0"
                        style={{ height: '230px' }}
                      >
                        <div className="row w-100 h-100 m-0">
                          {item?.products.map((item1: any, index: number) => (
                            <a
                              key={item1}
                              href={`/product/${item1.id}`}
                              className="col-4 p-1 h-100 cursor-pointer"
                            >
                              <img
                                onError={({ currentTarget }) => {
                                  currentTarget.onerror = null; // prevents looping
                                  currentTarget.src =
                                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                                }}
                                src={
                                  item1?.image ||
                                  'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                                }
                                alt="Grocery Ecommerce Template"
                                className="card-3-image"
                              />
                              <div className="d-flex flex-column align-items-start mt-2">
                                <p className="text-truncate card-1-label1 w-100">
                                  {item1?.name}
                                </p>
                                <p className="card-1-label">
                                  Price:{' '}
                                  {item1?.unitPrice
                                    ? `$${item1?.unitPrice}`
                                    : 'N/A'}
                                </p>
                                <p
                                  className="text-nowrap"
                                  style={{ fontSize: '14px', color: 'inherit' }}
                                >
                                  Min Order :{' '}
                                  {item1?.minQuantity
                                    ? item1?.minQuantity + ' ' + item1?.unitType
                                    : '0'}
                                </p>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : loading ? (
          <Loader />
        ) : (
          <NoDataFound />
        )}
      </div>
    </>
  );
}
