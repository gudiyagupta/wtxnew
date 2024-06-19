import { useQuery } from '@apollo/client';
import CloseIcon from '../../assets/Close.png';
import React, { useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { QR_SCAN_CONFIRM_DELIVERY } from '../../graphql/mutation/index';
import toast from 'react-hot-toast';

const QRCodeModal = (props) => {
  const [scanned, setScanned] = useState(false);
  const [variables, setVariables] = useState({ poId: 1, senderId: 1 });

  const callQuery = () => {
    const { data, loading, error } = useQuery(QR_SCAN_CONFIRM_DELIVERY, {
      variables: variables,
    });
    if (loading) return 'Loading...';
    if (error) return `Error! ${error.message}`;
    toast.success('Delivery Confirmed Successfully');
    // Handle the data from the query
    return data;
  };

  const handleScan = (result) => {
    if (result && !scanned) {
      setScanned(true);
      // callQuery()
      console.log(result);
      setTimeout(() => {
        props.onClose();
      }, 1000);
    }
  };

  const handleError = (err) => {
    console.error(err);
  };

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
  );
};

export default QRCodeModal;
