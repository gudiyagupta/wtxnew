'use client';

import { useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import Star from '../../../components/star/star';
import { GET_REVIEW_LIST } from '../../../graphql/queries/review';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import SEARCHBAR_ICON from '../../../components/table-header/Search.png';
import Cookies from 'js-cookie';
import Image from 'next/image';
import styles from './review-list.module.css';

const ReviewList = () => {
  const router = useRouter();
  const [currentSeller, setCurrentSeller] = useState<any>(null);
  const [reviewStatus, setReviewStatus] = useState(undefined);

  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('');

  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'rating',
  });
  const [updatedReviewList, setUpdatedReviewList] = useState<any>([]);
  const [currentItems, setCurrentItems] = useState<any>([]);

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSeller(getToken);
    }
  }, []);

  // handle debounced search value
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchValue(searchValue);
    }, 1000);

    setItemOffset(0);
    return () => {
      clearTimeout(handler);
    };
  }, [searchValue]);

  const { loading, data } = useQuery(GET_REVIEW_LIST, {
    variables: {
      sellerId: currentSeller,
      filter: {
        status: reviewStatus === 'All' ? undefined : reviewStatus,
        search: debouncedSearchValue,
      },
    },
    skip: !currentSeller,
  });
  const productReviewData = data?.getProductWiseReviewBySellerId?.data;

  useEffect(() => {
    if (productReviewData) {
      setUpdatedReviewList(productReviewData);
    }
  }, [productReviewData]);

  useEffect(() => {
    if (updatedReviewList) {
      const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
      const indexOfFirstItem = indexOfLastItem - itemsPerPage;
      setCurrentItems(
        updatedReviewList.slice(indexOfFirstItem, indexOfLastItem)
      );
    }
  }, [updatedReviewList, itemOffset, itemsPerPage]);

  const sortTable = (keyName: string) => {
    const params = {
      direction:
        sortingParam.field === keyName
          ? sortingParam.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
      field: keyName,
    };
    setSortingParam(params);

    const sortedList = [...updatedReviewList].sort((a, b) => {
      if (params.direction === 'asc') {
        return a[keyName] > b[keyName] ? 1 : -1;
      } else {
        return a[keyName] < b[keyName] ? 1 : -1;
      }
    });

    setUpdatedReviewList(sortedList);
  };

  const sortIcon = () => {
    if (sortingParam.field !== 'rating') return 'bi bi-arrow-down-up';
    return sortingParam.direction === 'asc'
      ? 'bi bi-caret-up-fill'
      : 'bi bi-caret-down-fill';
  };

  return (
    <section>
      <div className={'container p-0 mt-3'}>
        
          <div className="col-xl-12 col-12 mb-5">
            <div className={`card h-100 card-lg  disputes-card ${styles.card}`}>
              <div className={` ${styles.toolbarWrapper}`}>
                <div className={styles.controlsRow}>
                  <div className={styles.searchWrapper}>
                    <Image
                      src={SEARCHBAR_ICON}
                      className={styles.searchIcon}
                      alt="search"
                      width={16}
                      height={16}
                    />
                    <input
                      className={styles.searchInput}
                      type="search"
                      placeholder="Search"
                      aria-label="Search"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                    />
                  </div>

                  <div className={styles.filterWrapper}>
                    <select
                        className={styles.filterSelect}
                      onChange={(e: any) => setReviewStatus(e.target.value)}
                      defaultValue="All"
                    >
                      <option value="All">All</option>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">In Active</option>
                    </select>
                  </div>
                </div>
              </div>

              {loading ? (
                <div
                  className="d-flex justify-content-center align-items-lg-center"
                  style={{ height: '30rem' }}
                >
                  <div className="spinner-border primary" role="status"></div>
                </div>
              ) : (
                <div className="card-body">
                  <div
                    className={`${styles.tableContainer} ${
                      !currentItems || currentItems.length === 0
                        ? styles.tableContainerEmpty
                        : ''
                    }`}
                  >
                    <table className={`table mb-0 ${styles.table}`}>
                      <thead>
                        <tr>
                          <th className={styles.imageCol}>Image</th>
                          <th>Product Name</th>
                          <th className="text-center">Status</th>
                          <th className="text-center">
                            <button
                              className={styles.sortButton}
                              onClick={() => sortTable('rating')}
                              type="button"
                            >
                              <span>Rating</span>
                              <span className={styles.sortIcon}>
                                <i
                                  className={`bi bi-caret-up-fill ${
                                    sortingParam.field === 'rating' &&
                                    sortingParam.direction === 'asc'
                                      ? styles.activeSort
                                      : ''
                                  }`}
                                  aria-hidden
                                />
                                <i
                                  className={`bi bi-caret-down-fill ${
                                    sortingParam.field === 'rating' &&
                                    sortingParam.direction === 'desc'
                                      ? styles.activeSort
                                      : ''
                                  }`}
                                  aria-hidden
                                />
                              </span>
                            </button>
                          </th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems && currentItems.length > 0 ? (
                          currentItems.map((item: any, index: number) => (
                            <tr className={styles.tableRow} key={index}>
                              <td className={styles.imageCol} data-label="Image">
                                <img
                                  onError={({ currentTarget }) => {
                                    currentTarget.onerror = null;
                                    currentTarget.src =
                                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                                  }}
                                  src={
                                    item?.productImage ||
                                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                                  }
                                  alt="Product thumbnail"
                                  className={styles.productImage}
                                />
                              </td>

                              <td className={styles.productName} data-label="Product Name">
                                {item?.productName || '-'}
                              </td>

                              <td className="text-center" data-label="Status">
                                <span
                                  className={`${styles.statusBadge} ${
                                    item?.status === 'inactive'
                                      ? styles.statusInactive
                                      : styles.statusActive
                                  }`}
                                >
                                  {item?.status === 'inactive' ? 'Inactive' : 'Active'}
                                </span>
                              </td>

                              <td className="text-center" data-label="Rating">
                                <div className={styles.ratingWrap}>
                                  <Star rating={item?.rating} maxRating={5} />
                                  <span className={styles.ratingValue}>
                                    ({item?.rating || 0})
                                  </span>
                                </div>
                              </td>

                              <td className="text-center" data-label="Action">
                                <button
                                  type="button"
                                  className={styles.viewButton}
                                  onClick={() =>
                                    router.push(`/app/review/${item?.productId}`)
                                  }
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr className="text-center py-3">
                            <td colSpan={5}>
                              <h3 className="m-0 text-muted">No Reviews found</h3>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* pagination */}
                  {currentItems && currentItems.length > 0 && (
                    <div className={styles.paginationWrap}>
                      <PaginatedItems
                        itemsPerPage={itemsPerPage}
                        items={updatedReviewList}
                        setItemOffset={setItemOffset}
                        currentPage={itemOffset}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
      </div>
  </section>
  );
};

export default ReviewList;
