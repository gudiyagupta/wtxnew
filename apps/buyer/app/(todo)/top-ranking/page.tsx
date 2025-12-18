'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import { useQuery } from '@apollo/client';
import { TopRankings } from '../../../graphql/queries';
import Tabs from '../../../components/custom-tab/index';
import { useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { FOOTER_COVER, NO_IMG_ICON } from 'apps/buyer/assets';
import TopCategories from 'apps/buyer/components/homepageComponents/TopCategories';

export default function TopRanking(props: any) {
  const router = useRouter();
  const [options, setOptions] = useState<Array<{ name: string; id?: string; status: boolean }>>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [subcategorySearch, setSubcategorySearch] = useState<string>('');
  const [listData, setListData] = useState<any[]>([]);
  const [tabLoading, setTabLoading] = useState<boolean>(false);

  const { data, loading } = useQuery(TopRankings, {
    variables: {
      categoryId: selectedCategory || '',
    },
  });

  // Build tabs from categoryList and preselect "All"
  useEffect(() => {
    if (data?.topRankingProducts?.categoryList?.length) {
      const categories = data?.topRankingProducts?.categoryList?.map((item: any) => ({
        name: item?.categoryName,
        id: item?.categoryId,
        status: item?.categoryId === selectedCategory,
      }));

      setOptions([
        { name: 'All', status: selectedCategory === '', id: '' },
        ...categories,
      ]);
    }
  }, [data?.topRankingProducts?.categoryList, selectedCategory]);

  const updateOptions = (index: number) => {
    setTabLoading(true);

    const updatedOptions = options?.map((opt, i) => ({
      ...opt,
      status: i === index,
    }));

    setSelectedCategory(index === 0 ? '' : options[index]?.id || '');
    setOptions(updatedOptions);
  };

  // Update list data and clear tabLoader once data arrives
  useEffect(() => {
    if (data?.topRankingProducts?.items) {
      const items = data.topRankingProducts.items;
      const filtered = subcategorySearch
        ? items?.filter((item: any) =>
            item?.categoryName?.toLowerCase().includes(subcategorySearch?.toLowerCase())
          )
        : items;

      setListData(filtered);
      setTabLoading(false);
    }
  }, [data, subcategorySearch]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSubcategorySearch(e.target.value);
  };

  return (
    <div className={`container-fluid custom-tab-container mt-15 ${!props?.limit ? 'my-5' : ''} px-7`}>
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
              <form className="d-flex justify-content-end" role="search">
                <input
                  className="form-control max-width-none"
                  type="search"
                  placeholder="Search"
                  aria-label="Search"
                  value={subcategorySearch}
                  onChange={handleSearchChange}
                />
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden">
        <Tabs options={options} updateState={updateOptions} />
      </div>

      {loading ? (
        <Loader />
      ) : listData?.length > 0 && listData[0]?.products?.length > 0 ? (
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="row p-0">
            {listData?.map((item: any) => (
              <div key={item.categoryId} className="col-xl-4 col-lg-6 col-md-6 col-12 p-0">
                <div className="card card-3 overflow-y-scroll p-3">
                    <>
                      <div className="d-flex justify-content-between" style={{ height: 50 }}>
                        <p className="text-truncate card-3-label1">{item?.categoryName}</p>
                        <img
                          src="/data/next.png"
                          onClick={() => router.push(`/top-ranking/category/${item?.categoryId}`)}
                          alt="next"
                          className="arrowRight"
                        />
                      </div>
                      <div className="container p-0" style={{ height: 230 }}>
                        <div className="row w-100 h-100 m-0">
                          {item?.products?.map((prod: any) => (
                            <a
                              key={prod.id}
                              href={`/product/${prod.id}`}
                              className="col-4 p-1 h-100 cursor-pointer"
                            >
                              <img
                                onError={({ currentTarget }) => {
                                  currentTarget.onerror = null;
                                  currentTarget.src = NO_IMG_ICON;
                                }}
                                src={prod.image || NO_IMG_ICON}
                                alt={prod.name}
                                className="card-3-image"
                              />
                              <div className="d-flex flex-column align-items-start mt-2">
                                <p className="text-truncate card-1-label1 w-100">{prod?.name}</p>
                                <p className="card-1-label">
                                  Price: {prod?.unitPrice ? `$${prod?.unitPrice}` : 'N/A'}
                                </p>
                                <p style={{ color: '#000' }}>
                                  Min Order: {prod?.minQuantity ? prod?.minQuantity + ' ' + prod?.unitType : '0'}
                                </p>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    </>
                </div>
              </div>
            ))}
          </div>
          
        </div>
      ) : (
        <NoDataFound type="Data" />
      )}
      <div className="position-relative">
        <div />
          <div className="position-relative" style={{ zIndex: 1 }}>
            <TopCategories paddingTop="40px" />
        </div>
      </div>
      <div className="position-relative container rounded mt-8">
        <div className="rounded">
          <div className="position-relative">
            <img src={FOOTER_COVER.src} alt="footer cover" className="w-100 rounded" />
          </div>
          <div className="position-absolute top-50 new-bottom-banner-css translate-middle d-flex text-start flex-column gap-md-4 w-75 w-md-auto">
            <h1 className="my-1 text-white fw-bold responsive-heading">Ready to get started</h1>
            <p className="my-1 text-white fs-6 responsive-para px-md-0">
             Explore from millions of products from trusted suppliers by
             signing up today
            </p>
            <div>
              <a href="/register" className="btn btn-light btn-sm py-1 py-md-3 px-5 px-md-14 text-dark">
                Create an Account
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
