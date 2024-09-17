'use client';

import React, { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { useMutation } from '@apollo/client';
import { ADD_LOGISTIC } from '../../../graphql/mutation/index';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const Carrier = () => {
  const [loading, setloading] = useState<boolean>(false);
  const [addLogisticOrder] = useMutation(ADD_LOGISTIC);
  const { BuyerShipmentData, CarrierData, PaymentId } = useSelector(
    (state: any) => state
  );

  useEffect(() => {
    handleAddLogistic(
      CarrierData?.[1]?.order_id,
      BuyerShipmentData?.pickupAddress?.ship_date,
      CarrierData?.[0]?.shipment?.shipments?.[0],
      CarrierData?.[0].rates?.[0],
      PaymentId,
      BuyerShipmentData
    );
    // }
  }, []);
  const handleNavigate = () => {
    window.location.href = `/app/orders`;
  };
  const handleAddLogistic = async (
    order_id: any,
    delivertDate: any,
    logisticData: any,
    RateData: any,
    storePaymentId: any,
    extractedShipmentDetails: any
  ) => {
    try {
      setloading(true);
      const { data } = await addLogisticOrder({
        variables: {
          orderId: order_id,
          shippingDetails: {
            carrierCode: RateData?.carrier_code,
            carrierId: logisticData?.carrier_id,
            deliveryDate: delivertDate,
            rateId: RateData?.rate_id,

            packages: [
              {
                packageCode: logisticData?.packages?.[0]?.package_code,

                weight: logisticData?.packages?.[0]?.weight,
              },
            ],
            shipmentCost: RateData?.shipping_amount,
            shipmentId: logisticData?.shipment_id,
            paymentId: storePaymentId,
          },
          deliveryAddress: {
            addressLine1:
              extractedShipmentDetails?.deliveryAddress?.addressLine1,
            addressLine2:
              extractedShipmentDetails?.deliveryAddress?.addressLine2,
            city: extractedShipmentDetails?.deliveryAddress?.city,
            country: extractedShipmentDetails?.deliveryAddress?.country,
            state: extractedShipmentDetails?.deliveryAddress?.state,
            zipCode: extractedShipmentDetails?.deliveryAddress?.zipCode,
          },
        },
      });
      if (!data?.addLogisticOrder?.success)
        toast.error(data?.addLogisticOrder?.message);
      else {
        toast.success('Logistic Added Successfully');
      }
      setloading(false);
    } catch (err: any) {
      toast.error(err.message);
      setloading(false);
    }
  };

  return (
    <Spinner show={loading}>
      <div className="container">
        <div className="table-tabs rounded rf-det-container bg-white">
          <div className="shipment-title">
            <div style={{ height: '30px' }}></div>
            <h5 className="text-center mb-5">Shipment Confirmation</h5>

            <div className="p-10">
              <h5 className="mb-10 fw-medium">
                Congratulations! Your payment has been initiated. Shipment
                details will be provided in Order History after Label has been
                created.
              </h5>
            </div>
          </div>
          <div className="text-center">
            <button className="btn btn-outline-dark" onClick={handleNavigate}>
              Redirect to Order History
            </button>
          </div>
        </div>
      </div>
    </Spinner>
  );
};

export default Carrier;
