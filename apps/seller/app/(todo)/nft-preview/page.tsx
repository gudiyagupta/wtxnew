'use client';

import Image from 'next/image';
import { useState } from 'react';
import { formatUnit } from '@wtx/helper';
import ReactCardFlip from 'react-card-flip';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';
import { useQuery } from '@apollo/client';
import { getLatestBlockchainExplorerUrl } from '@wtx/shared/ui';

import QR from '../../../assets/qr.png';
import Logo from '../../../assets/wtx-logo.png';
import { formatDate, formattedAddress } from 'apps/seller/utils/functions';
import { GET_BLOCKCHAIN_LOGS } from 'apps/seller/graphql/queries/order';

const NftCardPreview = (props: any) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const { order, onClose } = props;
  const router = useRouter();

  // The DSR QR is scan-only reference art: clicking it must not navigate or open
  // anything. Swallowing the event also keeps a tap on it from flipping the card,
  // which is how it behaved before the click action was removed.
  const stopQrClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // DSR QR deeplinks to the public blockchain explorer, so anyone holding the
  // QR (logged in or not) can verify the order on-chain.
  const { data: blockchainLogsData } = useQuery(GET_BLOCKCHAIN_LOGS, {
    variables: { orderId: order?.id },
    skip: !order?.id,
    fetchPolicy: 'cache-first',
  });

  const dsrExplorerUrl = getLatestBlockchainExplorerUrl(
    blockchainLogsData?.getBlockchainLogs?.success
      ? blockchainLogsData?.getBlockchainLogs?.data
      : null,
    order?.nftDetails?.nftHash
  );

  const isDisabled =
    order?.orderStatus === 'OPEN' ||
    order?.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
    order?.orderStatus === 'PAYMENT_INITIATED' ||
    order?.orderStatus === 'PAYMENT_FAILED' ||
    order?.orderStatus === 'ON_HOLD' ||
    order?.orderStatus === 'PROCESS';

  const paymentType = (() => {
    const method = order?.paymentMode || order?.paymentMethod;
    if (!method) return 'N/A';
    return method === 'Online' ? 'Credit/debit card' : method;
  })();

  // The seller fulfils this PO, so its registered contact details belong on the
  // card. The pickup address is the seller's own collection point and is only
  // printed when the order actually carries one.
  const sellerPickupAddress = (() => {
    const source = Array.isArray(order?.pickupAddress)
      ? order?.pickupAddress?.[0]
      : order?.pickupAddress;
    return source?.addressLine1 ? formattedAddress(source) : '';
  })();

  return (
    <div className="modal-wrapper">
      <div
        className="modal show d-block"
        style={{
          background: ' #00000080',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
        onClick={() => onClose()}
      >
        <div
          className="modal-dialog-centered modal-sm justify-content-center mt-6"
          role="document"
        >
          <ReactCardFlip
            isFlipped={isFlipped}
            flipDirection="horizontal"
            flipSpeedFrontToBack={3}
            flipSpeedBackToFront={3}
          >
            <div
              className="nft-card cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFlipped(!isFlipped);
              }}
            >
              <div className="inner-nft-card">
                <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                  <Image
                    src={Logo}
                    height={150}
                    width={150}
                    alt="logo"
                    style={{ background: '' }}
                  />
                  <p className="nft-title ">{order?.item?.name}</p>
                  <p className="nft-subtitle"> {order?.sellerPo?.poId}</p>
                  <div className="container mt-2">
                    <div className="row">
                      <div className="col-8">
                        <p className="nft-subtitle-1">
                          Quantity: {order?.item?.quantity} {formatUnit(order?.item?.unit)}
                        </p>
                        <p className="nft-subtitle">
                          Sold By: {order?.buyer?.fullName}
                        </p>
                      </div>
                      <div className="col-4">
                        {dsrExplorerUrl ? (
                          <div
                            onClick={stopQrClick}
                            title="Scan to view this order on the blockchain explorer"
                            aria-label="Scan to view this order on the blockchain explorer"
                            style={{
                              width: 58,
                              height: 58,
                              padding: 3,
                              borderRadius: 6,
                              background: '#ffffff',
                              boxSizing: 'border-box',
                            }}
                          >
                            <QRCode
                              value={dsrExplorerUrl}
                              level="L"
                              bgColor="#ffffff"
                              fgColor="#000000"
                              style={{
                                width: '100%',
                                height: '100%',
                                display: 'block',
                              }}
                            />
                          </div>
                        ) : (
                          <Image
                            src={QR}
                            height={58}
                            width={58}
                            alt="qr"
                            style={{ background: '' }}
                            onClick={stopQrClick}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="sub-inner-nft-card-2">
                  {/* product image */}
                  {order?.item?.image && (
                    <div className="nft-product-card">
                      <img
                        src={order?.item?.image}
                        alt="product-img"
                        className="nft-product-image"
                      />
                    </div>
                  )}
                  {/* other product images if any */}
                  {order?.item?.extraImage &&
                    order?.item?.extraImage
                      .slice(0, 2)
                      .map((i: any, index: number) => (
                        <div className="nft-product-card" key={index}>
                          <img
                            src={i?.url}
                            alt="product-img"
                            className="nft-product-image"
                          />
                        </div>
                      ))}
                </div>
              </div>
            </div>
            <div
              className="nft-card cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFlipped(!isFlipped);
              }}
            >
              <div className="inner-nft-card">
                <div
                  className="sub-inner-nft-card-1 nft-card-back-fit d-flex  flex-column p-4"
                  style={{ height: '100%' }}
                >
                  <div>
                    <div>PO ID:{order?.sellerPo?.poId} </div>
                    <div>Order Date: {formatDate(order?.createdAt)}</div>
                    <div>Pick Up Date: {formatDate(order?.pickupDate)} </div>
                  </div>
                  {order?.seller && (
                    <div className="mt-3">
                      <div className="nft-subtitle"> Seller Details</div>
                      <div>Name: {order?.seller?.businessName || '-'}</div>
                      <div>Email ID: {order?.seller?.email || '-'}</div>
                      <div>Phone Number: {order?.seller?.phone || '-'}</div>
                      {sellerPickupAddress && (
                        <div>Pickup Address: {sellerPickupAddress}</div>
                      )}
                    </div>
                  )}
                  <div className="mt-3">
                    <div className="nft-subtitle"> Delivery Address</div>
                    <div>{formattedAddress(order?.deliveryAddress?.[0])}</div>
                  </div>
                  <div className="mt-3">
                    <div className="nft-subtitle"> Order Details</div>
                    <div>Product Name: {order?.item?.name} </div>
                    <div className="nft-card-back-id">
                      Product Id: {order?.item?.id}{' '}
                    </div>
                  </div>
                  <div className="mt-3">
                    <div>Payment Type: {paymentType} </div>
                  </div>

                  <div className="mt-3">
                    <button
                      className={`animate-button ${
                        isDisabled ? 'disabled-style' : 'cursor-pointer'
                      }`}
                      disabled={isDisabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = `/app/active-order/track-order?id=${order?.id}`;
                      }}
                    >
                      View Live Location
                    </button>
                  </div>

                  {order?.integrityTracker && (
                    <div className="mt-3">
                      <button
                        className={`animate-button ${
                          isDisabled ? 'disabled-style' : 'cursor-pointer'
                        }`}
                        disabled={isDisabled}
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.href = `/app/active-order/track-order?id=${order?.id}`;
                        }}
                      >
                        View Integrity Tracker record
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {isDisabled && (
                <>
                  <span className="disabled-info-msg">
                    Live location
                    {order?.integrityTracker ? ' and tracker details' : ''} will
                    be available once the order status is updated to{' '}
                    <strong> In Transit</strong>.
                  </span>
                </>
              )}
            </div>
          </ReactCardFlip>
        </div>
      </div>
    </div>
  );
};

export default NftCardPreview;
