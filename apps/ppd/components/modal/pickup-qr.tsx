import React, { useEffect } from 'react';

// Static imports
import CloseIcon from '../../assets/Close.png';
import QRCode from 'react-qr-code';
import { CHECK_OEDER_STATUS } from 'apps/ppd/graphql/queries';
import { useQuery } from '@apollo/client';

const PickupQr = (props: any) => {
  const { generateData } = props;
  const baseURL = 'https://www.npmjs.com/package/chart.js?activeTab=readme';
  const qrCodeURL = `${baseURL}&senderId=${generateData?.senderId}&poId=${generateData?.id}`;

  const { data } = useQuery(CHECK_OEDER_STATUS, {
    pollInterval: 5000,
    variables: {
      orderId: props.id,
      orderStatus: 'READY_FOR_PICKUP_PPD',
    },
    fetchPolicy: 'network-only',
    skip: !props?.id,
  });

  useEffect(() => {
    if (
      data?.orderStatusCheck?.data &&
      (data?.orderStatusCheck?.data?.orderStatus === 'IN_TRANSIT_PPD' ||
        data?.orderStatusCheck?.data?.orderStatus === 'IN_TRANSIT')
    ) {
      props?.setFlyDown(false);
      props?.onClose();
      props.setshowNftReceivedCard(true);
      props?.setFlyUp(true);
      setTimeout(() => {
        props?.setFlyUp(false);
        props.setshowNftReceivedCard(false);
        props?.refetch();
      }, 500);
    }
  }, [data?.orderStatusCheck?.data]);

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute close_icon cursor-pointer"
              onClick={props.onClose}
              style={{ zIndex: 999 }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-body mt-5">
              <div className="col-lg-3 col-md-4 col-12 mb-lg-0 w-100">
                <div className="container" style={{ height: 500 }}>
                  <div className="row h-100">
                    <div className="d-flex justify-content-center align-items-center">
                      <QRCode value={qrCodeURL} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PickupQr;
