'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { ADD_LOGISTIC } from '../../../graphql/queries/index';
import { useSelector } from 'react-redux';

const Carrier = () => {
  const [loading, setloading] = useState<boolean>(false);
  const [addLogisticOrder] = useMutation(ADD_LOGISTIC);
  const [labelData, setLabelData] = useState<any>(null);

  const { PpdShipmentData, PpdCarrierData, PpdPaymentId } = useSelector(
    (state: any) => state
  );

  useEffect(() => {
    handleAddLogistic(
      PpdCarrierData?.[1]?.order_id,
      PpdCarrierData?.[0]?.shipment?.shipments?.[0],
      PpdCarrierData?.[0].rates?.[0],

      PpdShipmentData
    );
  }, []);

  const handleNavigate = () => {
    window.location.href = `/app/order-history`;
  };
  const handleAddLogistic = async (
    order_id: any,
    logisticData: any,
    RateData: any,
    shipData: any
  ) => {
    try {
      setloading(true);

      const { data } = await addLogisticOrder({
        variables: {
          orderId: order_id,
          shippingDetails: {
            carrierCode: RateData?.carrier_code,
            carrierId: logisticData?.carrier_id,
            deliveryDate: new Date(
              shipData?.pickupAddress?.ship_date
            ).toISOString(),
            rateId: RateData?.rate_id,

            packages: [
              {
                packageCode: logisticData?.packages?.[0]?.package_code,

                weight: logisticData?.packages?.[0]?.weight,
              },
            ],
            shipmentCost: RateData?.shipping_amount,
            shipmentId: logisticData?.shipment_id,
          },
          paymentId: localStorage.getItem('ppdPaymentId'),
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
  const Link = `${labelData?.labels?.label_download?.href}`;
  return (
    <Spinner show={loading}>
      <div className="container">
        <div className="table-tabs rounded rf-det-container bg-white">
          <div className="shipment-title">
            <div style={{ height: '30px' }}></div>
            <h5 className="text-center mb-5">Shipment Confirmation</h5>

            <div className="p-10">
              <h5 className="mb-10 fw-medium">
                {/* { validateDate(shipmentDetails?.pickupAddress?.ship_date) ? 'Congratulations your shipment order has been confirmed!' : "Congratulations payment has been confirmed but label will create later."}   */}
                Congratulations! Your payment has been initiated. Shipment
                details will be provided in Order History after Label has been
                created.
              </h5>
            </div>

            {/* { validateDate(shipmentDetails?.pickupAddress?.ship_date) ? <div>
              <h5 className="fw-medium mb-5">Shipment Details:</h5>

              <div>
                <p>
                  <b>Carrier: </b>
                  {carrierDataRateDetail?.carrier_friendly_name}
                </p>
                <p>
                  <b>Tracking ID: </b>
                  {labelData?.labels?.tracking_number}
                </p>
                <p>
                  <b>Tracking URL: </b>
                  <span>
                    <a
                      className="order-history-link"
                      href={labelData?.labels?.tracking_url}
                    >
                      {labelData?.labels?.tracking_url}
                    </a>
                  </span>
                </p>
                <p>
                  <b>Scheduled Pickup Date: </b>{' '}
                  {shipmentDetails?.pickupAddress?.ship_date}
                </p>
                <div className="row">
                  <div className="col-md-4 col-xs-12 ">
                    <div className="d-flex justify-content-between">
                      <p className="confirmationText">Shipment Amount</p>
                      <p className="confirmationText">
                        ${' '}
                        {carrierDataRateDetail?.shipping_amount?.amount ||
                          'N/A'}
                      </p>
                    </div>
                    <div className="d-flex justify-content-between">
                      <p className="confirmationText">Insurance Amount</p>
                      <p className="confirmationText">
                        ${' '}
                        {carrierDataRateDetail?.insurance_amount?.amount ||
                          'N/A'}
                      </p>
                    </div>
                    <div className="d-flex justify-content-between">
                      <p className="confirmationText">
                        Total Amount to be paid
                      </p>
                      <p className="confirmationText">
                        $
                        {carrierDataRateDetail?.shipping_amount?.amount +
                          carrierDataRateDetail?.other_amount?.amount || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            : null} */}
          </div>
          {/* { validateDate(shipmentDetails?.pickupAddress?.ship_date) ?   <div className="d-flex ps-10">
            <button
              className="btn btn-outline-dark me-4"
              onClick={() =>
                window.open(labelData?.labels?.label_download?.href)
              }
            >
              Download Shipment Label
            </button>
            <button className="btn btn-outline-dark" onClick={handleNavigate}>
              Redirect to Order History
            </button>
          </div>
          :null} */}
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
