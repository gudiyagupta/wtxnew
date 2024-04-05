import React from 'react';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';

const AcceptPoRequest = (props: any) => {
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
                Accept PO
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
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">
                        Request Approval Note
                      </span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <input
                      type="text"
                      id="company_description"
                      className="form-control custom-input modal-description"
                      name="company_description"
                      //   onChange={handleChange}
                      //   value={values.company_description}
                    />
                    {/* {errors.company_description &&
                      touched.company_description &&
                      errors.company_description && (
                        <p className="text-danger">
                          {errors?.company_description}
                        </p>
                      )} */}
                  </div>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="name">
                      <span className="form-label-custom">Signature</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="d-flex gap-2 cursor-pointer flex-wrap">
                      <input
                        id={'idxd_vat'}
                        type="file"
                        //   disabled={isLoading}
                        style={{ display: 'none' }}
                        accept="application/pdf,application/vnd.ms-excel"
                        //   onChange={(e) => handleUploadVatDocx(e)}
                      />
                      <label
                        htmlFor={'idxd_vat'}
                        style={{
                          height: 60,
                          width: 60,
                          borderRadius: '50%',
                          boxShadow: '0px 4px 4px 0px #00000012',
                          border: '1px solid #00000012',
                          cursor: 'pointer',
                        }}
                        className="bg-white d-flex justify-content-center align-items-center"
                      >
                        <strong>
                          <i className="fs-5 pe-1 bi bi-upload" />{' '}
                        </strong>
                      </label>
                      <label
                        htmlFor={'idxd_vat'}
                        style={{ cursor: 'pointer' }}
                        className="bg-white d-block w-100"
                      >
                        <p className="upload-text">Upload</p>
                      </label>
                      {/* {values?.gst_certificate?.map((media: any, i: any) => (
              <div key={i} className="mb-6">
                {media?.type === 'image' ? (
                  <div className="position-relative ">
                    <a href={media?.url} target="_blank">
                      <img
                        alt="docx"
                        src={media?.url}
                        height={100}
                        width={100}
                        style={{
                          cursor: 'pointer',
                          objectFit: 'cover',
                          borderRadius: 7,
                        }}
                      />
                    </a>
                    <i
                      className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                      onClick={() => {
                        const updatedMedias = values?.gst_certificate?.filter(
                          (item: any, ind: any) => ind !== i
                        );
                        setFieldValue('gst_certificate', updatedMedias);
                      }}
                    ></i>
                  </div>
                ) : (
                  <div className="position-relative ">
                    <a href={media?.url} target="_blank">
                      <img
                        alt="docx"
                        src={
                          'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                        }
                        height={100}
                        width={100}
                        style={{
                          cursor: 'pointer',
                          objectFit: 'contain',
                          borderRadius: 7,
                        }}
                      />
                    </a>
                    <i
                      className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                      onClick={() => {
                        const updatedMedias = values?.gst_certificate?.filter(
                          (item: any, ind: any) => ind !== i
                        );
                        setFieldValue('gst_certificate', updatedMedias);
                      }}
                    ></i>
                  </div>
                )}
              </div>
            ))} */}
                    </div>
                    <div className="w-100">
                      <button
                        type="submit"
                        className="btn-custom mb-8 mt-6 w-100"
                        data-dismiss="modal"
                      >
                        Update
                      </button>
                    </div>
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

export default AcceptPoRequest;
