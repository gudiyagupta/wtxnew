'use client';

import Link from 'next/link';
import moment from 'moment';
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';
import viewIcon from '../../../../../assets/eyeIcon.png';
import newsubOrderData from '../../../../../data/sub_order_history.json';
import {
  formatDate,
  formatDecimalPrice,
  formattedAddress,
  ThirdPartyTrackingURL,
  TransxStatusType,
} from 'apps/buyer/utils/functions';
import {
  BUYER_ORDER_HISTORY_GOX_PURCHASE_ORDER,
  BUYER_ORDER_HISTORY_PPD_PURCHASE_ORDER,
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_ADD_REVIEW,
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_CHANGE_STATUS,
  BUYER_ORDER_HISTORY_SELLER_PURCHASE_ORDER,
  BUYER_ORDER_HISTORY_VIEW_PRIMARY_TRACKORDER_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';

type Props = {
  PoType: string | null;
  order: any;
  router: any;
  SetOpenModel: (value: any) => void;
  handleReadyForPickUpBuyer: (id: string) => void;
  handleOnholdStatus: (id: string, status: string) => void;
  orderId: string;
  setOpenQRModal: (value: boolean) => void;
  handleGenerateQR: (id: string) => void;
  handleGenerateLabel: () => void;
  handleViewCardClick: () => void;
  getOrderStatus: () => { name: string; class: string } | undefined;
  convertPrice: (value: any) => any;
};

export default function PrimaryOrderDetailsSection(props: Props) {
  const {
    PoType,
    order,
    router,
    SetOpenModel,
    handleReadyForPickUpBuyer,
    handleOnholdStatus,
    orderId,
    setOpenQRModal,
    handleGenerateQR,
    handleGenerateLabel,
    handleViewCardClick,
    getOrderStatus,
    convertPrice,
  } = props;

  return (
          <>
            <div className="h-100 pb-10">
              <div className="d-flex justify-content-between detail-top-box2 px-3">
                <div
                  className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
                  onClick={() => router.back()}
                >
                  <i
                    className="fa fa-angle-left back-arrow arrow-icon"
                    aria-hidden="true"
                  ></i>
                  <h5 className="back-button m-0">Order Details</h5>
                </div>

                <div className="d-flex align-items-center mt-3 gap-3">
                  {/* Dynamic Message Button based on PoType */}
                  {(PoType === 'Seller' ||
                    PoType === 'Ppd' ||
                    PoType === 'Transx') && (
                      <button
                        className="btn-filled width-140px ms-1"
                        onClick={() => {
                          // Extract user data based on PoType
                          let userId = null;
                          let userName = null;
                          let userType = null;
                          let userImage = null;

                          if (PoType === 'Seller' && order?.seller) {
                            userId = order.seller.id || order.sellerId;
                            userName = order.seller.businessName;
                            userType = 'seller';
                            userImage = order.seller.image || null;
                          } else if (PoType === 'Ppd' && order?.ppd) {
                            userId = order.ppd.id || order.ppdId;
                            userName = order.ppd.businessName;
                            userType = 'ppd';
                            userImage = order.ppd.image || null;
                          } else if (PoType === 'Transx' && order?.transx) {
                            userId = order.transx?.id || order.transxId;
                            userName = order.transx.businessName;
                            userType = 'transx';
                            userImage = order.transx.image || null;
                          }

                          if (userId && userName) {
                            const buyerId = Cookies.get('userId') || null;

                            // Primary key consumed by buyer message page for auto-opening exact chat
                            const mDetails: Record<string, any> = {
                              buyerId,
                              image: userImage,
                              name: userName,
                            };
                            if (userType === 'seller') mDetails.sellerId = userId;
                            if (userType === 'ppd') mDetails.ppdId = userId;
                            if (userType === 'transx') mDetails.transxId = userId;
                            localStorage.setItem('mDetails', JSON.stringify(mDetails));

                            // Store user data in localStorage for message page
                            const messageUserData = {
                              userType,
                              userId,
                              userName,
                              userImage,
                              userInfo: {
                                [`${userType}Id`]: userId,
                                name: userName,
                                image: userImage
                              }
                            };

                            localStorage.setItem('messageUserData', JSON.stringify(messageUserData));

                            // Redirect to message page
                            window.location.href = '/app/message';
                          } else {
                            toast.error('User information not available');
                          }
                        }}
                      >
                        {PoType === 'Seller'
                          ? 'Message Seller'
                          : PoType === 'Ppd'
                            ? 'Message PPD'
                            : 'Message GoX'}
                      </button>
                    )}

                  {(PoType === 'Seller' ||
                    PoType === 'Ppd' ||
                    PoType === 'Transx') && (
                      <>
                        {order?.orderStatus === 'DELIVERED' &&
                          ((PoType === 'Seller' && !order?.isReviewAdded) ||
                            (PoType === 'Ppd' && !order?.isPPDReviewAdded) ||
                            (PoType === 'Transx' &&
                              !order?.isTransxReviewAdded)) && (
                            <div
                              className="mt-4"
                              onClick={() => {
                                SetOpenModel(true);
                                trackMixpanelEvent(
                                  BUYER_ORDER_HISTORY_PRIMARY_ORDER_ADD_REVIEW,
                                  {
                                    orderType: PoType,
                                  }
                                );
                              }}
                            >
                              <p className="view-link cursor-pointer">
                                {' '}
                                {PoType === 'Seller'
                                  ? 'Review Product'
                                  : PoType === 'Transx'
                                    ? 'Review Delivery'
                                    : 'Review Order'}
                              </p>
                            </div>
                          )}
                      </>
                    )}
                  <div className="d-flex align-items-center">
                    <div>
                      {' '}
                      {(order?.orderStatus === 'IN_TRANSIT' ||
                        order?.orderStatus === 'IN_TRANSIT_PPD' ||
                        order?.orderStatus === 'PROCESSING' ||
                        order?.orderStatus === 'DELIVERED' ||
                        order?.orderStatus === 'READY_FOR_PICKUP_PPD') &&
                        order?.subDeliveryOrders === null && (
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              order?.logisticsBy === 'ThirdParty'
                                ? ThirdPartyTrackingURL(
                                  order?.serviceType,
                                  order?.masterTrackingNumber
                                )
                                : (window.location.href = `/app/orders/track-order/${orderId}`);
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_VIEW_PRIMARY_TRACKORDER_DETAIL,
                                {
                                  orderId: orderId,
                                }
                              );
                            }}
                          >
                            Track Order
                          </button>
                        )}
                    </div>
                    <div>
                      {' '}
                      {order?.orderStatus === 'CANCELLED' && (
                        <button
                          onClick={() =>
                            toast.success('Will be redirected to Zendesk')
                          }
                          className="btn-filter w-100"
                        >
                          Refund Order
                        </button>
                      )}
                      {/* Ready For Pickup Buyer */}
                      {order?.isBuyerToBuyerDelivery &&
                        order?.subDeliveryOrders?.length > 0 &&
                        order?.subDeliveryOrders?.[0]?.orderStatus ===
                        'OPEN' && (
                          <button
                            onClick={() => {
                              handleReadyForPickUpBuyer(
                                order?.subDeliveryOrders?.[0]?.id
                              );
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_PRIMARY_ORDER_CHANGE_STATUS,
                                {
                                  status: 'Ready for pickU buyer',
                                  orderId: order?.subDeliveryOrders?.[0]?.id,
                                }
                              );
                            }}
                            className="btn-filter w-100"
                          >
                            Ready For Pickup Buyer
                          </button>
                        )}
                      {/* Button for changing the status to open */}
                      {PoType === 'Seller' &&
                        order?.orderStatus === 'ON_HOLD' ? (
                        <button
                          onClick={() => {
                            handleOnholdStatus(order?.id, 'OPEN');
                            trackMixpanelEvent(
                              BUYER_ORDER_HISTORY_PRIMARY_ORDER_CHANGE_STATUS,
                              {
                                status: 'open',
                                orderId: order?.id,
                              }
                            );
                          }}
                          className="btn-filled width-100px ms-1"
                        >
                          Change To Open status
                        </button>
                      ) : PoType === 'Ppd' &&
                        order?.orderStatus === 'ON_HOLD' ? (
                        <button
                          onClick={() =>
                            handleOnholdStatus(order?.id, 'PROCESS')
                          }
                          className="btn-filled width-100px ms-1"
                        >
                          Change To Process
                        </button>
                      ) : (
                        ''
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-2">
                <div className="d-flex align-items-center mb-2 mb-md-0 mt-2">
                  <div className="id-title">PO ID: {order?.id}</div>

                  <span className={`badge ms-2 ${getOrderStatus()?.class}`}>
                    {getOrderStatus()?.name}
                  </span>

                  {order?.isSampleOrder && (
                    <span className="badge ms-2 status_delivered">
                      Sample Product
                    </span>
                  )}
                </div>

                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-4">
                      <div className="w-100">
                        {/* title */}
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          {PoType === 'Seller'
                            ? 'Seller Details'
                            : PoType === 'Ppd'
                              ? 'Ppd Details'
                              : PoType === 'Transx'
                                ? 'GoX Details'
                                : ''}
                        </h2>
                        {/* name */}
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">
                                {PoType === 'Seller'
                                  ? 'Seller Name'
                                  : PoType === 'Ppd'
                                    ? 'Ppd Name'
                                    : PoType === 'Transx'
                                      ? 'GoX Name'
                                      : ''}
                              </p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {PoType === 'Seller'
                                  ? order?.seller?.businessName || 'N/A'
                                  : PoType === 'Ppd'
                                    ? order?.ppd?.businessName
                                    : PoType === 'Transx'
                                      ? order?.transx?.businessName
                                      : ''}
                              </p>
                            </div>
                          </div>
                        </div>
                        {/* Email */}
                        {
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8">Email ID</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  {PoType === 'Seller'
                                    ? order?.seller?.email || 'N/A'
                                    : PoType === 'Ppd'
                                      ? order?.ppd?.email
                                      : PoType === 'Transx'
                                        ? order?.transx?.email
                                        : 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        }
                        {/* Phone Number */}
                        {
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8">Phone Number</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  {PoType === 'Seller'
                                    ? order?.seller?.phone || 'N/A'
                                    : PoType === 'Ppd'
                                      ? order?.ppd?.phone
                                      : PoType === 'Transx'
                                        ? order?.transx?.phone
                                        : 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        }
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8"> Integrity Tracker</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {order?.integrityTracker ? `Yes ` : 'No'}
                                {order?.trackerData?.trackerRequired &&
                                  ` ( No. Of Tracker ${order?.trackerData?.trackerRequired})`}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          Order Details
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">PO ID</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">{order?.id}</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Order Date</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7 text-left">
                                {/* {moment(order?.sellerPo?.date).format('lll') ||
                                  'N/A'}{' '} */}
                                {formatDate(
                                  order?.createdAt,
                                  'MMM D, YYYY h:mm A'
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Total Amount</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {formatDecimalPrice(order?.total) || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        {order?.transXOrderType &&
                          order?.logisticsBy !== 'ThirdParty' && (
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">GoX order Type</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {TransxStatusType(order?.transXOrderType)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        {order?.logisticsBy === 'ThirdParty' && (
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8">Shipment booked through</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  {order?.serviceType || 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          NFT Card Details
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Current Owner</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7 mt-1">
                                <p className="tit-7 mt-1">
                                  {order?.nftDetails?.nftHolder ===
                                    'TRANSX_DRIVER' ||
                                    order?.nftDetails?.nftHolder ===
                                    'TRANSX_Driver'
                                    ? 'GOX Driver'
                                    : order?.nftDetails?.nftHolder || 'N/A'}
                                </p>
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100 ">
                            <div className="col-4">
                              <p className="tit-8">NFT card</p>
                            </div>
                            <div className="col-8">
                              <p
                                className="link_button view-link mt-1 cursor-pointer"
                                onClick={handleViewCardClick}
                              >
                                View Card
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-body p-0 pb-4">
                <div className="table-responsive">
                  <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox table-order-detail">
                    <thead>
                      <tr>
                        <th>
                          <span>Product</span>
                        </th>
                        <th>
                          <span>Product Type</span>
                        </th>
                        {order?.isFutureHarvest && <th>Status</th>}
                        {order?.isFutureHarvest && <th>Ready Date Range</th>}
                        <th>
                          <span>Price</span>
                        </th>
                        <th>
                          <span>Quantity</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="cursor-pointer">
                        <td>{order?.item?.name || 'N/A'}</td>
                        <td>
                          <span className="text-body">
                            {order?.isFutureHarvest
                              ? 'Future Listing'
                              : 'Current Listing'}
                          </span>
                        </td>

                        {/* Show only if future harvest */}
                        {order?.isFutureHarvest && (
                          <td>
                            <span className="text-body">
                              {order?.futureHarvestStatus === "harvested" ?
                                "Harvested" : "Not Harvested"}
                            </span>
                          </td>
                        )}
                        {order?.isFutureHarvest && (
                          <td>
                            <span className="text-body">
                              {`${moment(
                                order?.futureHarvestDateRange?.startDate
                              ).format('DD/MM/YYYY')} - ${moment(
                                order?.futureHarvestDateRange?.endDate
                              ).format('DD/MM/YYYY')}`}
                            </span>
                          </td>
                        )}
                        <td>{convertPrice(order?.item?.price || convertPrice(order?.total) || 'N/A')}</td>
                        <td>{order?.item?.quantity} {order?.item?.unit}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              {/* sub order */}
              {!order?.isBST && (
                <div className="mt-4 ms-3">
                  {PoType === 'Transx' &&
                    order?.transXOrderType === 'Transx_Main' && (
                      <div className="table-responsive mt-4">
                        <h5>Sub Orders</h5>
                        <table className="table table-striped table-hover table-bordered">
                          <thead>
                            <tr>
                              {newsubOrderData?.tableColumn?.map(
                                (column: any, index: number) => (
                                  <th
                                    className={`${index == 0 ? 'pe-13' : ''}`}
                                    key={column?.index}
                                  >
                                    {column?.name}
                                  </th>
                                )
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {order?.subOrders?.length > 0 ? (
                              <>
                                {order?.subOrders?.map(
                                  (item: any, index: any) => {
                                    return (
                                      <>
                                        <tr
                                          key={index}
                                          className="tables-font-size"
                                        >
                                          <td
                                            className="cursor-pointer"
                                            onClick={() =>
                                              (window.location.href = `/app/orders/${item?.id}?PoType=Seller`)
                                            }
                                          >
                                            {item?.id || 'N/A'}
                                          </td>
                                          <td>{item?.poType || 'N/A'}</td>
                                          <td>{item?.hubName || 'N/A'}</td>
                                          <td>${item?.total || 'N/A'}</td>
                                          <td>
                                            {moment(item?.createdAt).format(
                                              'MM/DD/YYYY, HH:mm'
                                            ) || 'N/A'}
                                          </td>
                                          <td>{item?.orderStatus || 'N/A'}</td>{' '}
                                          {/* Status */}
                                          <td>
                                            <div
                                              onClick={() =>
                                                (window.location.href = `/app/orders/${item?.id}?PoType=${item?.poType}`)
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
                </div>
              )}

              {/* Ppd sub order */}
              {!order?.isBST && (
                <div className="mt-4 ms-3">
                  {PoType === 'Ppd' &&
                    order?.additionalRequiredProduct?.length > 0 && (
                      <div className="table-responsive mt-4">
                        <h5>Sub Orders</h5>
                        <table className="table table-striped table-hover table-bordered">
                          <thead>
                            <tr>
                              <th>Id</th>
                              <th>Product Name</th>
                              <th>Quantity</th>
                              <th>Order Status</th>
                              {order?.logisticsBy === 'ThirdParty' && (
                                <>
                                  <th>Service Type</th>
                                  <th>Service Provider</th>
                                  <th>Logistic Label</th>
                                </>
                              )}
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order?.additionalRequiredProduct?.length > 0 ? (
                              <>
                                {order?.additionalRequiredProduct?.map(
                                  (item: any, index: any) => {
                                    return (
                                      <>
                                        <tr
                                          key={index}
                                          className="tables-font-size"
                                        >
                                          <td
                                            className="cursor-pointer"
                                            onClick={() =>
                                              (window.location.href = `/app/orders/${item?.sellerPoId}?PoType=Seller`)
                                            }
                                          >
                                            {item?.sellerPoId || 'N/A'}
                                          </td>
                                          <td>{item?.name || 'N/A'}</td>
                                          <td>
                                            {item?.quantity} {item?.unit}
                                          </td>
                                          {/* Status */}
                                          <td>
                                            {item?.isSellerOrderRequired ===
                                              false &&
                                              item?.orderStatus === null
                                              ? 'Skipped Po'
                                              : item?.orderStatus
                                                ? item?.orderStatus
                                                : 'N/A'}
                                          </td>
                                          {order?.logisticsBy ===
                                            'ThirdParty' && (
                                              <>
                                                {/* Service Type */}
                                                <td>Third Party</td>
                                                {/* Service Provider */}
                                                <td>
                                                  {item?.serviceType
                                                    ? `${item?.serviceType} - ${item?.thirdPartyServiceType}`
                                                    : 'N/A'}
                                                </td>
                                                {/* Logistic Label */}
                                                <td>
                                                  {item?.labelData?.[0]?.url ? (
                                                    <a
                                                      className="color-blue"
                                                      href={
                                                        item?.labelData?.[0]?.url
                                                      }
                                                      target="_blank"
                                                    >
                                                      View
                                                    </a>
                                                  ) : (
                                                    'N/A'
                                                  )}
                                                </td>
                                              </>
                                            )}
                                          {/* action */}
                                          <td>
                                            <div
                                              onClick={() => {
                                                if (item?.sellerPoIds) {
                                                  window.location.href = `/app/orders/${item.sellerPoId}?PoType=Seller`;
                                                }
                                              }}
                                              className={`cursor-pointer ${!item?.sellerPoId ||
                                                  !item?.orderStatus
                                                  ? 'pointer-events-none opacity-50'
                                                  : ''
                                                }`}
                                              title={
                                                !item?.sellerPoId ||
                                                  !item?.orderStatus
                                                  ? 'This item was skipped from the PO'
                                                  : 'View Order'
                                              }
                                            >
                                              <img
                                                src={viewIcon?.src}
                                                alt="view_order"
                                                height={24}
                                                width={24}
                                              />
                                            </div>
                                          </td>

                                          {/* <td>
                                            <div
                                             
                                              onClick={() =>
                                                (window.location.href = `/app/orders/${item?.sellerPoId}?PoType=Seller`)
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
                                          </td> */}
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
                </div>
              )}

              {/* Sub Delivery Order */}
              {order?.subDeliveryOrders?.length > 0 && (
                <div className="table-responsive mt-4">
                  <h5>Sub Delivery Orders</h5>
                  <table className="table table-striped table-hover table-bordered">
                    <thead>
                      <tr>
                        <th scope="col">Id</th>
                        <th scope="col">Order Status</th>
                        <th scope="col">Delivery Address</th>
                        {order?.logisticsBy !== 'ThirdParty' &&
                          PoType === 'Transx' && (
                            <th scope="col">Action Needed</th>
                          )}
                        {order?.logisticsBy === 'ThirdParty' && (
                          <>
                            <th scope="col">Service Type</th>
                            <th scope="col">Service Provider</th>
                          </>
                        )}
                        <th scope="col">Track Order</th>
                        <th scope="col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order?.subDeliveryOrders?.length > 0 ? (
                        <>
                          {order?.subDeliveryOrders?.map(
                            (item: any, index: any) => {
                              return (
                                <>
                                  <tr key={index} className="tables-font-size">
                                    {/* id */}
                                    <td
                                      className="cursor-pointer"
                                      onClick={() =>
                                        (window.location.href = `/app/orders/${item?.id}?PoType=Transx`)
                                      }
                                    >
                                      {item?.id || 'N/A'}
                                    </td>
                                    {/* order status */}
                                    <td>{item?.orderStatus || 'N/A'}</td>{' '}
                                    {/* address */}
                                    <td>
                                      {formattedAddress(
                                        item?.deliveryAddress?.[0]
                                      )}
                                    </td>
                                    {/* action needed */}
                                    {order?.logisticsBy !== 'ThirdParty' &&
                                      PoType === 'Transx' && (
                                        <td>
                                          {item?.orderStatus ===
                                            'IN_TRANSIT' ? (
                                            <div className="d-flex align-items-center gap-5">
                                              <button
                                                className="btn-filled  ms-1"
                                                onClick={() =>
                                                  setOpenQRModal(true)
                                                }
                                              >
                                                Scan QR to confirm delivery
                                              </button>
                                            </div>
                                          ) : item?.orderStatus ===
                                            'DELIVERED' ||
                                            item?.orderStatus ===
                                            'PROCESSING' ? (
                                            'N/A'
                                          ) : order?.isBST &&
                                            order?.isBuyerToBuyerDelivery &&
                                            item?.orderStatus ===
                                            'READY_FOR_PICKUP_BUYER' ? (
                                            <div className="d-flex align-items-center gap-5">
                                              <button
                                                className="btn-filled  ms-1"
                                                onClick={() =>
                                                  handleGenerateQR(item?.id)
                                                }
                                              >
                                                Generate QR
                                              </button>
                                            </div>
                                          ) : (
                                            'N/A'
                                          )}
                                        </td>
                                      )}
                                    {order?.logisticsBy === 'ThirdParty' && (
                                      <>
                                        {/* Service Type */}
                                        <td>Third Party</td>
                                        {/* Service Provider */}
                                        <td>
                                          {item?.serviceType
                                            ? `${item?.serviceType} - ${item?.thirdPartyServiceType}`
                                            : 'N/A'}
                                        </td>
                                      </>
                                    )}
                                    {/* tracker order */}
                                    <td>
                                      {item?.orderStatus === 'IN_TRANSIT' ||
                                        item?.orderStatus === 'PROCESSING' ||
                                        item?.orderStatus ===
                                        'READY_FOR_PICKUP_PPD' ||
                                        item?.orderStatus === 'DELIVERED' ||
                                        item?.orderStatus === 'IN_TRANSIT_PPD' ||
                                        item?.logisticsBy === 'ThirdParty' ? (
                                        <button
                                          className="btn-filled width-160px ms-1 p-2"
                                          onClick={() => {
                                            item?.logisticsBy === 'ThirdParty'
                                              ? ThirdPartyTrackingURL(
                                                item?.serviceType,
                                                item?.masterTrackingNumber
                                              )
                                              : (window.location.href = `/app/orders/track-order/${item.id}`);
                                            trackMixpanelEvent(
                                              BUYER_ORDER_HISTORY_VIEW_PRIMARY_TRACKORDER_DETAIL,
                                              {
                                                orderId: orderId,
                                              }
                                            );
                                          }}
                                        >
                                          Track Order
                                        </button>
                                      ) : (
                                        'Action Needed'
                                      )}
                                    </td>
                                    {/* action */}
                                    <td>
                                      <div
                                        onClick={() =>
                                          (window.location.href = `/app/orders/${item?.id}?PoType=Transx`)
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
              {order?.logisticsBy === 'ThirdParty' &&
                order?.labelData?.[0]?.url &&
                order?.orderStatus !== 'PAYMENT_INITIATED' &&
                order?.orderStatus !== 'ON_HOLD' && (
                  <>
                    <div className="  mb-3">
                      <div className="row">
                        <div className="d-flex align-items-center ">
                          <h5 className="mb-0">
                            Logistics Label:{' '}
                            <span>
                              <Link
                                href={order?.labelData?.[0]?.url}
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

              {order?.logisticsBy !== 'ThirdParty' &&
                order?.shipmentDetails !== null &&
                order?.orderStatus !== 'PAYMENT_INITIATED' &&
                order?.orderStatus !== 'ON_HOLD' && (
                  <>
                    {order?.shipmentDetails?.labelDownload?.pdf && (
                      <>
                        <div className="  mb-3">
                          <div className="row">
                            <div className="d-flex align-items-center ">
                              <h5 className="mb-0">
                                Logistics Label:{' '}
                                <span>
                                  <Link
                                    href={
                                      order?.shipmentDetails?.labelDownload?.pdf
                                        ? order?.shipmentDetails?.labelDownload
                                          ?.pdf
                                        : ''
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
              {((order?.logisticsBy === 'ThirdParty' &&
                order?.labelData === null) ||
                (order?.logisticsBy !== 'ThirdParty' &&
                  order?.shipmentDetails === null)) &&
                order?.orderStatus !== 'PAYMENT_INITIATED' &&
                order?.orderStatus !== 'ON_HOLD' &&
                order?.transXOrderType !== 'Transx_Main' &&
                PoType !== 'Transx' && (
                  <div className="  mb-3">
                    <div className="row">
                      <div className="d-flex align-items-center ">
                        <h5 className="mb-0">
                          Logistics Label:{' '}
                          <span onClick={handleGenerateLabel}>
                            <a className="fs-6 order-history-link ml-5 cursor-pointer">
                              Generate Label
                            </a>
                          </span>
                        </h5>
                      </div>
                    </div>
                  </div>
                )}

              {/* {order?.shipmentDetails?.trackingNumber && (
            <div className="  mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Tracking Link:{' '}
                    <span>
                      <a
                        href={`${order?.shipmentDetails?.trackingLink}`}
                        className="fs-6 order-history-link"
                        target="_black"
                      >
                        {order?.shipmentDetails?.trackingLink}
                      </a>
                    </span>
                  </h5>
                </div>
              </div>
            </div>
          )} */}
              {PoType === 'Transx' && (
                <div className="d-flex align-items-center gap-10 mt-2">
                  <p className="purchase-title">GoX Purchase Order</p>
                  <p
                    onClick={() => {
                      trackMixpanelEvent(
                        BUYER_ORDER_HISTORY_GOX_PURCHASE_ORDER,
                        {
                          orderId: order?.id,
                        }
                      );
                    }}
                  >
                    {' '}
                    <Link
                      href={`/app/rfq/view-details/accepted/transx/${order?.id}`}
                      className="view-link"
                    >
                      Click here to View
                    </Link>
                  </p>
                </div>
              )}
              {order?.sellerPo && (
                <div className="d-flex align-items-center gap-9">
                  <p className="purchase-title">Seller Purchase Order</p>
                  <p
                    onClick={() => {
                      trackMixpanelEvent(
                        BUYER_ORDER_HISTORY_SELLER_PURCHASE_ORDER,
                        {
                          orderId: order?.sellerPo?.poId,
                        }
                      );
                    }}
                  >
                    {' '}
                    <Link
                      href={`/app/rfq/view-details/accepted/seller/${order?.sellerPo?.poId}`}
                      className="view-link"
                    >
                      Click here to View
                    </Link>
                  </p>
                </div>
              )}
              {order?.ppdPo && (
                <div className="d-flex align-items-center gap-10">
                  <p className="purchase-title">PPD Purchase Order</p>
                  <p
                    onClick={() => {
                      trackMixpanelEvent(
                        BUYER_ORDER_HISTORY_PPD_PURCHASE_ORDER,
                        {
                          orderId: order?.ppdPo?.poId,
                        }
                      );
                    }}
                  >
                    {' '}
                    <Link
                      href={`/app/rfq/view-details/accepted/ppd/received/${order?.ppdPo?.poId}`}
                      className="view-link"
                    >
                      Click here to View
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </>
  );
}
