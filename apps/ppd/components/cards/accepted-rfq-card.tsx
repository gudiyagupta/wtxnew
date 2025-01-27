import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';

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

  const router = useRouter();

  const handleNavMessage = (item: any) => {
    console.log('item', item);

    if (item?.buyerId) {
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          buyerId: item?.buyerId,
          name: item?.buyerName,
          image: item?.buyerImage || '',
        })
      );
      router.push('/app/message');
    } else {
      toast.error('No Buyer Exist!');
    }
  };

  return (
    <div
      className={`${
        selctedTabIndex === '0' ? 'row rfq-container pb-1' : 'row pb-3'
      }`}
    >
      {(options?.[0]?.status || selctedTabIndex === '0') && (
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
                    {data?.title_value ? `#${data?.title_value}` : 'N/A'}
                  </span>
                </p>

                {data?.isLoagistic === true ? (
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
                {(!data?.isLoagistic || data?.isLoagistic === null) &&
                  (data?.canApplyForLogistic ||
                    data?.canApplyForLogistic === null) && (
                    <button
                      className="btn-internal-1"
                      style={{ marginRight: '10px' }}
                      onClick={onViewRaiseRFQ}
                      // disabled={index == 2 ? true : false}
                    >
                      Apply for Logistics
                    </button>
                  )}
                <button
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                  onClick={() => handleNavMessage(data)}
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

      {(options?.[1]?.status || selctedTabIndex === '1') && <div></div>}
    </div>
  );
};

export default AcceptedRFQCard;
