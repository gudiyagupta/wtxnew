import React, { useState } from 'react';
import parse from 'html-react-parser';

// Static imports
import BackIcon from '../../assets/Chevron-left.png';

const ViewFullScreen = (props: any) => {
  const [content, _] = useState(props?.content);

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080', zIndex: 99999 }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-dialog-centered modal-fullscreen"
          role="document"
        >
          <div className="modal-content position-relative">
            <div
              className="position-absolute d-flex align-items-center cursor-pointer"
              style={{ left: '13px', top: '13px' }}
              onClick={props.onClose}
            >
              <img src={BackIcon?.src} alt="back" className="w-20 h-20" />
              <p className="text-dark mb-0">Go Back</p>
            </div>

            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle"></h5>
            </div>
            <div className="modal-body mt-0">
              <div className="">
                <div className="row">
                  <h4 className="text-center mb-5">
                    Packaging Requirements and additional notes
                  </h4>
                  <p>{props?.isParse ? parse(content) : content}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewFullScreen;
