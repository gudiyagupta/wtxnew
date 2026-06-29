'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import { useQuery } from '@apollo/client';
import { formatUnit } from '@wtx/helper';
import { TopRankings } from '../../../graphql/queries';
import Tabs from '../../../components/custom-tab/index';
import { useRouter } from 'next/navigation';
import NoDataFound from '../../../components/no-data-found';
import Loader from '../../../components/Loader';
import { FOOTER_COVER, NO_IMG_ICON } from 'apps/buyer/assets';
import TopCategories from 'apps/buyer/components/homepageComponents/TopCategories';
import Cookies from 'js-cookie';

export default function TopRanking(props: any) {
  const router = useRouter();
  const [options, setOptions] = useState<Array<{ name: string; id?: string; status: boolean }>>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [subcategorySearch, setSubcategorySearch] = useState<string>('');
  const [listData, setListData] = useState<any[]>([]);
  const [tabLoading, setTabLoading] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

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

  useEffect(() => {
    setIsLoggedIn(Boolean(Cookies.get('accessToken')));
  }, []);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSubcategorySearch(e.target.value);
  };

  const searchTerm = subcategorySearch.trim();
  const noResultsMessage = searchTerm
    ? `No results found for "${searchTerm}".`
    : 'No data found.';

  return (
    <div className={`container-fluid custom-tab-container mt-14 ${!props?.limit ? 'my-5' : ''} px-7`}>
      <div>
        <div className="top-ranking-breadcrumb">
          <p className="breadcrumb-text mb-0">Category &gt; Sub Category &gt; Top Ranking</p>
        </div>

        <div className="d-flex align-items-center w-100 top-ranking-header-content">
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
                    className="form-control max-width-none top-ranking-search-input"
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
      </div>

      <div className="overflow-hidden">
        <Tabs options={options} updateState={updateOptions} />
      </div>

      {loading ? (
        <Loader />
      ) : listData?.length > 0 && listData[0]?.products?.length > 0 ? (
        <div className="container mt-0 p-3 m-0 w-100 mb-10 max-width-none">
          <div className="row g-8 p-0">
            {listData?.map((item: any) => (
              <div key={item.categoryId} className="col-12 col-md-6 col-lg-4">
                <div className="card top-ranking-card h-100">
                  <div className="top-ranking-card__header">
                    <p className="top-ranking-card__title text-truncate mb-0">{item?.categoryName}</p>
                  </div>

                  <div className="top-ranking-card__list">
                    {item?.products?.map((prod: any) => {
                      const ratingValue = prod?.averageRating ?? prod?.rating;
                      const displayRating =
                        typeof ratingValue === 'number'
                          ? ratingValue.toFixed(1)
                          : ratingValue || null;
                      const displayPrice = prod?.discountedPrice ?? prod?.unitPrice;
                      const originalPrice =
                        prod?.discountedPrice && prod?.unitPrice && prod?.unitPrice !== displayPrice
                          ? prod?.unitPrice
                          : null;
                      const categoryLabel = [item?.categoryName, item?.subcategoryName]
                        .filter(Boolean)
                        .join(', ');
                      const minOrder = prod?.minQuantity
                        ? `${prod.minQuantity} ${formatUnit(prod?.unitType) || ''}`.trim()
                        : 'N/A';

                      return (
                        <a
                          key={prod.id}
                          href={`/product/${prod.id}`}
                          className="top-ranking-card__item text-decoration-none"
                        >
                          <div className="top-ranking-card__image-wrap">
                            <img
                              onError={({ currentTarget }) => {
                                currentTarget.onerror = null;
                                currentTarget.src = NO_IMG_ICON;
                              }}
                              src={prod.image || NO_IMG_ICON}
                              alt={prod.name}
                              className="top-ranking-card__image"
                            />
                            {displayRating && (
                              <div className="top-ranking-card__rating">
                                {displayRating} <span className="top-ranking-card__rating-star">★</span>
                              </div>
                            )}
                          </div>

                          <div className="top-ranking-card__content">
                            <p className="top-ranking-card__product-title text-truncate mb-1">{prod?.name}</p>
                            {categoryLabel && (
                              <p className="top-ranking-card__category text-truncate mb-2">{categoryLabel}</p>
                            )}
                            <div className="top-ranking-card__price-row mb-0">
                              {displayPrice ? (
                                <span className="top-ranking-card__price-current">${displayPrice}</span>
                              ) : (
                                <span className="top-ranking-card__price-current">N/A</span>
                              )}
                              {originalPrice && (
                                <span className="top-ranking-card__price-old">${originalPrice}</span>
                              )}
                              {prod?.unitType && (
                                <span className="top-ranking-card__price-unit">Per {formatUnit(prod.unitType)}</span>
                              )}
                              <span className="top-ranking-card__meta">Min order– {minOrder}</span>
                            </div>
                          </div>
                        </a>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="top-ranking-card__footer"
                    onClick={() => router.push(`/top-ranking/category/${item?.categoryId}`)}
                  >
                    View All
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <NoDataFound message={noResultsMessage} />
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
            {isLoggedIn === false && (
              <div>
                <a href="/register" className="btn btn-light btn-sm py-1 py-md-3 px-5 px-md-14 text-dark">
                  Create an Account
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
