import React from 'react';

// Static imports
import Mango from '../../assets/Mango.png';
import CloseIcon from '../../assets/Close.png';
import Image from 'next/image';
interface CancelProps {
  detail?: any;
  setOpen: any;
}

const DetailsModal: React.FC<CancelProps> = ({ detail, setOpen }) => {
  console.log('props', detail);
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
              className="position-absolute"
              style={{ right: '10px', top: '10px', zIndex: 200 }}
            >
              <Image
                src={CloseIcon}
                alt="close"
                className="cursor-pointer"
                onClick={() => setOpen(false)}
              />
            
            </div>
            <div
              className="modal-body col-12 col-md-12 col-xl-12 w-100"
              style={{ padding: '30px 0px' }}
            >
              <div
                className="row w-100 col-12 col-md-6 col-xl-4 z-index-100 d-flex align-items-center justify-content-center rounded"
                style={{
                  margin: 0,
                }}
              >
                <h2 className="header-main-2 text-center">View Details</h2>
                <div className="">
                  {/* <p className="font-size-14 color-black m-0 mt-2">
                    Cancelled/Rejected By: <b>Buyer</b>
                  </p> */}
                  <p className="font-size-14 color-black m-0">
                    Stage: <b>{detail?.[0]?.stage || 'N/A'}</b>
                  </p>
                  <p className="font-size-14 color-black fw-bold m-0 mt-5">
                    Reason to Cancel
                  </p>
                  <p className="font-size-12 color-black mt-1 text-justify">
                    {detail?.[0]?.reason || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsModal;
