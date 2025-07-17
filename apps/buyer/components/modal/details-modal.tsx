import React from 'react';

// Static imports
import Mango from '../../assets/Mango.png';
import CloseIcon from '../../assets/Close.png';
import Image from 'next/image';

const DetailsModal = (props: any) => {
  const { data } = props;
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
                onClick={props.onClose}
              />
            </div>
            <div
              className="modal-body col-12 col-md-12 col-xl-12 w-100"
              style={{ marginTop: '-20px', padding: '30px 0px' }}
            >
              <div
                className="row w-100 col-12 col-md-6 col-xl-4 z-index-100 d-flex align-items-center justify-content-center rounded"
                style={{
                  margin: 0,
                }}
              >
                <h2 className="header-main-2 mt-5 text-center">{data.title}</h2>
                <div className="d-flex">
                  <div className="container">
                    <div className="row">
                      <div className="col-4 col-lg-4 order-row">
                        <Image
                          src={Mango}
                          alt="order_image"
                          className="order-image"
                        />
                      </div>
                      <div className="col-8 d-flex flex-column col-lg-8">
                        <h2 className="header-main-3">{data?.top_title}</h2>
                        {data?.top_keys.map((item: any, i: any) => (
                          <h2
                            className={`header-main-1 ${i !== 0 && 'mt-2'}`}
                            key={i}
                          >
                            {item.key}: <b>{item.value}</b>
                          </h2>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {data?.items.map((item: any, i: any) => (
                  <div className="d-flex mt-2" key={i}>
                    <div className="container">
                      <div className="row">
                        <div className="col-4 col-lg-4 order-row">
                          <h2 className="header-main-1">
                            <b>{item.name} :</b>
                          </h2>
                        </div>
                        <div className="col-8 d-flex flex-column col-lg-8">
                          {item?.data.map((itemx: any, ind: any) => (
                            <h2
                              className={`header-main-1 ${
                                ind !== 0 && 'mt-2'
                              } ${item.type === 'status' && 'color-grey'}`}
                              key={i}
                            >
                              {itemx}
                            </h2>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsModal;
