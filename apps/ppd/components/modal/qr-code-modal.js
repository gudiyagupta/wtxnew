import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';

import CloseIcon from '../../assets/Close.png';
import { VERIFY_QR_FOR_PPD } from '../../graphql/mutation/query/index';

const QRCodeModal = (props) => {
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);

  const { setshowNftReceivedCard, handleClick, setFlyDown, setFlyUp } = props;

  const [verifyQRPPD] = useMutation(VERIFY_QR_FOR_PPD);

  const callQuery = async (senderId, poId) => {
    const toastId = toast.loading('NFT is being transferred...');
    setLoading(true);
    try {
      const { data } = await verifyQRPPD({
        variables: {
          poId: poId,
          senderId: senderId,
        },
      });
      if (data?.verifyQRPPD?.success) {
        toast.dismiss(toastId);
        toast.success(data?.verifyQRPPD?.message);
        props.onClose();
        setshowNftReceivedCard(true);
        setFlyDown(true);
        setFlyUp(false);
        setTimeout(() => {
          setFlyDown(false);
          refetch();
        }, 500);

        setLoading(false);
      } else {
        toast.dismiss(toastId);
        toast.error(data?.verifyQRPPD?.message);
        setLoading(false);
      }
    } catch (err) {
      toast.dismiss(toastId);
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  const handleScan = (result) => {
    // Extract query parameters
    if (result && !scanned) {
      const urlObj = new URL(result?.text);
      setScanned(true);
      const params = new URLSearchParams(urlObj.search);
      const senderId = params.get('senderId');
      const poId = params.get('poId');
      callQuery(senderId, poId);
    }
  };

  const handleError = (err) => {
    console.error(err);
  };

  return (
    <>
      <Spinner show={loading}>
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
                  className="position-absolute cursor-pointer"
                  style={{ right: '10px', top: '10px', zIndex: 999 }}
                >
                  <img
                    src={CloseIcon.src}
                    alt="close"
                    className="cursor-pointer"
                    onClick={() => props.onClose()}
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
      </Spinner>
    </>
  );
};

export default QRCodeModal;
