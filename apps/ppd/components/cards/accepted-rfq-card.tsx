import React from 'react';

const AcceptedRFQCard = (props: any) => {
  const {
    onView,
    onReject,
    data,
    type,
    options,
    selctedTabIndex,
    index,
    onViewRaiseRFQ,
  } = props;

  return (
    <div
      className={`${
        index == 0
          ? 'row rfq-container pb-1 apply-rfq-no-border'
          : 'row rfq-container pb-1'
      }`}
    >
      {(options[0]?.status || selctedTabIndex === '0') && (
        <>
          <div
            className={`col-sm-12 col-md-12 ${
              type === 'cancel' ? 'col-lg-8' : 'col-lg-5'
            } right-grid1 d-flex`}
          >
            <div className="d-flex flex-column prod-detail position-relative h-100">
              <div className="d-flex">
                <p>
                  <span
                    className={`tit-1 ${
                      data?.title ? 'visible' : 'invisible'
                    } ${data.title === 'none' ? 'd-none' : ''}`}
                  >
                    {data?.title ? data?.title : 'RFQ ID: '}{' '}
                  </span>
                  <span
                    className={`tit-2 ${
                      data?.title_value ? 'visible' : 'invisible'
                    } ${data.title_value === 'none' ? 'd-none' : ''}`}
                  >
                    {' '}
                    {data?.title_value ? data?.title_value : '#xxxxxx'}
                  </span>
                </p>

                {index == 2 ? (
                  <div className="ms-3">
                    <button className="bg-white order-history-link">
                      Logistics RFQ Raised
                    </button>
                  </div>
                ) : (
                  ''
                )}
              </div>

              <p className="tit-3">
                {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
              </p>

              <div className="container">
                <div className="row">
                  <div className="col-12">
                    <div className="row">
                      <div className="col-6 p-0">
                        <p className="tit-4">
                          {data?.subtitle2 ? data?.subtitle2 : ''}{' '}
                          {data?.subtitle2_value ? data?.subtitle2_value : ''}
                        </p>
                        <p className="tit-4">
                          {data?.subtitle3 ? data?.subtitle3 : ''}{' '}
                          {data?.subtitle3_value ? data?.subtitle3_value : ''}
                        </p>
                      </div>
                      <div className="col-6 p-0">
                        <p className="tit-4">
                          {data?.subtitle4 ? data?.subtitle4 : ''}{' '}
                          {data?.subtitle4_value ? data?.subtitle4_value : ''}
                        </p>
                        <p className="tit-4">
                          {data?.subtitle5 ? data?.subtitle5 : ''}{' '}
                          {data?.subtitle5_value ? data?.subtitle5_value : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            className={` d-lg-block col-md-12 ${
              type === 'cancel' ? 'col-lg-4' : 'col-lg-7'
            } d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
          >
            {type === 'applied' && (
              <div className="d-flex justify-content-end mt-sm-4">
                <button
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                  onClick={onViewRaiseRFQ}
                  disabled={index == 2 ? true : false}
                >
                  Raise RFQ
                </button>
                <button
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                >
                  Message
                </button>
                <button
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                  onClick={onView}
                >
                  View Details
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {(options[1]?.status || selctedTabIndex === '1') && (
        <div
          className={`col-sm-12 col-md-12 ${
            type === 'cancel' ? 'col-lg-8' : 'col-lg-5'
          } right-grid1 d-flex`}
        >
          <div className="h-100 p-0">
            <img
              className="p-image"
              src={
                data?.image
                  ? data?.image
                  : 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png'
              }
              alt="product"
            />
          </div>
          <div className="d-flex flex-column prod-detail position-relative h-100">
            <p>
              <span
                className={`tit-1 ${data?.title ? 'visible' : 'invisible'} ${
                  data.title === 'none' ? 'd-none' : ''
                }`}
              >
                {data?.title ? data?.title : 'RFQ ID: '}{' '}
              </span>
              <span
                className={`tit-2 ${
                  data?.title_value ? 'visible' : 'invisible'
                } ${data.title_value === 'none' ? 'd-none' : ''}`}
              >
                {' '}
                {data?.title_value ? data?.title_value : '#xxxxxx'}
              </span>
            </p>

            <p className="tit-3">
              {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
            </p>
            <p className="tit-4">
              {data?.subtitle2 ? data?.subtitle2 : ''}
              {data?.subtitle2_value ? data?.subtitle2_value : ''}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AcceptedRFQCard;
