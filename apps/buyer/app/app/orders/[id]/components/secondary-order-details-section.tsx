'use client';

import moment from 'moment';
import { formatDate, formatDecimalPrice } from 'apps/buyer/utils/functions';
import {
  BUYER_ORDER_HISTORY_DELETE_SECONDARY_ORDER,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_ARRANGE_LOGISTICS,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_PLACE_BID_AGAIN,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_RAISE_GOX_RFQ,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_RELIST,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { PriceBreakDownCard } from 'apps/buyer/components/cards/price-breakdown';

type Props = {
  order: any;
  userId: string;
  orderId: string;
  router: any;
  setAcceptOpen: (value: boolean) => void;
  handleViewCardClick: () => void;
};

export default function SecondaryOrderDetailsSection(props: Props) {
  const { order, userId, orderId, router, setAcceptOpen, handleViewCardClick } = props;

  return (
          <>
            <div className="h-100 pb-10 ">
              <div className="d-flex justify-content-between detail-top-box2 px-3">
                <div
                  className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
                  onClick={() => router.back()}
                >
                  <i
                    className="fa fa-angle-left back-arrow arrow-icon"
                    aria-hidden="true"
                  ></i>
                  <h5 className="back-button m-0">
                    {' '}
                    {order?.createdBy === userId ? 'Sell' : 'Buy'} Order Details
                  </h5>
                </div>
                <div className="d-flex mt-3 gap-3">
                  <div className="d-flex">
                    {order?.createdBy != userId &&
                      order?.status === 'sold' &&
                      order?.poDetails?.orderStatus === 'OPEN' && (
                        <div>
                          {' '}
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              window.location.href = `/app/rfq/shipment-option`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_ARRANGE_LOGISTICS,
                                {
                                  orderId: order?.orderId,
                                }
                              );
                            }}
                          >
                            Arrange Logistics
                          </button>
                        </div>
                      )}
                    {order?.createdBy != userId &&
                      order?.status === 'sold' &&
                      order?.poDetails?.orderStatus === 'OPEN' && (
                        <div>
                          {' '}
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              window.location.href = `/app/rfq/raise-rfq-transx`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_RAISE_GOX_RFQ,
                                {
                                  orderId: order?.orderId,
                                }
                              );
                            }}
                          >
                            Raise Open GoX Rfq
                          </button>
                        </div>
                      )}
                    {order?.orderType === 'AUCTION' &&
                      order?.status === 'onGoing' &&
                      order?.highestBidderId !== userId &&
                      order?.createdBy !== userId && (
                        <div>
                          {' '}
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              window.location.href = `/productdetailpage?id=${orderId}`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_PLACE_BID_AGAIN,
                                {
                                  orderId: orderId,
                                }
                              );
                            }}
                          >
                            Place a Bid Again
                          </button>
                        </div>
                      )}
                    {order?.createdBy === userId &&
                      order?.status === 'onGoing' && (
                        <div>
                          {' '}
                          <button
                            className="btn-filter w-100"
                            onClick={() => {
                              setAcceptOpen(true);
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_DELETE_SECONDARY_ORDER,
                                {
                                  orderId: order?.orderId,
                                }
                              );
                            }}
                          >
                            Delete Order
                          </button>
                        </div>
                      )}
                    {order?.createdBy != userId &&
                      order?.status === 'sold' &&
                      order?.poDetails?.orderStatus === 'ON_HOLD' && (
                        <div>
                          <button
                            onClick={() => {
                              window.location.href = `/app/orders?tab=ready`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_RELIST
                              );
                            }}
                            className="btn-filter w-100"
                          >
                            Re-list
                          </button>
                        </div>
                      )}
                  </div>
                </div>
              </div>
              <div className="p-2">
                <div className="d-flex align-items-center mb-2 mb-md-0 mt-2">
                  <div className="id-title">ORDER ID: {order?.orderId}</div>

                  <span className={`badge ms-2 status_open`}>
                    {order?.createdBy != userId && order?.status === 'sold'
                      ? 'Received'
                      : order?.orderType === 'AUCTION' &&
                        order?.status === 'onGoing' &&
                        order?.highestBidderId === userId
                        ? 'Auction Ongoing'
                        : order?.orderType === 'AUCTION' &&
                          order?.status === 'onGoing' &&
                          order?.highestBidderId !== userId &&
                          order?.createdBy !== userId
                          ? 'Outbid'
                          : order?.createdBy === userId &&
                            order?.status === 'onGoing'
                            ? 'Ongoing'
                            : order?.createdBy === userId && order?.status === 'sold'
                              ? 'Sold'
                              : order?.status}
                  </span>
                </div>

                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-4">
                      {order?.createdBy === userId ? (
                        <>
                          <div className="w-100">
                            <h2 className="table-title1 mt-n-15 mt-5 p-0">
                              Buyer Details
                            </h2>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Buyer Name</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.buyer?.fullName || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Email ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.buyer?.email || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.buyer?.phone || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-100">
                            <h2 className="table-title1 mt-n-15 mt-5 p-0">
                              Seller Details
                            </h2>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Seller Name</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.seller?.businessName ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Email ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.seller?.email || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.seller?.phone || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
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
                              <p className="tit-8">Product Type</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {order?.orderType || 'N/A'}
                              </p>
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
                                {/* {moment(order?.createdAt).format('lll') ||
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
                              <p className="tit-8">Start Price</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {order?.orderType === 'AUCTION' ? (
                                  <>
                                    {formatDecimalPrice(
                                      order?.auctionDetails?.startingBid
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {formatDecimalPrice(
                                      order?.fixedPriceDetails?.price
                                    )}
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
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
                                {order?.poDetails?.nftDetails?.nftHolder ===
                                  'TRANSX_DRIVER' ||
                                  order?.poDetails?.nftDetails?.nftHolder ===
                                  'TRANSX_Driver'
                                  ? 'GOX Driver'
                                  : order?.poDetails?.nftDetails?.nftHolder ||
                                  'N/A'}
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
              {/* pricebreakdown */}

              <div className="mt-4 ms-3">
                <div className="table-responsive mt-4">
                  <h5>Secondary Po Detail</h5>
                  <table className="table table-striped table-hover table-bordered">
                    <thead>
                      <tr>
                        <th>Product</th>

                        <th>Quantity</th>
                        <th>Listing Method</th>
                        <th>Start Price</th>
                        <th>Created On</th>
                        {order?.orderType === 'AUCTION' && (
                          <>
                            <th>End Date</th>
                            <th>Highest Bid</th>
                          </>
                        )}
                        <th>Buyer</th>
                      </tr>
                    </thead>
                    <tbody>
                      <>
                        <tr className="tables-font-size">
                          <td>{order?.productName || 'N/A'}</td>
                          <td className="text-truncate">
                            {order?.poDetails?.item?.quantity || 'N/A'}{' '}
                            {order?.poDetails?.item?.unit}
                          </td>
                          <td>{order?.orderType || 'N/A'}</td>
                          {order?.orderType === 'AUCTION' ? (
                            <>
                              <td>
                                {formatDecimalPrice(
                                  order?.auctionDetails?.startingBid
                                )}
                              </td>
                            </>
                          ) : (
                            <>
                              <td>
                                {formatDecimalPrice(
                                  order?.fixedPriceDetails?.price
                                )}
                              </td>
                            </>
                          )}

                          <td>{moment(order?.createdAt).format('lll')}</td>
                          {order?.orderType === 'AUCTION' && (
                            <>
                              <td>
                                {order?.auctionDetails?.endTime
                                  ? moment(
                                    order?.auctionDetails?.endTime
                                  ).format('lll')
                                  : 'N/A'}
                              </td>
                              <td>
                                {order?.highestBid !== '0'
                                  ? formatDecimalPrice(
                                    parseFloat(order?.highestBid)
                                  )
                                  : 'N/A'}
                              </td>
                            </>
                          )}
                          {order?.orderType === 'AUCTION' ? (
                            <td>{order?.highestBidderName || 'N/A'}</td>
                          ) : (
                            <td>
                              {' '}
                              {order?.poDetails?.buyer?.fullName || 'N/A'}
                            </td>
                          )}
                        </tr>
                      </>
                    </tbody>
                  </table>
                </div>
              </div>

              <PriceBreakDownCard
                orderType="secondary"
                poType="Order"
                IntegrityTracker={false}
                platformFee={order?.dsrFees}
                total={order?.totalAmount}
                orderAmoount={order?.fixedPriceDetails?.price}
              />
            </div>
          </>
  );
}
