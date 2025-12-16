'use client';
import CloseIcon from '../../assets/Close.png';
import React, { useMemo, useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { CONFIRM_DELIVERY } from '../../graphql/queries/new-rfq/new-rfq';
import toast from 'react-hot-toast';
import { useLazyQuery } from '@apollo/client';

const QRCodeModal = (props) => {
  const [scanned, setScanned] = useState(false);
  const { setshowNftReceivedCard, setFlyDown, type } = props;
  const [confirmDelivery] = useLazyQuery(CONFIRM_DELIVERY);
  const infoRows = useMemo(
    () => [
      { label: 'Assigned Driver', value: 'N/A' },
      { label: 'Connect Number', value: 'N/A' },
      { label: 'Vehicle', value: 'N/A' },
      { label: 'PO ID', value: 'N/A' },
      { label: 'Pickup Date', value: 'N/A' },
      { label: 'Delivery Date', value: 'N/A' },
    ],
    []
  );
  const callQuery = async (senderId, poId, mainOrderId) => {
    try {
      const { data } = await confirmDelivery({
        variables:
          type === 'b2b'
            ? {
                transxOrderId: poId,
                senderId: senderId,
              }
            : {
                poId: mainOrderId,
                senderId: senderId,
                transxOrderId: poId,
              },
      });
      if (data?.confirmDelivery?.success) {
        toast.dismiss(toastId);
        SuccessId = toast.loading('NFT is being transferred...');
        props.onClose();
        setshowNftReceivedCard(true);
        setTimeout(() => {
          toast.dismiss(SuccessId);
        }, 1000);
        setFlyDown(true);
        setTimeout(() => {
          setFlyDown(false);
        }, 500);
        setTimeout(() => {
          window.location.reload();
        }, 5000);
      } else {
        toast.error(data?.confirmDelivery?.message);
        props.onClose();
        toast.dismiss(toastId);
        setshowNftReceivedCard(false);
      }
    } catch (err) {
      console.log(err);
      toast.error(err.message);
      // setloading(false);
    }
  };
  let toastId;
  let SuccessId;

  const handleScan = (result) => {
    if (!result || scanned) return;

    // react-qr-scanner returns the decoded string, not an object.
    const qrText =
      typeof result === 'string' ? result : result?.text || result?.data || '';

    if (!qrText) {
      toast.error('Invalid QR code');
      return;
    }

    try {
      const urlObj = new URL(qrText);
      console.log('qrText', qrText);
      console.log('urlObj', urlObj);
      setScanned(true);
      toastId = toast.loading('QR scanning..');
      const params = new URLSearchParams(urlObj.search);
      console.log('params', params);
      const senderId = params.get('senderId');
      const poId = params.get('poId');
      const mainOrderId = params.get('mainOrderId');
      callQuery(senderId, poId, mainOrderId);
    } catch (error) {
      console.log('QR parse error', error);
      toast.error('Could not read QR code');
    }
  };

  const handleError = (err) => {
    console.log('error', err);
    toast.error(err);
    toast.dismiss(toastId);
  };

  return (
    <>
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
        >
          <div
            className="modal-dialog modal-dialog-centered justify-content-center"
            role="document"
          >
            <div
              className="modal-content position-relative"
              style={{
                width: 380,
                borderRadius: 14,
                overflow: 'hidden',
                padding: '14px',
              }}
            >
              <div
                className="position-absolute"
                style={{ right: 12, top: 6, zIndex: 2 }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={props.onClose}
                  style={{ width: 16, height: 16 }}
                />
              </div>

              <div
                className="d-flex flex-column align-items-center"
                style={{ marginTop: 32, padding: '0 8px' }}
              >
                <div
                  style={{
                    width: '100%',
                    borderRadius: 10,
                    overflow: 'hidden',
                    background: '#f5f6f8',
                    border: '1px solid #eceff3',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '4 / 3',
                      position: 'relative',
                    }}
                  >
                    <QrScanner
                      delay={300}
                      constraints={{ video: { facingMode: 'environment' } }}
                      onError={handleError}
                      onScan={handleScan}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                        border: '2px solid rgba(255,255,255,0.7)',
                        borderRadius: 12,
                      }}
                    />
                  </div>
                </div>
                <p
                  className="text-center mb-2 mt-2"
                  style={{ fontSize: 13, color: '#555' }}
                >
                  Scan QR from Driver App
                </p>
              </div>

              <div
                className="pt-2 pb-1"
                style={{ fontFamily: 'DM Sans, sans-serif' }}
              >
                {infoRows.map((row) => (
                  <div
                    key={row.label}
                    className="d-flex justify-content-between align-items-center py-2"
                    style={{
                      fontSize: 14,
                      paddingInline: 4,
                      color: '#393939',
                      lineHeight: '160%',
                      letterSpacing: '0',
                    }}
                  >
                    <span style={{ fontWeight: 400 }}>{row.label}</span>
                    <span
                      style={{
                        fontWeight: 600,
                        textAlign: 'right',
                        color: '#393939',
                      }}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QRCodeModal;
