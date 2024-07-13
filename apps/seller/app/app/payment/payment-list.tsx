'use client';
import React, { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useQuery } from '@apollo/client';
import moment from 'moment';

//static imports
import paymentJson from '../../../data/paymentList.json';
import PaymentHistory from '../../../components/modal/payment-history';
import { GET_PAYMENT_DETAILS } from '../../../graphql/queries/payment';
import TableHeader from '../../../components/table-header/TableHeader';
import PaginatedItems from '../../../../seller/components/pagination/pagination'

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
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page

  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setCurrentSeller(getToken);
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
    // const res = await API.graphql<any>({
    //   query: searchPayments,
    //   variables: { limit: 1000, nextToken: token },
    // });
    // return {
    //   count: res?.data?.searchPayments?.items?.length,
    //   nextToken: res?.data?.searchPayments?.nextToken,
    // };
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
    sellerId: currentSeller,
    limit: limit,
    page: page,
  };
  if (selectFilter !== 'all') {
    productInput = {
      ...productInput,
      filter: {
        status: selectFilter.toUpperCase(),
      },
    };
  }

  const { data } = useQuery(GET_PAYMENT_DETAILS, {
    variables: productInput,
    skip: !productInput?.sellerId,
  });

  useEffect(() => {
    if (data) {
      const timer = setTimeout(() => {
        fetchPayments(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [from, selectFilter, data]);

  const fetchPayments = async (params: any, pageCount: any) => {
    showSpinner(true);

    try {
      if (data) {
        setTotalPayments(data.getPaymentDetailsBySellerId.data.length);
        const updatedProductList = data?.getPaymentDetailsBySellerId?.data.map(
          (item: any) => {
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
          }
        );
        showSpinner(false);
        setListPayments(updatedProductList);
      }
    } catch (error) {
      console.log(error);
      showSpinner(false);
    }
  };

  // 34 entries count
  useEffect(() => {
    if (currentSeller) {
      getData(null);
    }
  }, [currentSeller]);

  const pageNumbers = [];
  // const totalPages = Math.ceil(currentItems?.length / limit);

  // for (let i = 1; i <= totalPages; i++) {
  //   pageNumbers.push(i);
  // }

  // const totalPages = Math.ceil(totalItems / itemsPerPage);

  // const handlePageChange = (page:any) => {
  //   setPage(page);
  //   onPageChange(page);
  // };
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = listPayments
    ? listPayments.slice(indexOfFirstItem, indexOfLastItem)
    : [];
  return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 card-lg py-3">
          <TableHeader
            dropdown={true}
            statusOptions={
              paymentJson?.data[paymentJson?.data?.length - 2].options || []
            }
            handleChange={(e: any) => setSelectFilter(e.target.value)}
          />
          <div className="card-body pt-2">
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
                    {currentItems?.length !== 0 ? (
                      currentItems?.map((paymnet: any) => {
                        return (
                          <tr key={paymnet?.id} className="cursor-pointer">
                            {/* <td>
                              {paymnet?.user?.name
                                ? paymnet?.user?.name
                                : 'User'}
                            </td> */}
                            <td className="text-center">
                              {paymnet?.orderNumber || 'N/A'}
                            </td>
                            <td className="text-center">$ {paymnet?.amount}</td>
                            <td className="text-center">{paymnet?.currency}</td>
                            <td
                              className="text-center card_link"
                              // onClick={() => handlePaymentClick(paymnet)}
                            >
                              <a>
                                {paymnet?.status.charAt(0).toUpperCase() +
                                  paymnet?.status?.substring(1).toLowerCase()}
                              </a>
                            </td>
                            <td className="text-center">
                              {paymnet?.createdAt}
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

          {/* pagination */}
          {currentItems && currentItems?.length > 0 && (
            <PaginatedItems
              itemsPerPage={itemsPerPage}
              items={listPayments}
              setItemOffset={setItemOffset}
            />
          )}
          
          {/* pagination */}
          {/* {listPayments?.length !== 0 && (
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
                            pageNumbers.length === 0 ? 'disabled' : ''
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
          )} */}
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
            sellerId={currentSeller}
          />
        )}
      </div>
    </div>
  );
};

export default PaymentList;
