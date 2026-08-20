'use client';
import { useState } from 'react';
import moment from 'moment';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import ReactCardFlip from 'react-card-flip';
import QRCode from 'react-qr-code';
import { useQuery } from '@apollo/client';
import { getLatestBlockchainExplorerUrl } from '@wtx/shared/ui';

import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';
import { formattedAddress } from 'apps/buyer/utils/functions';
import { GET_BLOCKCHAIN_LOGS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';

const NftCardPreview = (props: any) => {
  const router = useRouter();
  const [isFlipped, setIsFlipped] = useState(false);
  const { order, onClose, PoType, connectedOrdersData } = props;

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

  // Payment type from the order response (getOrder returns it in a few shapes)
  const paymentType = (() => {
    const method = order?.paymentMode;
    if (!method) return 'N/A';
    return method === 'Online' ? 'Credit/debit card' : method;
  })();

  // A PPD purchase order is a service, not a stocked product: the image the
  // buyer picked lives on the accepted quote (ppdImage), while product orders
  // keep theirs on the item. Fall back to the item image so neither flow loses
  // the tile it renders today.
  const cardImage =
    (PoType === 'Ppd' && order?.ppdImage) || order?.item?.image || '';

  const isPpdPo = PoType === 'Ppd';
  const isSellerPo = PoType === 'Seller';

  // pickupDate is only stamped once the order is actually picked up, so an empty
  // value used to render moment's "Invalid date". Stay null until the API sends
  // a real timestamp — the row itself is left out for as long as that is the case.
  const pickupDateLabel = (() => {
    const pickedUpAt = moment(order?.pickupDate);
    return order?.pickupDate && pickedUpAt.isValid()
      ? pickedUpAt.local().format('MM/DD/YYYY HH:mm').toString()
      : null;
  })();

  const firstOf = (value: any) => (Array.isArray(value) ? value?.[0] : value);

  // The PPD is the party fulfilling a PPD purchase order, so its registered
  // details belong on that card. `pickupAddress` is the same "Material Delivery
  // & Pickup Address" the order detail page already labels as the PPD's, so it
  // stands in when the PPD profile has no address of its own.
  const ppdAddress = (() => {
    const source =
      (order?.ppd?.address?.addressLine1 && order?.ppd?.address) ||
      firstOf(order?.pickupAddress);
    return source?.addressLine1 ? formattedAddress(source) : '-';
  })();

  // The seller fulfils a seller PO, so its registered contact details belong on
  // that card. The pickup address is the seller's own collection point and is
  // only printed when the order actually carries one.
  const sellerPickupAddress = (() => {
    const source = firstOf(order?.pickupAddress);
    return source?.addressLine1 ? formattedAddress(source) : '';
  })();

  // A PPD order has no delivery leg of its own: the buyer's destination only
  // exists once a GoX order is attached to it, so the label stays hidden until
  // then and reads the address off that GoX shipment.
  const goxOrders = [
    ...(Array.isArray(order?.transxOrderDetails)
      ? order.transxOrderDetails
      : []),
    ...(Array.isArray(order?.transxOrders) ? order.transxOrders : []),
    // The order payload can lag behind the connect action, so the connected
    // orders response is read as well — the same fallback the PPD status
    // tracker uses to spot an attached GoX order.
    ...(Array.isArray(connectedOrdersData?.transxOrders)
      ? connectedOrdersData.transxOrders
      : []),
  ].filter(Boolean);

  const goxDeliveryAddress = goxOrders
    .map((goxOrder: any) => firstOf(goxOrder?.deliveryAddress))
    .find((address: any) => address?.addressLine1);

  const deliveryAddress = (() => {
    if (!isPpdPo) {
      return order?.deliveryAddress?.[0]?.addressLine1
        ? order?.deliveryAddress?.[0]
        : null;
    }

    if (goxOrders.length === 0) return null;

    if (goxDeliveryAddress) return goxDeliveryAddress;

    return order?.buyer?.address?.addressLine1 ? order?.buyer?.address : null;
  })();

  const isDisabled =
    order?.orderStatus === 'OPEN' ||
    order?.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
    order?.orderStatus === 'PAYMENT_INITIATED' ||
    order?.orderStatus === 'PAYMENT_FAILED' ||
    order?.orderStatus === 'ON_HOLD' ||
    order?.orderStatus === 'PROCESS';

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
              className="nft-card cursor-pointer nft-card-order"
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
                  <p
                    className="nft-title nft-title-truncate"
                    title={order?.item?.name || ''}
                  >
                    {order?.item?.name}
                  </p>
                  <p className="nft-subtitle">PO ID: {order?.id}</p>
                  <div className="container mt-2">
                    <div className="row">
                      <div className="col-8">
                        <p className="nft-subtitle-1">
                          Quantity: {order?.item?.quantity} {order?.item?.unit}
                        </p>
                        <p className="nft-subtitle">
                          Sold By:{' '}
                          {PoType === 'Seller'
                            ? order?.seller?.businessName || 'N/A'
                            : PoType === 'Ppd'
                            ? order?.ppd?.businessName || 'N/A'
                            : PoType === 'Transx'
                            ? order?.transx?.businessName
                            : 'Buyer'}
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
                  {cardImage && (
                    <div className="nft-product-card">
                      <img
                        src={cardImage}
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
              className="nft-card cursor-pointer nft-card-order"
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
                        .format('MM/DD/YYYY HH:mm')
                        .toString()}
                    </div>
                    {pickupDateLabel && (
                      <div>Pick Up Date: {pickupDateLabel} </div>
                    )}
                  </div>
                  {isSellerPo && (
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
                  {deliveryAddress && (
                    <div className="mt-3">
                      <div className="nft-subtitle"> Delivery Address</div>
                      <div>{formattedAddress(deliveryAddress)}</div>
                    </div>
                  )}
                  <div className="mt-3">
                    <div className="nft-subtitle"> Order Details</div>
                    <div>Product Name: {order?.item?.name} </div>
                    {order?.item?.id && (
                      <div className="nft-card-back-id">
                        Product Id: {order?.item?.id}{' '}
                      </div>
                    )}
                  </div>
                  {isPpdPo && (
                    <div className="mt-3">
                      <div className="nft-subtitle"> PPD Details</div>
                      <div>PPD Company: {order?.ppd?.businessName || '-'}</div>
                      <div>
                        Email:{' '}
                        {order?.ppd?.email || order?.ppd?.address?.email || '-'}
                      </div>
                      <div>
                        Phone:{' '}
                        {order?.ppd?.phone || order?.ppd?.address?.phone || '-'}
                      </div>
                      <div>Address: {ppdAddress}</div>
                    </div>
                  )}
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
