import React from 'react';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';

const ViewCancelReason = (props: any) => {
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
              style={{ right: '20px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Cancellation Reason
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form
                  //   className="d-flex"
                  role="search"
                  //   onSubmit={handleFormSubmit}
                >
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Title</span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <p className="text-danger-modal">
                      Lorem Epsom dolor a met sit, contestable
                    </p>
                    {/* {errors.position && touched.position && errors.position && (
                      <p className="text-danger">{errors?.position}</p>
                    )} */}
                  </div>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Description</span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <p className='cancel-reason-desc'>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Elementum tortor, vitae tris Lorem ipsum dolor sit amet,
                      consectetur adipiscing elit. Elementum tortor, vitae tris
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                      Elementum tortor, vitae tris....Lorem ipsum dolor sit
                      amet, consectetur adipiscing elit. Elementum tortor, vitae
                      tris....Lorem ipsum dolor sit amet, consectetur adipiscing
                      elit. ipsum dolor sit amet, consectetur adipiscing elit.
                      Elementum tortor, vitae tris....Loreipsum dolor sit amet,
                      consectetur adipiscing elit. Elementum tortor, vitae
                      tris....Loreipsum dolor sit amet, consectetur adipiscing
                      elit. Elementum tortor, vitae tris....Lore Elementum
                      tortor, vitae tris............
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewCancelReason;
