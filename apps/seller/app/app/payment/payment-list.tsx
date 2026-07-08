'use client';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { pageEnterVariants, pageChildVariants, paginationVariants } from '../../../../seller/utils/motionVariants';
import { useQuery } from '@apollo/client';

//static imports
import paymentJson from '../../../data/paymentList.json';
import PaymentHistory from '../../../components/modal/payment-history';
import { GET_PAYMENT_DETAILS } from '../../../graphql/queries/payment';
import {
  formatDate,
  removeEmptyKeys,
} from '../../../../seller/utils/functions';
import Cookies from 'js-cookie';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import './payment-list.css';

const PaymentList = () => {
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [listPayments, setListPayments] = useState<any>();

  const [totalPayments, setTotalPayments] = useState<any>();
  const [spinner, showSpinner] = useState<boolean>(false);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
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

  // api call - get payment list
  const { data, loading: apolloLoading } = useQuery(GET_PAYMENT_DETAILS, {
    variables: productInput,
    skip: !productInput?.sellerId,
  });

  // Clear initial loading only after a real fetch completes (skip phase doesn't count)
  useEffect(() => {
    if (productInput?.sellerId && !apolloLoading) {
      setIsInitialLoading(false);
    }
  }, [apolloLoading, productInput?.sellerId]);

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
        const updatedProductList = data?.getPaymentDetailsBySellerId?.data;
        setListPayments(updatedProductList);
        setItemOffset(0);
        setIsInitialLoading(false);
      }
    } catch (error) {
      console.log(error);
      setIsInitialLoading(false);
    } finally {
      showSpinner(false);
    }
  };

  // pagination
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = listPayments
    ? listPayments.slice(indexOfFirstItem, indexOfLastItem)
    : [];

  const filterOptions =
    paymentJson?.data?.[paymentJson?.data?.length - 2]?.options || [];
  const selectedFilterValue =
    selectFilter?.status &&
    paymentJson?.data?.find((item) => item.value === selectFilter.status)
      ?.search_value;

  return (
    <motion.div
      className="row payment-list-page"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="col-xl-12 col-12 mb-5">
        <div className="payment-card">
          <motion.div className="payment-header" variants={pageChildVariants}>
            <p className="payment-records">
              {isInitialLoading ? ' ' : totalPayments ? `${totalPayments} Records Found` : 'No Records Found'}
            </p>
            <div className="payment-filter">
              <select
                className="payment-filter__select"
                onChange={(e: any) => handleSelectedFilterValue(e.target.value)}
                value={selectedFilterValue || 'all'}
              >
                {filterOptions.map((option: any) => (
                  <option key={option} value={option.toLowerCase()}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </motion.div>

          <motion.div className="payment-table-wrapper" variants={pageChildVariants}>
            <div className="table-responsive">
                <table className="payment-table" style={{ opacity: spinner ? 0.55 : 1, transition: 'opacity 0.16s ease' }}>
                  <thead>
                    <tr>
                      {paymentJson?.data[
                        paymentJson?.data.length - 1
                      ]?.tableColumn?.map((column) => (
                        <th key={column?.name}>
                          <div className="payment-table__head">
                            <span>{column?.name}</span>
                            {column?.status &&
                              column?.key !== 'action' &&
                              column?.key !== 'currency' && (
                              <button
                                type="button"
                                className="payment-sort"
                                onClick={() => sortTable(column?.key)}
                              >
                                <svg
                                  width="14"
                                  height="10"
                                  viewBox="0 0 14 18"
                                  fill="currentColor"
                                  xmlns="http://www.w3.org/2000/svg"
                                  aria-hidden="true"
                                  focusable="false"
                                >
                                  <path d="M7 0 0 7h14L7 0Z" />
                                  <path d="M7 18 0 11h14l-7 7Z" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {isInitialLoading ? (
                      Array.from({ length: 6 }).map((_, i) => (
                        <motion.tr
                          key={i}
                          className="payment-skeleton-row"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <td><span className="payment-skeleton-bone" style={{ width: '80px', height: '14px' }} /></td>
                          <td><span className="payment-skeleton-bone" style={{ width: '60px', height: '14px' }} /></td>
                          <td><span className="payment-skeleton-bone" style={{ width: '40px', height: '14px' }} /></td>
                          <td><span className="payment-skeleton-bone" style={{ width: '70px', height: '14px' }} /></td>
                          <td><span className="payment-skeleton-bone" style={{ width: '90px', height: '14px' }} /></td>
                          <td className="payment-action"><span className="payment-skeleton-bone" style={{ width: '56px', height: '32px', borderRadius: '10px' }} /></td>
                        </motion.tr>
                      ))
                    ) : currentItems?.length !== 0 ? (
                      currentItems?.map((paymnet: any, rowIndex: number) => {
                        return (
                          <motion.tr
                            key={paymnet?.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: Math.min(rowIndex * 0.04, 0.28), ease: [0.22, 1, 0.36, 1] }}
                          >
                            <td>{paymnet?.orderNumber || 'N/A'}</td>
                            <td>$ {paymnet?.amount ?? '--'}</td>
                            <td>{paymnet?.currency || 'USD'}</td>
                            <td className="payment-status">
                              {paymnet?.status?.charAt?.(0)?.toUpperCase() +
                                paymnet?.status?.substring?.(1).toLowerCase()}
                            </td>
                            <td>{formatDate(paymnet?.createdAt)}</td>
                            <td className="payment-action">
                              <motion.button
                                type="button"
                                className="payment-view-btn"
                                onClick={() => {
                                  window.location.href = `/app/payment/${paymnet?.id}`;
                                }}
                                whileTap={{ scale: 0.97 }}
                              >
                                View
                              </motion.button>
                            </td>
                          </motion.tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={8}>
                          <motion.div
                            className="payment-empty-state"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <span className="payment-empty-state__icon">📋</span>
                            <p className="payment-empty-state__title">No Payments Available</p>
                            <p className="payment-empty-state__sub">Transactions will appear here once orders are processed.</p>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
            </div>
          </motion.div>

          <AnimatePresence>
            {currentItems && currentItems?.length > 0 && (
              <motion.div
                key="payment-pagination"
                className="payment-pagination"
                variants={paginationVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={listPayments}
                  setItemOffset={setItemOffset}
                  currentPage={itemOffset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {showPaymentHistory && (
          <PaymentHistory
            onClose={handleClose}
            selectedPaymentData={selectedPayment}
            sellerId={currentSeller}
          />
        )}
      </div>
    </motion.div>
  );
};

export default PaymentList;
