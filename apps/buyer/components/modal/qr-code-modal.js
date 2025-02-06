import CloseIcon from '../../assets/Close.png';
import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { QR_SCAN_CONFIRM_DELIVERY } from '../../graphql/mutation/index';
import toast from 'react-hot-toast';
import { useLazyQuery } from '@apollo/client';

const QRCodeModal = (props) => {
  const [scanned, setScanned] = useState(false);
  const { setshowNftReceivedCard, handleClick, setFlyDown } = props;
  const [confirmDelivery] = useLazyQuery(QR_SCAN_CONFIRM_DELIVERY);
  const callQuery = async (senderId, poId) => {
    try {
      const { data } = await confirmDelivery({
        variables: {
          poId: poId,
          senderId: senderId,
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
    // Extract query parameters
    if (result && !scanned) {
      const urlObj = new URL(result?.text);
      setScanned(true);
      toastId = toast.loading('QR scanning..');
      const params = new URLSearchParams(urlObj.search);
      const senderId = params.get('senderId');
      const poId = params.get('poId');
      callQuery(senderId, poId);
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
            className="modal-dialog  modal-dialog-centered modal-sm justify-content-center"
            role="document"
          >
            <div
              className="modal-content position-relative"
              style={{ width: 300 }}
            >
              <div
                className="position-absolute"
                style={{ right: '10px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={props.onClose}
                />
              </div>

              <div className="modal-header">
                <h5 className="mt-4">Camera Open for QR Scan</h5>
              </div>
              <div
                className="modal-body px-3 py-1"
                style={{ marginTop: '-20px', background: '' }}
              >
                <QrScanner
                  delay={300}
                  onError={handleError}
                  onScan={handleScan}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QRCodeModal;
