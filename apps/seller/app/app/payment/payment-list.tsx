'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import React, { useEffect, useState } from 'react';
import paymentJson from '../../../data/paymentList.json';
import { Spinner, TableHeader } from '@wtx/shared/ui';
import VerifySeller from '../../../components/verify-seller/verify-seller';
import { jwtDecode } from 'jwt-decode';
import PaymentHistory from '../../../components/modal/payment-history';
import { GET_PAYMENT_DETAILS } from 'apps/seller/graphql/queries/payment';
import { useQuery } from '@apollo/client';

const PaymentList = () => {
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [listPayments, setListPayments] = useState<any>();
  const [from, setFrom] = useState(0);
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalPayments, setTotalPayments] = useState<any>();
  const [spinner, showSpinner] = useState<boolean>(false);
  const [count, setCount] = useState<number | null>(null);
  const [selectFilter, setSelectFilter] = useState<any>('all');
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  useEffect(() => {
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setCurrentSeller(decoded);
    }
  }, []);

  useEffect(() => {
    fetchPayments(null, null);
  }, [from, selectFilter]);

  const getData = async (nextToken: string | null = null) => {
    let count = 0;
    do {
      const result: any = await numberOfOrders(nextToken);
      count += result?.count;
      nextToken = result?.nextToken;
    } while (nextToken);
    setCount(count);
  };

  const numberOfOrders = async (token: string | null) => {
    const res = await API.graphql<any>({
      query: searchPayments,
      variables: { limit: 1000, nextToken: token },
    });
    return {
      count: res?.data?.searchPayments?.items?.length,
      nextToken: res?.data?.searchPayments?.nextToken,
    };
  };

  const sortTable = (keyName: string) => {
    const params = {
      direction:
        sortingParam?.field === keyName
          ? sortingParam?.direction === 'asc'
            ? 'desc'
            : 'asc'
          : 'asc',
      field: keyName,
    };
    setSortingParam(params);
    fetchPayments(params, null);
  };

  const gotoNextPage = (index: number) => {
    setPage(index);
    fetchPayments(null, index);
  };

  const fetchPayments = async (params: any, pageCount: any) => {
    showSpinner(true);
    let filter: any = {};
    try {
      if (selectFilter) {
        const status: any = paymentJson?.data.filter((data: any) => {
          const returnData =
            data?.search_value === selectFilter && data?.search_value;
          return returnData;
        });
        if (selectFilter !== 'All') {
          filter = { status: { eq: status[0]?.value } };
        }
      }
      const paymentList = await API.graphql<GraphQLQuery<any>>({
        query: searchPayments,
        variables: {
          limit,
          from: (pageCount ? pageCount - 1 : page - 1) * limit,
          filter,
          sort: params ? params : sortingParam,
        },
      });
      setListPayments(paymentList?.data?.searchPayments?.items);
      setTotalPayments(paymentList.data?.searchPayments?.total ?? 0);
      showSpinner(false);
    } catch (err) {
      console.log(err);
      showSpinner(false);
    }
  };

  const handleClose = () => {
    setShowPaymentHistory(false);
  };

  const prevPage = () => {
    if (from - limit > 0) {
      setFrom(from - limit);
    } else {
      setFrom(0);
    }
  };

  const nextPage = () => {
    if (from + limit < totalPayments) {
      setFrom(from + limit);
    }
  };

  const handlePaymentClick = (paymentData: any) => {
    setSelectedPayment(paymentData);
    setShowPaymentHistory(true);
  };

  let productInput: any = {
    sellerId: currentSeller?.userId,
    limit: limit,
    page: page,
  };
  if (selectFilter !== 'all') {
    productInput = {
      ...productInput,
      filter: {
        status: selectFilter,
      },
    };
  }

  const { data } = useQuery(GET_PAYMENT_DETAILS, {
    variables: productInput,
  });
  const currentSellerData = data;

  console.log(currentSellerData, 'current seller data');

  useEffect(() => {
    if (currentSellerData) {
      const timer = setTimeout(() => {
        fetchPayments(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [from, selectFilter, currentSellerData]);

  // 34 entries count
  useEffect(() => {
    if (currentSeller?.sellerId) {
      getData(null);
    }
  }, [currentSeller]);

  const indexOfLastItem = page * limit;
  const indexOfFirstItem = indexOfLastItem - limit;
  const currentItems = listPayments?.slice(indexOfFirstItem, indexOfLastItem);

  const pageNumbers = [];
  const totalPages = Math.ceil(currentItems?.length / limit);

  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // const totalPages = Math.ceil(totalItems / itemsPerPage);

  // const handlePageChange = (page:any) => {
  //   setPage(page);
  //   onPageChange(page);
  // };

  return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg">
          <TableHeader
            dropdown={true}
            statusOptions={
              paymentJson?.data[paymentJson?.data?.length - 2].options || []
            }
            handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                <Spinner show={spinner}>
                  <thead className="bg-primary-subtle">
                    <tr>
                      {paymentJson?.data[
                        paymentJson?.data.length - 1
                      ]?.tableColumn?.map((column) => (
                        <th
                          key={column?.name}
                          className={`${
                            column.name !== 'Buyer Name' && 'text-center'
                          }`}
                        >
                          <span>{column?.name}</span>
                          <span
                            className={`${
                              !column?.status && 'd-none'
                            } cursor-pointer`}
                            style={{ marginLeft: '5px' }}
                            onClick={() => sortTable(column?.key)}
                          >
                            <i className="fa fa-fw fa-sort"></i>
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {listPayments?.length !== 0 ? (
                      listPayments?.map((paymnet: any) => {
                        return (
                          <tr key={paymnet?.id} className="cursor-pointer">
                            <td>
                              {paymnet?.user?.name
                                ? paymnet?.user?.name
                                : 'User'}
                            </td>
                            <td className="text-center">
                              {paymnet?.orders?.items[0]?.code || 'n/a'}
                            </td>
                            <td className="text-center">$ {paymnet?.amount}</td>
                            <td className="text-center">{paymnet?.currency}</td>
                            <td
                              className="text-center card_link"
                              onClick={() => handlePaymentClick(paymnet)}
                            >
                              <a>
                                {paymnet?.status.charAt(0).toUpperCase() +
                                  paymnet?.status?.substring(1).toLowerCase()}
                              </a>
                            </td>
                            <td className="text-center">
                              {paymnet?.createdAt?.substring(0, 10)}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr className="text-center py-3">
                        <td colSpan={8}>
                          <h3 className="m-0 text-muted py-4">
                            <i className="fa fa-warning me-2" />
                            No Payments Available
                          </h3>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Spinner>
              </table>
            </div>
          </div>
          <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
            {count !== 0 && !spinner && (
              <>
                <span>
                  Showing {(page - 1) * limit + 1} to{' '}
                  {page === Math.ceil(totalPayments / limit)
                    ? count
                    : page * limit}{' '}
                  of {count} entries
                </span>
                {totalPayments > limit && (
                  <nav aria-label="Page navigation">
                    <ul className="pagination">
                      <li
                        className={`page-item ${
                          page === 1 ? 'disabled' : ''
                        }`}
                      >
                        <button
                          className="page-link pagination_btn"
                          // onClick={() => handlePageChange(page - 1)}
                          onClick={() => setPage(page - 1)}
                        >
                          Previous
                        </button>
                      </li>
                      {[...Array(totalPages).keys()].map((page) => (
                        <li
                          key={page}
                          className={`page-item ${
                            page === page + 1 ? 'active' : ''
                          }`}
                        >
                          <button
                            className="page-link"
                            // onClick={() => handlePageChange(page + 1)}
                          >
                            {page + 1}
                          </button>
                        </li>
                      ))}
                      <li
                        className={`page-item pagination_btn ${
                          pageNumbers.length === 0  ? 'disabled' : ''
                        }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => setPage(page + 1)}
                          // onClick={() => handlePageChange(page + 1)}
                        >
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </>
            )}
          </div>
          {/* <div className="border-top">
            {!spinner && (
              <>
                <div className="row">
                  <div className="col-md-12 d-flex justify-content-end my-3">
                    <button
                      className={`btn pagination_btn ${
                        page === 1 ? 'disabled' : ''
                      }`}
                      onClick={() => setPage(page - 1)}
                    >
                      Prev
                    </button>
                    <button
                      className={`btn pagination_btn mx-2 me-4 ${
                        pageNumbers.length === 0 ? 'disabled' : ''
                      }`}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div> */}
        </div>
        {showPaymentHistory && (
          <PaymentHistory
            onClose={handleClose}
            selectedPaymentData={selectedPayment}
          />
        )}
      </div>
    </div>
  );
};

export default PaymentList;

const searchPayments = /* GraphQL */ `
  query SearchPayments(
    $filter: SearchablePaymentFilterInput
    $sort: [SearchablePaymentSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchablePaymentAggregationInput]
  ) {
    searchPayments(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyerId
        userId
        amount
        currency
        status
        paymentIntentId
        paymentIntent
        createdAt
        user {
          name
        }
        orders {
          items {
            code
            currency
            orderDate
          }
        }
        updatedAt
        __typename
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
`;
