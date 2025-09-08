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
  const dispatch=useDispatch();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [carrierList, setCarrierList] = useState<any>([]);
  const [ShipmentDetailData, setShipmentDetailData] = useState<any>([]);
  const { id } = useParams();
  const BuyerShipentData = useSelector((state: any) => state?.BuyerShipmentData);
  useEffect(() => {
    setShipmentDetailData(BuyerShipentData);
    // carrierData(BuyerShipentData);
  }, []);

  // Getting Carrier List Name
  // const carrierData = async (orderData: any) => {
  //   setLoading(true);

  //   const data = {
  //     pickupAddress: orderData?.pickupAddress,
  //     deliveryAddress: orderData?.deliveryAddress,
  //     dimensions: orderData?.dimensions,
  //   };

  //   try {
  //     const response = await fetch(
  //       `${process?.env?.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/carriers?order_id=${id}`,
  //       {
  //         method: 'POST',
  //         headers: {
  //           'Content-Type': 'application/json',
  //         },
  //         body: JSON.stringify(data),
  //       }
  //     );

  //     const result = await response.json();
  //     if (result) {
  //       setLoading(false);
  //       setCarrierList(result);
  //     }
  //   } catch (error) {
  //     console.error('Error:', error);
  //   }
  // };
  // const CreateShipment = async (orderData: any, carrierData: any) => {
  //   console.log('carrierData', carrierData);
  //   setLoading;
  //   const data = {
  //     pickupAddress: orderData?.pickupAddress,
  //     deliveryAddress: orderData?.deliveryAddress,
  //     dimensions: orderData?.dimensions,
  //   };
  //   const requestOptions: any = {
  //     method: 'POST',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify(data),
  //   };
  //   try {
  //     const response = await fetch(
  //       `${process.env.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/shipment/${carrierData?.id}/${carrierData?.serviceCode}/${id}`,
  //       requestOptions
  //     );
  //     const result = await response.json();
  //     if (result) {
  //       console.log('result', result?.rates?.[0]);

  //       if (
  //         result?.rates?.length === 0 ||
  //         result?.rates?.[0]?.rate_id === null
  //       ) {
  //         return toast.error('Rate is not available for this carrier');
  //       }
  //       const FInalResult = [
  //         result,
  //         { order_id: id, DeliveryDate: carrierData?.estimated_delivery_date },
  //       ];
  //       setLoading(false);
  //       dispatch({ type:SET_CARRIER_DATA, payload: FInalResult });
  //       toast.success('Shipment Created Successfully!');
  //       window.location.href=`/app/verify-details/${id}`
  //       // GTI
  //       // routerr.push(`/app/verify-details/${id}`);
  //     }
  //   } catch (error) {
  //     console.log('error', error);
  //   }
  // };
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
              onClick={() => 
             
                router.push(`/app/rfq/raise-rfq-shipment/${id}`)}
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

          {/* {carrierList?.map((item: any, index: any) => {
            return (
              item?.length > 0 && (
                <>
                  <Accordion defaultActiveKey="0">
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
                          {item?.map((Citem: any, i: any) => {
                            return (
                              Citem?.rates > 0 && (
                                <>
                                  <div
                                    key={i}
                                    className="col-4 mt-3 cursor-pointer"
                                    onClick={() => handleNavigate(Citem)}
                                  >
                                    <div className="carrier-card  p-4 ">
                                      <div>
                                        <div className="d-flex gap-3">
                                          <div className="fw-bold">
                                            Service Type
                                          </div>
                                          <div>{Citem?.service_type}</div>
                                        </div>
                                        {Citem?.package_type && (
                                          <div className="d-flex gap-3">
                                            <div className="fw-bold">
                                              Package Type
                                            </div>
                                            <div>{Citem?.package_type}</div>
                                          </div>
                                        )}

                                        <div className="d-flex gap-3">
                                          <div className="fw-bold">
                                            Est. Price
                                          </div>
                                          <div>{Citem?.rates}</div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </>
                              )
                            );
                          })}
                        </div>
                      </Accordion.Body>
                    </Accordion.Item>
                  </Accordion>
                </>
              )
            );
          })} */}
        </div>
      </div>
    </Spinner>
  );
};

export default Carrier;
