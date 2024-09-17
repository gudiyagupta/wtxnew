'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';

// Static imports
import { GET_RAISED_RFQ_DETAIL } from '../../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';

const RaiseRFQ = (props: any) => {
  const router = useRouter();
  const [productData, setProductData] = useState<any>({});

  // Get raised rfq api call
  const { loading: detailsLoader, data } = useQuery(GET_RAISED_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: productData?.id ,
        rfqType: !productData?.openRFQ ? 'Invited' : 'Open',
      },
    },
    skip: !productData?.id,
  });

  const raisedDetails = data?.getRFQDetails?.data;

  useEffect(() => {
    const details = JSON.parse(
      window.localStorage.getItem('raise-rfq-details') || ''
    );
    setProductData(details);
  }, []);
  console.log('productData', productData);
  return (
    <Spinner show={detailsLoader}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Raise Request for Quotation</h5>
          </div>
        </div>
        <div className="mt-5 ms-2">
          <label htmlFor="textarea-input" className="form-big-label mb-3">
            Product Details
          </label>
          <div className="container max-width-none">
            <div className="row">
              <div className="col-lg-6">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">PO ID: </p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {productData?.sellerPoId || productData?.id || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Product: </p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {productData?.productName || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Seller Name: </p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {raisedDetails?.sellerName || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Overall Estimated Amount: </p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          ${raisedDetails?.quote?.overallPrice || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <label htmlFor="textarea-input" className="form-big-label mb-3 mt-5">
            Who do you want to raise the RFQ for?
          </label>
          <div className="d-flex justify-content-center mt-5">
            <div
              className="raise-container me-2 me-sm-9 cursor-pointer"
              onClick={() => {
                window.location.href='/app/rfq/raise-rfq-ppd'
                // GTI
                // routerr.push('/app/rfq/raise-rfq-ppd')
              }
               }
            >
              <p className="font-size-16 color-black text-center fw-bold">
                Packers, Processors & Distributors
              </p>
            </div>
            <div
              className="raise-container cursor-pointer"
              onClick={() =>
                window.location.href=  `/app/rfq/raise-rfq-shipment/${productData?.sellerPoId}`
                // GTI
                // routerr.push(
                //   `/app/rfq/raise-rfq-shipment/${productData?.sellerPoId}`
                // )
              }
            >
              <p className="font-size-16 color-black text-center fw-bold">
                Logistics
              </p>
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
};

export default RaiseRFQ;
