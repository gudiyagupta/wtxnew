'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Accordion from 'react-bootstrap/Accordion';
import { Spinner } from '@wtx/shared/ui';

const Carrier = () => {
  const router = useRouter();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [carrierList, setCarrierList] = useState<any>([]);
  const [ShipmentDetailData, setShipmentDetailData] = useState<any>([]);
  const { id } = useParams();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const shipmentDetails = window?.localStorage?.getItem(
        'BuyerShipmentDetails'
      );
      const extractedShipmentData = shipmentDetails
        ? JSON.parse(shipmentDetails)
        : null;
      setShipmentDetailData(extractedShipmentData);
      carrierData(extractedShipmentData);
    }
  }, []);
  // Getting Carrier List Name
  const carrierData = async (orderData: any) => {
    setLoading(true);

    const data = {
      pickupAddress: {
        addressLine1: orderData?.addressLine1,
        addressLine2: orderData?.addressLine2,
        city: orderData?.city,
        country: orderData?.country,
        countryCode: 'US',
        latitude: '',
        longitude: '',
        phone: '',
        zipCode: orderData?.zipCode,
        state: orderData?.state,
        pickupDate: orderData?.pickupDate,
      },
      dimensions: [
        {
          unit: orderData?.unit,
          length: orderData?.length,
          width: orderData?.width,
          height: orderData?.height,
          boxCount: orderData?.boxCount,
          weight: orderData?.weight,
          measurementUnit: orderData?.measurementUnit,
        },
      ],
    };

    try {
      const response = await fetch(
        // `${process?.env?.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/carriers?order_id=30`,
        `${process?.env?.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/carriers?order_id=${id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();
      if (result) {
        setLoading(false);
        setCarrierList(result);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };
  const CreateShipment = async (orderData: any, carrierData: any) => {
    console.log('carrierData', carrierData);
    setLoading;
    const data = {
      // pickupAddress: {
      //   addressLine1: '123 Main Street',
      //   addressLine2: 'Apt 4B',
      //   city: 'Bethel',
      //   state: 'Connecticut',
      //   zipCode: '06801',
      //   country: 'United States',
      //   countryCode: 'US',
      //   latitude: '41.3504',
      //   longitude: '-73.4162',
      //   phone: '14844578246',
      // },
      // dimensions: [
      //   {
      //     unit: 'ounce',
      //     length: '1',
      //     width: '2',
      //     height: '3',
      //     boxCount: '5',
      //     weight: '4',
      //     measurementUnit: 'centimeter',
      //   },
      // ],

      pickupAddress: {
        addressLine1: orderData?.addressLine1,
        addressLine2: orderData?.addressLine2,
        city: orderData?.city,
        country: orderData?.country,
        countryCode: 'US',
        latitude: orderData?.latitude,
        longitude: orderData?.longitude,
        phone: orderData?.phone,
        zipCode: orderData?.zipCode,
        state: orderData?.state,
        pickupDate: orderData?.pickupDate,
      },
      dimensions: [
        {
          unit: orderData?.unit,
          length: orderData?.length,
          width: orderData?.width,
          height: orderData?.height,
          boxCount: orderData?.boxCount,
          weight: orderData?.weight,
          measurementUnit: orderData?.measurementUnit,
        },
      ],
    };
    const requestOptions: any = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    };
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/shipment/${carrierData?.id}/${carrierData?.serviceCode}/${id}`,
        // `${process.env.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/shipment/se-4935727/fedex_express_saver/12345`,
        requestOptions
      );
      const result = await response.json();
      if (result) {
        const FInalResult = [result, { order_id: id }];
        console.log("finalresult",FInalResult)
        setLoading(false);
        window?.localStorage?.setItem(
          'buyercarriedData',
          JSON.stringify(FInalResult)
        );
      }
    } catch (error) {
      console.log('error', error);
    }
  };
  const handleNavigate = (selectedCarrier: any) => {
    CreateShipment(ShipmentDetailData, selectedCarrier);
    router.push(`/app/verify-details/${id}`);
  };
  // Create Shipment

  return (
    <Spinner show={isLoading}>
      <div className="container">
        <div className="table-tabs rounded rf-det-container">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
              onClick={() => router.back()}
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
          })}
        </div>
      </div>
    </Spinner>
  );
};

export default Carrier;
