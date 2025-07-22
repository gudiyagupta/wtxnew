/* eslint-disable  */
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import moment from 'moment';
// @ts-ignore
import Stepper from 'react-stepper-horizontal';
import mango from '../../assets/Mango.png';
import { useQuery } from '@apollo/client';
import { GET_PAYMENT_DETAILS_BY_ID } from '../../graphql/queries/payment';
import data from 'apps/seller/data/admin_menu';

interface BuyerInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface OrderInfo {
  id: string;
  date: string;
  totalAmount?: string;
}

interface ProductInfo {
  coverImage: string;
  price: string;
  quantity: string;
  unit: string;
  total: string;
  productName: string;
}

interface PaymentInfo {
  updatedAt: string;
  status: string;
}

const PaymentHistory = (props: any) => {
  const orderDetails = props.selectedPaymentData;
  const orderId = orderDetails?.id;
  const sellerID = props?.sellerId?.userId;
  const [buyerInfo, setBuyerInfo] = useState<BuyerInfo>();
  const [orderInfo, setOrderInfo] = useState<OrderInfo>();
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>();
  const [productInfo, setProductInfo] = useState<ProductInfo>();

  const { data: paymentData } = useQuery(GET_PAYMENT_DETAILS_BY_ID, {
    variables: {
      sellerId: sellerID,
      paymentId: orderId,
    },
  });
  useEffect(() => {
    if (paymentData) {
      const orderDatadyID = paymentData?.getPaymentDetailsById?.data[0];
      setBuyerInfo(orderDatadyID?.buyer);
      setOrderInfo(orderDatadyID?.order);
      setPaymentInfo(orderDatadyID?.payment);
      setProductInfo(orderDatadyID?.product);
    }
  }, [paymentData]);

  const steps = [
    {
      title:
        paymentInfo?.status === 'INITIATED'
          ? 'Payment Initiated'
          : 'Payment Initiated',
      showText: paymentInfo?.updatedAt
        ? moment(paymentInfo?.updatedAt)
            .local()
            .format('D-MMM-YY, HH:mm')
            .toString()
        : 'N/A',
    },
    { title: 'Payment Processing', showText: '04/12/2024 14:24' },
    { title: 'Payment in Escrow', showText: '04/12/2024 14:24' },
    { title: 'Payment Completed', showText: '04/12/2024 14:24' },
  ];

  const modifiedSteps = steps.map((step) => ({
    title: (
      <div className="payment_history">
        <span className="payment_title">{step.title}</span>
        <br />
        <span className="payment_label">{step.showText}</span>
      </div>
    ),
  }));

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="paymentHistoryModal"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="position-absolute close_icon">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-body mt-5">
              <div className="container">
                <div className="row mb-3">
                  <div className="d-md-flex justify-content-between">
                    <div className="d-flex align-items-center mb-2 mb-md-0">
                      <div className="d-block">
                        {/* Static data */}
                        <h2 className="mb-0">
                          Order ID: {orderDetails.id.slice(0, 10)}
                        </h2>
                      </div>
                    </div>
                  </div>
                  <div className="mt-8">
                    <div className="row">
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Customer Details</h6>
                          <p className="mb-1 lh-lg">
                            {buyerInfo?.name}
                            <br />
                            {/* Static Data */}
                            {buyerInfo?.email}
                            <br />+{buyerInfo?.phone}
                          </p>
                        </div>
                      </div>

                      <div className="col-lg-4"></div>
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Order Details</h6>
                          <p className="mb-1 lh-lg">
                            Order ID:{' '}
                            <span className="text-dark">
                              {orderInfo?.id.slice(0, 10)}
                            </span>
                            <br />
                            Order Date:{' '}
                            <span className="text-dark">
                              {moment(orderInfo?.date)
                                .local()
                                .format('D-MMM-YY, HH:mm')
                                .toString()}
                            </span>
                            <br />
                            Order Total:{' '}
                            <span className="text-dark">
                              {orderInfo && orderInfo.totalAmount
                                ? `$${orderInfo.totalAmount}`
                                : 'N/A'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row m-0 p-0">
                  <div className="table-responsive p-0">
                    {/* Table */}
                    <table className="table mb-0 text-nowrap table-centered">
                      {/* Table Head */}
                      <thead className="bg-light">
                        <tr>
                          <th>Products</th>
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      {/* tbody */}
                      <tbody>
                        <tr>
                          <td>
                            <a href="#" className="text-inherit">
                              <div className="d-flex align-items-center">
                                <div>
                                  <img
                                    src={
                                      productInfo?.coverImage
                                        ? productInfo?.coverImage
                                        : ''
                                    }
                                    className="icon-shape icon-lg"
                                  />
                                </div>
                                <div className="ms-lg-4 mt-2 mt-lg-0">
                                  <h5 className="mb-0 h6">
                                    {productInfo?.productName
                                      ? productInfo?.productName
                                      : ''}
                                  </h5>
                                </div>
                              </div>
                            </a>
                          </td>
                          <td>
                            <span className="text-body">
                              {productInfo?.price ? productInfo?.price : 'N/A'}
                            </span>
                          </td>
                          <td>
                            {' '}
                            {productInfo?.quantity
                              ? productInfo?.quantity
                              : 'N/A'}
                            {productInfo?.unit ? productInfo?.unit : ''}
                          </td>
                          <td>
                            {productInfo?.total ? productInfo?.total : 'N/A'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="row  p-8 payment_stepper">
                    <Stepper
                      steps={modifiedSteps}
                      activeStep={0}
                      activeColor="#007bff"
                      completeColor="#28a745"
                      circleFontSize={0}
                      titleFontSize={16}
                      circleTop={0}
                      circleSize={24}
                      size={24}
                      completeBarColor="#007bff"
                      defaultBarColor="#e0e0e0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
