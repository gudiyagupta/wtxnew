//@ts-nocheck
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';

import Link from 'next/link';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';

import {
  ASSIGN_VEHICLE_FOR_ORDER,
  CANCEL_ORDER,
  CHANGE_ORDER_STATUS,
  GENERATE_QR_FOR_PPD,
} from '../../../../graphql/mutation/query/index';

import NftCardPreview from 'apps/ppd/components/nft-card-preview';
import PickupQr from 'apps/ppd/components/modal/pickup-qr';
import NftReceivedCard from 'apps/ppd/components/nft-received/page';
import {
  // GENERATE_LABEL,
  GET_BUYER_VEHICLE_LIST,
  GET_DRIVER_LIST,
  VIEW_ORDER_HISTORY,
} from '../../../../graphql/queries/index';
import QRCodeModal from '../../../../components/modal/qr-code-modal';
import OrderDetailModal from '../OrderDetailModal';
import viewIcon from '../../../../assets/eyeIcon.png';
import { FEDEX_URL } from 'apps/ppd/utils/constants';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_ORDER_HISTORY_ORDER_CHANGE_STATUS,
  PPD_ORDER_HISTORY_PPD_PURCHASE_ORDER,
  PPD_ORDER_HISTORY_PRIMARY_ORDER_GENERATE_QR,
  PPD_ORDER_HISTORY_PRIMARY_ORDER_SCAN_QR,
  PPD_ORDER_HISTORY_VIEW_LABEL,
  PPD_ORDER_HISTORY_VIEW_NFTCARD_DETAIL,
  PPD_ORDER_HISTORY_VIEW_TRACKORDER_DETAIL,
} from 'apps/ppd/constants/mix_panel_constant';

const ASSIGN_DRIVER_STATUS = [
  'READY_FOR_PICKUP_SELLER',
  'PROCESSING',
  'READY_FOR_PICKUP_PPD',
  'DELIVERED',
];
const SHOW_SCAN_QR_BTN = ['IN_TRANSIT_PPD'];
const SHOW_QR_BTN = ['READY_FOR_PICKUP_PPD'];

const page = (props: any) => {
  const searchParams = useSearchParams();
  const PPD_PO_ID = searchParams.get('ppd-poID');
  const [isloading, setIsloading] = useState<boolean>(false);
  const [openModal, SetOpenModel] = useState<any>(null);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [generateData, setGenerateData] = useState<any>();
  const [showQr, setShowQr] = useState(false);
  const [generateQRDataPPD] = useMutation(GENERATE_QR_FOR_PPD);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [filteredVehicle, setFilteredVehicle] = useState();
  const [isflyDown, setFlyDown] = useState(true);
  const [isflyUp, setFlyUp] = useState(true);

  const [assignedVehicleType, setAssignedVehicleType] = useState('');
  const [assignedVehickeId, setAssignedVehickeId] = useState('');
  const [assignedVehicleNumber, setAssignedVehicleNumber] = useState('');
  const [assignedDriverId, setAssignedDriverId] = useState('');
  const [assignedDriverName, setAssignedDriverName] = useState('');
  const [assignedDriverNumber, setAssignedDriverNumber] = useState('');

  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);

  const router = useRouter();
  const { id } = useParams();
  //  Fetching order history detail
  const { data, loading, refetch } = useQuery(VIEW_ORDER_HISTORY, {
    variables: {
      viewOrderHistoryId: id,
    },
    errorPolicy: 'all',
  });

  const [
    assignVehicleForOrder,
    {
      data: vehicleSuccessData,
      loading: vehicleSuccessLoading,
      error: vehicleSuccessError,
    },
  ] = useMutation(ASSIGN_VEHICLE_FOR_ORDER, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (data?.assignVehicleForOrder?.errors) {
        toast.error(`${data.assignVehicleForOrder.message}`);
      } else {
        toast.success(`${data.assignVehicleForOrder.message}`);
        refetch();
        vehicleRefetch();
      }
    },
  });
  // Cancel order Api
  const [cancelOrder] = useMutation(CANCEL_ORDER, {
    errorPolicy: 'all',
    onCompleted: () => {
      toast.success('Order cancelled succesfully');
      window.location.href = '/app/order-history';
    },
  });
  // Generate label api
  const handleGenerateLabel = () => {
    GenerateLabel({
      variables: {
        poId: id,
      },
    });
  };
  const [chnageOrderStatus] = useMutation(CHANGE_ORDER_STATUS, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      if (!data?.updateOrderStatus?.success) {
        toast.error(data?.updateOrderStatus?.message);
      } else {
        toast.success('Order status changed.');
        window.location.href = '/app/order-history';
      }
    },
  });
  const apiData: any = data?.viewOrderHistory?.data;

  const handleBack = () => {
    router.back();
  };

  const handleOpenVehicleTypeChange = async (e: any) => {
    await setAssignedVehicleType(e.target.value);
    await getDriverList();
  };

  const handleOpenVehicleChange = (e: any) => {
    setAssignedVehicleNumber(e?.target?.value);
    const index = e?.target?.selectedIndex;
    const el = e?.target?.childNodes[index];
    const id = el?.getAttribute('id');
    setAssignedVehickeId(id);
  };

  const handleOpenDriverChange = (e: any) => {
    setAssignedDriverId(e?.target?.value);
    const index = e?.target?.selectedIndex;
    const el = e?.target?.childNodes[index];
    const name = el.getAttribute('da-name');
    const no = el.getAttribute('da-number');
    setAssignedDriverName(name);
    setAssignedDriverNumber(no);
  };
  // Assign vehicles Order Api
  const handleSubmit = () => {
    assignVehicleForOrder({
      variables: {
        input: {
          assignes: [
            {
              addressIndex: 1,
              vehicleType: assignedVehicleType,
              driverName: assignedDriverName,
              driverId: assignedDriverId,
              vehicleId: assignedVehickeId,
              vehicleNumber: assignedVehicleNumber,
              driverPhone: assignedDriverNumber,
            },
          ],
          orderId: apiData?.id,
          pickup:
            apiData?.orderStatus === 'READY_FOR_PICKUP_SELLER' ? false : true,
        },
      },
    });
  };
  // Generate QR code API
  const generateQrCodeHandler = async (SubPoId: any) => {
    setIsloading(true);
    try {
      trackMixpanelEvent(PPD_ORDER_HISTORY_PRIMARY_ORDER_GENERATE_QR, {
        poId: SubPoId,
      });
      const { data } = await generateQRDataPPD({
        variables: {
          poId: SubPoId,
        },
      });
      if (data?.generateQRDataPPD?.success) {
        toast.success('QR data generated successfully');
        setGenerateData(data?.generateQRDataPPD?.data);
        setShowQr(true);
      } else {
        toast.error(data?.generateQRDataPPD?.message);
      }
      setIsloading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setIsloading(false);
    }
  };

  const handleClose = () => {
    setShowQr(false);
  };

  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  const handleCancel = () => {
    cancelOrder({ variables: { cancelOrderId: id } });
  };

  const handleChangeStatus = () => {
    trackMixpanelEvent(PPD_ORDER_HISTORY_ORDER_CHANGE_STATUS, {
      poId: apiData?.id,
    });
    chnageOrderStatus({ variables: { poId: apiData?.id } });
  };
  const handleUpdate = () => {
    setshowNftReceivedCard(false);
    refetch();
    vehicleRefetch();
  };
  const getOrderActionButton = (item: any, type?: any) => {
    switch (item?.orderStatus) {
      case 'IN_TRANSIT':
      case 'PROCESSING':
      case 'READY_FOR_PICKUP_PPD':
      case 'DELIVERED':
      case 'IN_TRANSIT_PPD':
        return (
          <button
            className="btn-filled width-160px ms-1 p-2"
            onClick={() => {
              if (item?.logisticsBy === 'ThirdParty') {
                trackMixpanelEvent(PPD_ORDER_HISTORY_VIEW_TRACKORDER_DETAIL, {
                  poId: item?.masterTrackingNumber,
                });
                window.open(
                  `${FEDEX_URL}${item?.masterTrackingNumber}`,
                  '_blank'
                );
              } else {
                const idParam =
                  type === 'sub-pickup'
                    ? `id=${item?.sellerPoId}`
                    : `id=${item?.id}`;
                trackMixpanelEvent(PPD_ORDER_HISTORY_VIEW_TRACKORDER_DETAIL, {
                  poId: idParam,
                });
                window.location.href = `/app/track-order?${idParam}`;
              }
            }}
          >
            Track Order
          </button>
        );
      default:
        return 'Action Needed';
    }
  };

  return (
    <Spinner show={loading}>
      <div className="card mt-5 p-4">
        <div className="d-flex justify-content-between detail-top-box mt-5 no-border-bottom-div">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-  mt-1 mb-1"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{
                fontSize: '25px',
                marginRight: '10px',
                color: '#010101',
              }}
              aria-hidden="true"
            ></i>
            <h4 className="back-button m-0">Order Details</h4>
          </div>
        </div>

        <div className="">
          <div className="row">
            <div className="col d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <h2 className="mb-0">PO ID:</h2>
                <h2 className="mb-0">{apiData?.id}</h2>

                <p className="mb-0 status-box">{apiData?.orderStatus}</p>
              </div>
              <div>
                {/* {apiData?.orderStatus === 'OPEN' && (
                  <button
                    className="status-box ps-3 pe-3"
                    onClick={handleCancel}
                  >
                    Cancel Order
                  </button>
                )} */}
                {apiData?.orderStatus === 'PROCESSING' && (
                  <button
                    className="btn-filled width-140px ms-1"
                    onClick={handleChangeStatus}
                  >
                    Change Status
                  </button>
                )}

                {(apiData?.orderStatus === 'IN_TRANSIT' ||
                  apiData?.orderStatus === 'PROCESSING' ||
                  apiData?.orderStatus === 'READY_FOR_PICKUP_PPD' ||
                  apiData?.orderStatus === 'DELIVERED' ||
                  apiData?.orderStatus === 'IN_TRANSIT_PPD') &&
                  apiData?.subDeliveryOrders === null && (
                    <button
                      className="btn-filled width-140px ms-1"
                      onClick={() => {
                        window.location.href = `/app/track-order?id=${apiData?.id}`;
                        trackMixpanelEvent(
                          PPD_ORDER_HISTORY_VIEW_TRACKORDER_DETAIL,
                          {
                            poId: apiData?.id,
                          }
                        );
                      }}
                    >
                      Track Order
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>

        <div className=" mt-4">
          <div className="row">
            <div className="col-md-4 col-xs-12">
              <h5>Buyer Details</h5>
              <p className="mb-1">
                <span style={{ width: 150, display: 'inline-block' }}>
                  Buyer Name:
                </span>
                {apiData?.buyer?.fullName}
              </p>
              <p className="mb-1">
                <span style={{ width: 150, display: 'inline-block' }}>
                  Email ID:
                </span>
                {apiData?.buyer?.email}
              </p>
              <p>
                <span style={{ width: 150, display: 'inline-block' }}>
                  Phone Number:
                </span>
                {apiData?.buyer?.phone}
              </p>
            </div>
            <div className="col-md-4 col-xs-12">
              <h5>Order Details</h5>
              <p className="mb-1">
                <span style={{ width: 150, display: 'inline-block' }}>
                  PO ID:
                </span>
                {apiData?.id}
              </p>
              <p className="mb-1">
                <span style={{ width: 150, display: 'inline-block' }}>
                  Order Date:
                </span>

                {moment(apiData?.createdAt).format('MM/DD/YYYY, HH:mm')}
              </p>
              <p>
                <span style={{ width: 150, display: 'inline-block' }}>
                  Total Amount:
                </span>
                ${apiData?.total}
              </p>
            </div>

            <div className="col-md-4 col-xs-12">
              <h5>NFT Card Details</h5>
              <div className="mt-1 d-flex align-items-center">
                <div style={{ width: 150 }}>Current Owner:</div>
                <div>
                  {apiData?.nftDetails?.nftHolder === 'TRANSX_DRIVER' ||
                  apiData?.nftDetails?.nftHolder === 'TRANSX_Driver'
                    ? 'GOX Driver'
                    : apiData?.nftDetails?.nftHolder.replace('_', ' ')}
                </div>
              </div>
              <div className="mt-1 d-flex align-items-center">
                <div style={{ width: 150 }}>NFT Card:</div>
                <div
                  className="link_button view-link mt-1 cursor-pointer"
                  onClick={() => {
                    setShowNft(true);
                    trackMixpanelEvent(PPD_ORDER_HISTORY_VIEW_NFTCARD_DETAIL, {
                      poId: apiData?.id,
                    });
                  }}
                >
                  {' '}
                  View Card
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="table-responsive mt-4">
          <table className="table table-striped table-hover table-bordered">
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Price</th>
                <th scope="col">Quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{apiData?.item?.name || 'N/A'}</td>
                <td>
                  {apiData?.item?.price
                    ? apiData?.item?.price
                    : apiData?.total || 'N/A'}
                </td>
                <td>
                  {apiData?.item?.quantity || 'N/A'} {apiData?.item?.unit}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {/* Sub Delivery ordr */}
        {apiData?.subDeliveryOrders?.length > 0 && (
          <div className="table-responsive mt-4">
            <h5>Delivery Orders</h5>
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Id</th>
                  <th scope="col">Order Status</th>
                  <th scope="col">Delivery Address</th>
                  <th scope="col"> Qr Code </th>
                  <th scope="col">Track Order</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {apiData?.subDeliveryOrders?.length > 0 ? (
                  <>
                    {apiData?.subDeliveryOrders?.map(
                      (item: any, index: any) => {
                        return (
                          <>
                            <tr key={index} className="tables-font-size">
                              <td
                                className="cursor-pointer"
                                onClick={() =>
                                  (window.location.href = `/app/order-history/${item?.id}`)
                                }
                              >
                                {item?.id || 'N/A'}
                              </td>
                              <td>{item?.orderStatus || 'N/A'}</td>{' '}
                              {/* Status */}
                              <td>
                                {' '}
                                {` ${
                                  item?.deliveryAddress?.[0]?.addressLine1 ?? ''
                                } ${
                                  item?.deliveryAddress?.[0]?.addressLine2 ?? ''
                                }, ${item?.deliveryAddress?.[0]?.city ?? ''}, ${
                                  item?.deliveryAddress?.[0]?.state ?? ''
                                }, ${
                                  item?.deliveryAddress?.[0]?.zipCode ?? ''
                                }, ${
                                  item?.deliveryAddress?.[0]?.country ?? ''
                                }`}
                              </td>
                              <td>
                                {item?.orderStatus ===
                                'READY_FOR_PICKUP_PPD' ? (
                                  <button
                                    className="btn-filled width-140px ms-1 "
                                    disabled={isloading}
                                    onClick={() =>
                                      generateQrCodeHandler(item?.id)
                                    }
                                  >
                                    {!isloading ? (
                                      'Show QR for pickup'
                                    ) : (
                                      <>
                                        <span
                                          className="spinner-border spinner-border-sm loader-btn"
                                          role="status"
                                          aria-hidden="true"
                                        ></span>
                                        <span className="sr-only">
                                          {' '}
                                          Loading...
                                        </span>
                                      </>
                                    )}
                                  </button>
                                ) : item?.orderStatus === 'DELIVERED' ||
                                  item?.orderStatus === 'IN_TRANSIT' ||
                                  item?.orderStatus === 'PROCESSING' ||
                                  item?.orderStatus === 'IN_TRANSIT_PPD' ? (
                                  'Not required'
                                ) : (
                                  'Action Needed'
                                )}
                              </td>
                              <td>{getOrderActionButton(item)}</td>
                              <td>
                                <div
                                  onClick={() =>
                                    (window.location.href = `/app/order-history/${item?.id}`)
                                  }
                                >
                                  <img
                                    src={viewIcon?.src}
                                    className="cursor-pointer"
                                    alt="view_order"
                                    height={24}
                                    width={24}
                                  />
                                </div>
                              </td>
                            </tr>
                          </>
                        );
                      }
                    )}
                  </>
                ) : (
                  <tr>
                    <td colSpan={11}>No order found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {/* Third Party shipment Tables */}
        {apiData?.additionalRequiredProduct?.length > 0 && (
          <div className="table-responsive mt-4">
            <h5>Sub Pickup Orders</h5>
            <table className="table table-striped table-hover table-bordered">
              <thead>
                <tr>
                  <th scope="col">Id</th>
                  <th scope="col">Order Status</th>
                  <th scope="col">Delivery Address</th>
                  <th scope="col">Service Type</th>
                  <th scope="col">Service Provider</th>
                  <th scope="col">Track Order</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {apiData?.additionalRequiredProduct?.length > 0 ? (
                  <>
                    {apiData?.additionalRequiredProduct?.map(
                      (item: any, index: any) => {
                        return (
                          <>
                            <tr key={index} className="tables-font-size">
                              <td
                                className="cursor-pointer"
                                onClick={() =>
                                  (window.location.href = `/app/order-history/${item?.sellerPoId}`)
                                }
                              >
                                {item?.sellerPoId || 'N/A'}
                              </td>
                              <td>{item?.orderStatus || 'N/A'}</td>{' '}
                              <td>
                                {' '}
                                {apiData?.ppd?.address
                                  ? `${
                                      apiData?.ppd?.address?.addressLine1 ?? ''
                                    } ${
                                      apiData?.ppd?.address?.addressLine2 ?? ''
                                    }, ${apiData?.ppd?.address?.city ?? ''}, ${
                                      apiData?.ppd?.address?.state ?? ''
                                    }, ${
                                      apiData?.ppd?.address?.zipCode ?? ''
                                    }, ${apiData?.ppd?.address?.country ?? ''}`
                                  : 'N/A'}
                              </td>
                              <td>
                                {item?.thirdPartyServiceType
                                  ? item?.thirdPartyServiceType
                                  : 'N/A'}
                              </td>
                              <td>
                                {item?.serviceType ? item?.serviceType : 'N/A'}
                              </td>
                              <td>
                                {getOrderActionButton(item, 'sub-pickup')}
                              </td>
                              <td>
                                <div
                                  onClick={() =>
                                    (window.location.href = `/app/order-history/${item?.sellerPoId}`)
                                  }
                                >
                                  <img
                                    src={viewIcon?.src}
                                    className="cursor-pointer"
                                    alt="view_order"
                                    height={24}
                                    width={24}
                                  />
                                </div>
                              </td>
                            </tr>
                          </>
                        );
                      }
                    )}
                  </>
                ) : (
                  <tr>
                    <td colSpan={11}>No order found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="  mb-3">
          <div className="row">
            <div className="d-flex align-items-center">
              <h5 className="mb-0">
                PPD Purchase Order:{' '}
                <span
                  onClick={() => {
                    trackMixpanelEvent(PPD_ORDER_HISTORY_PPD_PURCHASE_ORDER, {
                      poId: apiData?.id,
                    });
                  }}
                >
                  <Link
                    href={`/app/rfq-details/applied-${apiData?.id}`}
                    className="fs-6 order-history-link"
                  >
                    Click here to view
                  </Link>
                </span>
              </h5>
            </div>
          </div>
        </div>

        {apiData?.shipmentDetails !== null &&
          apiData?.logisticsBy !== 'ThirdParty' && (
            <>
              {apiData?.shipmentDetails?.labelDownload?.pdf && (
                <>
                  <div className="  mb-3">
                    <div className="row">
                      <div className="d-flex align-items-center ">
                        <h5 className="mb-0">
                          Logistics Label:{' '}
                          <span
                            onClick={() => {
                              trackMixpanelEvent(PPD_ORDER_HISTORY_VIEW_LABEL, {
                                href = apiData?.shipmentDetails?.labelDownload
                                  ?.pdf,
                              });
                            }}
                          >
                            <Link
                              href={
                                apiData?.shipmentDetails?.labelDownload?.pdf ||
                                ''
                              }
                              className="fs-6 order-history-link"
                              target="_black"
                            >
                              Click here to view
                            </Link>
                          </span>
                        </h5>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        {apiData?.logisticsBy === 'ThirdParty' && (
          <>
            {apiData?.labelData?.[0]?.url && (
              <>
                <div className="  mb-3">
                  <div className="row">
                    <div className="d-flex align-items-center ">
                      <h5 className="mb-0">
                        Logistics Label:{' '}
                        <span
                          onClick={() => {
                            trackMixpanelEvent(PPD_ORDER_HISTORY_VIEW_LABEL, {
                              href = apiData?.labelData?.[0]?.url,
                            });
                          }}
                        >
                          <Link
                            href={apiData?.labelData?.[0]?.url || ''}
                            className="fs-6 order-history-link"
                            target="_blank"
                          >
                            Click here to view
                          </Link>
                        </span>
                      </h5>
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {apiData?.additionalRequiredProduct?.some(
          (item) => item?.orderStatus === 'IN_TRANSIT_PPD'
        ) && (
          <div className="mt-5">
            <button
              className="btn btn-secondary pb-2"
              disabled={isloading}
              onClick={() => {
                setOpenQRModal(true);
                trackMixpanelEvent(PPD_ORDER_HISTORY_PRIMARY_ORDER_SCAN_QR);
              }}
            >
              {!isloading ? (
                'Scan QR from driver'
              ) : (
                <>
                  <span
                    className="spinner-border spinner-border-sm loader-btn"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  <span className="sr-only">Loading...</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
      {showNft && (
        <NftCardPreview
          order={apiData}
          show={showNft}
          onClose={() => setShowNft(false)}
          handleQRClick={(e: any) => {
            e.preventDefault();
            e.stopPropagation();
            setShowOrderDetailsModal(true);
          }}
        />
      )}

      {/* popup shows on click QR of card preview */}
      {showOrderDetailsModal && (
        <OrderDetailModal
          orderDetails={apiData}
          onClose={() => setShowOrderDetailsModal(false)}
        />
      )}

      {openQRModal && (
        <QRCodeModal
          onClose={() => setOpenQRModal(false)}
          setshowNftReceivedCard={setshowNftReceivedCard}
          handleClick={handleClick}
          setFlyUp={setFlyUp}
          setFlyDown={setFlyDown}
          refetch={refetch}
        />
      )}
      {showNftReceivedCard && (
        <NftReceivedCard
          flipped={flipped}
          setFlipped={setFlipped}
          vanished={vanished}
          setVanished={setVanished}
          initial={initial}
          setInitial={setInitial}
          handleClick={handleClick}
          order={apiData}
          setshowNftReceivedCard={setshowNftReceivedCard}
          isfly={isflyDown}
          isflyUp={isflyUp}
          handleUpdate={handleUpdate}
        />
      )}
      {showQr && (
        <PickupQr
          setshowNftReceivedCard={setshowNftReceivedCard}
          onClose={handleClose}
          id={id}
          generateData={generateData}
          setshowNftReceivedCard={setshowNftReceivedCard}
          setFlyUp={setFlyUp}
          setFlyDown={setFlyDown}
          refetch={refetch}
        />
      )}
    </Spinner>
  );
};

export default page;
