'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Accordion from 'react-bootstrap/Accordion';
import { Spinner } from '@wtx/shared/ui';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { SET_CARRIER_DATA } from 'apps/buyer/app/(store)/constant';

const Carrier = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [carrierList, setCarrierList] = useState<any>([]);
  const [ShipmentDetailData, setShipmentDetailData] = useState<any>([]);
  const { id } = useParams();
  const BuyerShipentData = useSelector(
    (state: any) => state?.BuyerShipmentData
  );
  useEffect(() => {
    setShipmentDetailData(BuyerShipentData);
  }, []);

  const handleNavigate = (selectedCarrier: any) => {
    // CreateShipment(ShipmentDetailData, selectedCarrier);
  };
  return (
    <Spinner show={isLoading}>
      <div className="container">
        <div className="table-tabs rounded rf-det-container">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
              onClick={() => router.push(`/app/rfq/raise-rfq-shipment/${id}`)}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginRight: '10px',
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Go Back</h5>
            </div>
            <h5 className="text-center flex-grow-1 mb-0">Select Carrier</h5>
          </div>
          {carrierList?.map((item: any, index: any) => {
            const hasRates = item.every((Citem: any) => Citem.rates > 0);
            return (
              hasRates &&
              item?.length > 0 && (
                <Accordion defaultActiveKey="0" key={index} className="mt-2">
                  <Accordion.Item eventKey={`${index}`}>
                    <Accordion.Header>
                      {item?.[0]?.carrier_name}
                    </Accordion.Header>
                    <Accordion.Body>
                      <div
                        className={
                          item?.length > 6 ? 'row accordian-scroll' : 'row'
                        }
                      >
                        {item?.map((Citem: any, i: any) => (
                          <div
                            key={i}
                            className="col-4 mt-3 cursor-pointer"
                            onClick={() => handleNavigate(Citem)}
                          >
                            <div className="carrier-card p-4">
                              <div>
                                <div className="d-flex gap-3">
                                  <div className="fw-bold">Service Type</div>
                                  <div>{Citem?.service_type}</div>
                                </div>
                                {Citem?.package_type && (
                                  <div className="d-flex gap-3">
                                    <div className="fw-bold">Package Type</div>
                                    <div>{Citem?.package_type}</div>
                                  </div>
                                )}
                                <div className="d-flex gap-3">
                                  <div className="fw-bold">Est. Price</div>
                                  <div>{Citem?.rates}</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Accordion.Body>
                  </Accordion.Item>
                </Accordion>
              )
            );
          })}
        </div>
      </div>
    </Spinner>
  );
};

export default Carrier;
