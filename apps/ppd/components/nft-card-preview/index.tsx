'use client';

import moment from 'moment';
import Image from 'next/image';
import { useState } from 'react';
import ReactCardFlip from 'react-card-flip';
import { useRouter } from 'next/navigation';
import Modal from 'react-bootstrap/Modal';
import QRCode from 'react-qr-code';
import { useQuery } from '@apollo/client';
import { getLatestBlockchainExplorerUrl } from '@wtx/shared/ui';
import Logo from '../../assets/wtx-logo.png';
import QR from '../../assets/qr.png';

import './style.css';
import { formatDate } from 'apps/ppd/utils';
import { GET_BLOCKCHAIN_LOGS } from 'apps/ppd/graphql/queries/new-rfq';

function NftCardPreview(props: any) {
  const router = useRouter();
  const [isFlipped, setIsFlipped] = useState(false);
  const { order, onClose, show } = props;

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
                  <p className="nft-title">{order?.item?.name}</p>
                  <p className="nft-subtitle"> {order?.id}</p>
                  <div className="container mt-2">
                    <div className="row">
                      <div className="col-8">
                        <p className="nft-subtitle-1">
                          Quantity: {order?.item?.quantity} {order?.item?.unit}
                        </p>
                        <p className="nft-subtitle">
                          Sold By:{order?.ppd?.businessName}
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
                  <div className="nft-product-card">
                    {order?.item?.image ? (
                      <img
                        src={order?.item?.image}
                        alt={`product-img-main`}
                        className="nft-product-image"
                      />
                    ) : (
                      <img
                        src={order?.ppd?.images?.[0]?.url}
                        alt={`product-img-main`}
                        className="nft-product-image"
                      />
                    )}
                  </div>
                  {order?.item?.extraImage?.map((item: any, index: number) => (
                    <div className="nft-product-card" key={index}>
                      <img
                        src={item?.url}
                        alt={`product-img-${index}`}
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
                    <div>PO ID:{order?.id} </div>
                    <div>
                      Order Date:{' '}
                      {moment(order?.createdAt)
                        .local()
                        .format('MM/DD/YYYY, HH:mm')
                        .toString()}
                    </div>
                    <div>
                      Pick Up Date:{' '}
                      {formatDate(order?.pickupDate, 'MM/DD/YYYY, HH:mm')}
                    </div>
                  </div>
                  {/* <div className="mt-3">
                    <div className="nft-subtitle"> Delivery Address</div>
                    <div>
                      {' '}
                      {order?.deliveryAddress?.[0]?.addressLine1},
                      {order?.deliveryAddress?.[0]?.addressLine2 || ''}
                      {order?.deliveryAddress?.[0]?.addressLine2 ? ",":''}
                      {order?.deliveryAddress?.[0]?.country},{' '}
                      {order?.deliveryAddress?.[0]?.state},
                      {order?.deliveryAddress?.[0]?.city},
                      {order?.deliveryAddress?.[0]?.pincode}
                    </div>
                  </div> */}
                  <div className="mt-3">
                    <div className="nft-subtitle"> Order Details</div>
                    <div>Product Name: {order?.item?.name} </div>
                    {/* <div>Product Id: {order?.item?.id} </div> */}
                  </div>
                  <div className="mt-3">
                    <div>Payment Type: {paymentType}</div>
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
                  <div className="mt-3">
                    {order?.integrityTracker ? (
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
                    ) : null}
                  </div>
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
}

export default NftCardPreview;
