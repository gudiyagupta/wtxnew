'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';

const Carrier = () => {
  const router = useRouter();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [carrierList, setCarrierList] = useState([]);
  const [orderData, setOrderData] = useState<any>({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const shipmentDetails = window.localStorage.getItem('shipmentDetails');
      const extractedShipmentData = shipmentDetails
        ? JSON.parse(shipmentDetails)
        : null;

      setOrderData(extractedShipmentData);
    }

    carrierData();
  }, []);

  const carrierData = async () => {
    setLoading(true);

    const data = {
      pickupAddress: {
        addressLine1: orderData?.addressLine1,
        addressLine2: orderData?.addressLine2,
        city: orderData?.city,
        country: orderData?.country,
        countryCode: orderData?.country,
        latitude: 12.9377075,
        longitude: 77.6996975,
        phone: '+911234567890',
        pincode: orderData?.pincode,
        state: orderData?.state,
      },
      dimensions: [
        {
          boxCount: 2,
          height: 5,
          length: 5,
          measurementUnit: 'inch',
          unit: 'ounce',
          weight: 1,
          width: 5,
        },
      ],
    };
    const raw = {
      pickupAddress: {
        country: orderData?.country,
        state: orderData?.state,
        city: orderData?.city,
        pincode: orderData?.pincode,
      },
      dimensions: {
        unit: 'ounce',
        length: orderData?.length,
        width: orderData?.width,
        height: orderData?.height,
        boxCount: orderData?.boxCount,
      },
    };

    try {
      const response = await fetch(
        `${process?.env?.NEXT_PUBLIC_SHIP_ENGINE_BASE_URL}/shipengine/carriers?order_id=12345`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(raw),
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

  const handleNavigate = (selectedCarrier: any) => {
    const carrierData = JSON.stringify(selectedCarrier);
    window?.localStorage?.setItem('carriedData', carrierData);
    router.push(`/app/verify-details/${selectedCarrier?.id}`);
  };

  return (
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

        {/* Carrier Divs */}
        <Spinner show={isLoading}>
          {carrierList?.map((item: any, index: number) => (
            <div
              className="border p-5 w-md-75 w-sm-100 mx-auto mb-2 mt-4 carrier-div"
              onClick={() => handleNavigate(item)}
            >
              <div key={index} className="d-flex justify-content-between ">
                <div>{item?.friendly_name}</div>
                <div>Estimated Price: ${item?.rates}</div>
              </div>
            </div>
          ))}
        </Spinner>
        {/* Carrier Divs */}
      </div>
    </div>
  );
};

export default Carrier;
