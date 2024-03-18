import React from 'react';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';

const AssignDriver = (props: any) => {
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
                Drivers
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="col-lg-3 col-md-4 col-12 mb-2 mb-lg-0 w-100 mb-3">
                <form
                  className="d-flex"
                  role="search"
                  //   onSubmit={handleFormSubmit}
                >
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Search"
                    aria-label="Search"
                    // onChange={handleOnChange}
                  />
                </form>
              </div>
              <div className="pb-5">
                {[...new Array(5)]?.map((item) => (
                  <div
                    key={item}
                    className="mt-3 d-flex w-100"
                    style={{ justifyContent: 'space-between' }}
                  >
                    <div className="d-flex align-items-center">
                      <img
                        className="assign-image"
                        src="https://s3-alpha-sig.figma.com/img/d6a6/fffd/2100d987b5946aa1df33cf0f6c34a418?Expires=1711929600&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=RtyVOrrQC72kiTtvOwvYwNbN6MUAbclcOE0FQVNBcFd3LfuEq8LRvCZrCCja5bYGKD868JOySiZe6kPKttwGtMa9H-0TSrCN3quu8qkm--ccm92du6Uqwq-t3BeyIXG95fNDM6KR2Us0N0G7jvGr-IQcSJD0yXclJlJVF0N1VunUN7YV7-pig8HUFumKrxsvkBO0i0-Hb54Bgw0ZPFi9-rP10XIMvN3DxQAhWGioIFM3G5Mmkd7zDLPhXHtWFgDo~IbCWBFoXUak57iv2DZOfQsMOlCJtYDzqK3DLVPeHh7gRl3npMTEHJuFTbcjYKCLvvR9qUfaW--fW9uN~Mtk2w__"
                        alt="image"
                      />
                      <h2 className="assign-title">Driver Name</h2>
                    </div>
                    <div className="form-check freight-check d-flex align-items-center mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        // onChange={() =>
                        //   setFieldValue('truck_freight', !values.truck_freight)
                        // }
                        value=""
                        id="flexCheckChecked"
                        checked={true}
                      />
                    </div>
                  </div>
                ))}
                <div className="w-100">
                  <button
                    type="submit"
                    className="btn-custom mb-8 mt-6 w-100"
                    data-dismiss="modal"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignDriver;
