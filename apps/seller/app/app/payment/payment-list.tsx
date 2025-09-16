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
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import {
  formatDate,
  removeEmptyKeys,
} from '../../../../seller/utils/functions';
import Cookies from 'js-cookie';

const PaymentList = () => {
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [listPayments, setListPayments] = useState<any>();

  const [totalPayments, setTotalPayments] = useState<any>();
  const [spinner, showSpinner] = useState<boolean>(false);
  const [count, setCount] = useState<number | null>(null);
  const [selectFilter, setSelectFilter] = useState<any>({
    status: '',
    field: 'createdAt',
    order: 'DESCENDING',
  });

  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page

  // api params
  const [productInput, setProductInput] = useState<any>({
    sellerId: currentSeller,
    filter: removeEmptyKeys(selectFilter),
  });

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSeller(getToken);
    }
  }, []);

  useEffect(() => {
    fetchPayments(null, null);
  }, [selectFilter]);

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
    setSelectFilter({
      ...selectFilter,
      field: keyName,
      order: selectFilter?.order === 'DESCENDING' ? 'ASCENDING' : 'DESCENDING',
    });
  };

  const handleClose = () => {
    setShowPaymentHistory(false);
  };

  const handlePaymentClick = (paymentData: any) => {
    setSelectedPayment(paymentData);
    setShowPaymentHistory(true);
  };

  // api call - get payment list
  const { data } = useQuery(GET_PAYMENT_DETAILS, {
    variables: productInput,
    skip: !productInput?.sellerId,
  });

  // function to handle selected value from dropdown
  const handleSelectedFilterValue = (val: string) => {
    if (val === 'all') {
      setSelectFilter({ ...selectFilter, status: '' });
    } else {
      const matchedItem = paymentJson.data.find(
        (item) => item.search_value === val
      );
      setSelectFilter({ ...selectFilter, status: matchedItem?.value });
    }
  };

  // if currentSeller - set seller id of productInput
  useEffect(() => {
    setProductInput({
      ...productInput,
      sellerId: currentSeller,
    });
  }, [currentSeller]);

  // fetch product list on change of filterValues, search
  useEffect(() => {
    setProductInput({
      ...productInput,
      filter: removeEmptyKeys(selectFilter),
    });
  }, [selectFilter]);

  useEffect(() => {
    if (data) {
      const timer = setTimeout(() => {
        fetchPayments(null, null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [selectFilter, data]);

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

  useEffect(() => {
    if (currentSeller) {
      getData(null);
    }
  }, [currentSeller]);

  // pagination
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = listPayments
    ? listPayments.slice(indexOfFirstItem, indexOfLastItem)
    : [];

  return (
    <div className="row ">
      <div className="col-xl-12 col-12 mb-5">
        <div className="card h-100 disputes-card card-lg py-3">
          <TableHeader
            dropdown={true}
            statusOptions={
              paymentJson?.data[paymentJson?.data?.length - 2].options || []
            }
            handleChange={(e: any) => {
              handleSelectedFilterValue(e.target.value);
            }}
          />
          <div className="card-body  pt-2">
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
                            onClick={() => {
                              sortTable(column?.key);
                            }}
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
                          <tr key={paymnet?.id}>
                            {/* <td>
                              {paymnet?.user?.name
                                ? paymnet?.user?.name
                                : 'User'}
                            </td> */}
                            <td className="text-center">
                              {paymnet?.orderNumber || 'N/A'}
                            </td>
                            <td className="text-center">$ {paymnet?.amount}</td>
                            <td className="text-center">
                              {paymnet?.currency || 'USD'}
                            </td>
                            <td
                              className="text-center card_link"
                              // onClick={() => handlePaymentClick(paymnet)}
                            >
                              <a>
                                {paymnet?.status?.charAt?.(0)?.toUpperCase() +
                                  paymnet?.status?.substring?.(1).toLowerCase()}
                              </a>
                            </td>
                            <td className="text-center">
                              {formatDate(paymnet?.createdAt)}
                            </td>
                            <td
                              className="link_button view-link cursor-pointer"
                              onClick={() => {
                                window.location.href = `/app/payment/${paymnet?.id}`;
                                // GTI
                                // routerr.push(`/app/orders/${product?.id}`);
                              }}
                            >
                              View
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
              currentPage={itemOffset}
            />
          )}
        </div>

        {/* popup */}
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
