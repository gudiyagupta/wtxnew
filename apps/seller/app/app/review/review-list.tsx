'use client';

import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { API } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

// static imports
import Star from '../../../components/star/star';
import feesbackStatus from '../../../data/feedback.json';
import fruit from '../../../assets/Mango.png';
import ReviewView from '../../../components/modal/review-view';
import TableHeader from '../../../components/table-header/TableHeader';
import { useQuery } from '@apollo/client';
import { GET_REVIEW_LIST } from '../../../graphql/queries/review';

const ReviewList = () => {
  const [page, setPage] = useState(1);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [modal, showModal] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [searchParam, setSearchParam] = useState<string>('');
  const [feedback, setFeedback] = useState<any>();
  const [keyName, setKeyName] = useState('');
  const [productId, setProductId] = useState<boolean>(false);
  const [statusToggle, setStatusToggle] = useState<boolean>(false);
  const [limit, setLimit] = useState(10);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setcurrentSeller(decoded);
    }
  }, []);

  const handleClose = () => {
    showModal(false);
  };

  let productInput: any = {
    sellerId: currentSeller?.userId,
    limit: limit,
    page: page,
  };

  const sortTable = (keyName: string) => {
    const params = {
      order:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
    };
    setSortingParam(params);
  };

  if (selectFilter !== 'all') {
    productInput = {
      ...productInput,
      filter: {
        status: selectFilter.toUpperCase(),
      },
    };
  }

  if (keyName !== '') {
    productInput = {
      ...productInput,
      filter: {
        ...productInput.filter,
        // order: sortingParam?.field === keyName ? sortingParam?.direction === 'asc' ? 'DESCENDING' : 'ASCENDING' : 'ASCENDING',
        order: statusToggle === true ? 'ASCENDING' : 'DESCENDING',
        field: keyName,
      },
    };
  }

  const { data } = useQuery(GET_REVIEW_LIST, {
    variables: productInput,
  });

  console.log(data, 'data of the review list');

  useEffect(() => {
    if (data) {
      const timer = setTimeout(() => {
        fetchReviews(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [searchParam, selectFilter, data, page]);

  const fetchReviews = async (params: any, pageCount: any) => {
    try {
      if (data) {
        if (searchParam === '') {
          const updatedProductList =
            data?.getProductWiseReviewBySellerId?.data.map((item: any) => {
              if (item?.createdAt) {
                return {
                  ...item,
                  createdAt: moment(item?.createdAt)
                    .local()
                    .format('D-MMM-YY, HH:mm'),
                };
              } else {
                return item;
              }
            });
          setIsLoading(false);
          setFeedback(updatedProductList);
        } else {
          const filtered = data?.getProductWiseReviewBySellerId?.data.filter(
            (product: any) => {
              return product.productName
                .toLowerCase()
                .includes(searchParam.toLowerCase());
            }
          );
          setIsLoading(false);
          setFeedback(filtered);
        }
      }
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  return (
    <section>
      <div className={'container p-0 m-0'}>
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg py-3">
              <TableHeader
                dropdown={true}
                statusOptions={
                  feesbackStatus?.data[feesbackStatus?.data?.length - 2]
                    ?.options || []
                }
                onChange={(e: any) => {
                  setSearchParam(e.target.value);
                }}
                handleChange={(e: any) => setSelectFilter(e.target.value)}
                searchPlaceholder="Search product"
              />

              {isLoading ? (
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
                        {feedback?.length > 0 ? (
                          feedback?.map((data: any, index: number) => (
                            <tr className="" key={index}>
                              <td>
                                <img
                                  src={
                                    data?.productImage ? data?.productImage : ''
                                  }
                                  className="icon-shape icon-md"
                                />
                              </td>
                              <td>{data?.productName}</td>
                              <td className="text-center">
                                {data?.status === 'inactive' ? (
                                  <span className="text-danger">In Active</span>
                                ) : (
                                  <span className="text-success">Active</span>
                                )}
                              </td>
                              <td className="text-center">
                                <Star
                                  rating={data?.rating}
                                  maxRating={data?.rating}
                                />
                              </td>
                              <td className="text-center">
                                <div className="dropdown">
                                  <a
                                    className="text-reset cursor-pointer"
                                    data-bs-toggle="dropdown"
                                    aria-expanded="false"
                                    onClick={
                                      (e) =>{ 
                                        setProductId(data?.productId)
                                        showModal(true)
                                      }
                                      // handleGetProductFeedback(e)
                                    }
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
