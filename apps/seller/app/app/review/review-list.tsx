'use client';

import { useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';
import Image from 'next/image';

import Star from '../../../components/star/star';
import feesbackStatus from '../../../data/feedback.json';
import ReviewView from '../../../components/modal/review-view';
import { GET_REVIEW_LIST } from '../../../graphql/queries/review';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import SEARCHBAR_ICON from '../../../components/table-header/Search.png'
import Cookies from 'js-cookie';

const ReviewList = () => {
  const [currentSeller, setCurrentSeller] = useState<any>(null);
  const [reviewStatus, setReviewStatus] = useState(undefined);
  const [modal, showModal] = useState<boolean>(false);
  const [keyName, setKeyName] = useState('');
  const [productId, setProductId] = useState<boolean>(false);
  const [statusToggle, setStatusToggle] = useState<boolean>(false);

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

  const handleClose = () => {
    showModal(false);
  };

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

  return (
    <section>
      <div className={'container p-0 m-0'}>
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg py-3 disputes-card">
              <div className="w-100">
                <div className="px-6 pe-sm-0">
                  <div className="d-flex justify-content-end mobile-filters px-2 px-md-4. ">
                    <div className="mb-lg-0 col-xs-12 position-relative">
                      <input
                        className="form-control cursor-pointer ps-7"
                        type="search"
                        placeholder="Search"
                        aria-label="Search"
                        onChange={(e) => setSearchValue(e.target.value)}
                      />
                      <Image
                        src={SEARCHBAR_ICON}
                        className="searchbar_icon"
                        alt="search"
                        width={16}
                        height={16}
                      />
                    </div>

                    <div className="col-lg-2 col-md-4 mar10 col-xs-12">
                      <select
                        className="form-select mx-2"
                        onChange={(e: any) => setReviewStatus(e.target.value)}
                      >
                        <option value="All">All</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">In Active</option>
                      </select>
                    </div>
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
                <div className="card-body pt-2">
                  <div className="table-responsive">
                    <table className="table table-centered table-striped text-nowrap table-borderless mb-0">
                      <thead className="bg-primary-subtle">
                        <tr>
                          {feesbackStatus?.data[
                            feesbackStatus?.data?.length - 1
                          ]?.tableColumn?.map((column) => (
                            <th
                              key={column?.name}
                              className={`${
                                column.name !== 'Image' &&
                                column.name !== 'Product Name' &&
                                'text-center'
                              }`}
                            >
                              <span>{column?.name}</span>
                              <span
                                className={`${
                                  !column?.status && 'd-none'
                                } cursor-pointer`}
                                style={{ marginLeft: '5px' }}
                                onClick={() => {
                                  setKeyName(column?.key);
                                  sortTable(column?.key);
                                }}
                              >
                                <i
                                  className="fa fa-fw fa-sort"
                                  onClick={() => setStatusToggle(!statusToggle)}
                                ></i>
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems && currentItems.length > 0 ? (
                          currentItems.map((item: any, index: number) => (
                            <tr className="" key={index}>
                              <td>
                                <img
                                  onError={({ currentTarget }) => {
                                    currentTarget.onerror = null; // prevents looping
                                    currentTarget.src =
                                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                                  }}
                                  src={
                                    item?.productImage ||
                                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                                  }
                                  alt="Grocery Ecommerce Template"
                                  className="icon-shape icon-md"
                                />
                              </td>
                              <td>{item?.productName}</td>
                              <td className="text-center">
                                {item?.status === 'inactive' ? (
                                  <span className="text-danger">In Active</span>
                                ) : (
                                  <span className="text-success">Active</span>
                                )}
                              </td>
                              <td className="text-center">
                                <Star rating={item?.rating} maxRating={5} />
                              </td>
                              <td className="text-center">
                                <div className="dropdown">
                                  <a
                                    className="text-reset cursor-pointer"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                    onClick={() => {
                                      setProductId(item?.productId);
                                      showModal(true);
                                    }}
                                  >
                                    <i className="bi bi-eye" />
                                  </a>
                                  <ul className="dropdown-menu">
                                    <li className="dropdown-item cursor-pointer">
                                      <i className="bi bi-eye me-3" />
                                      View
                                    </li>
                                  </ul>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr className="text-center py-3">
                            <td colSpan={7}>
                              <h3 className="m-0 text-muted">
                                No Reviews found
                              </h3>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    {/* pagination */}
                    {currentItems && currentItems.length > 0 && (
                      <PaginatedItems
                        itemsPerPage={itemsPerPage}
                        items={updatedReviewList}
                        setItemOffset={setItemOffset}
                        currentPage={itemOffset}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {modal && <ReviewView onClose={handleClose} id={productId} />}
    </section>
  );
};

export default ReviewList;
