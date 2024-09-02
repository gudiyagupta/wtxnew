'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { ADD_LOGISTIC } from '../../../graphql/queries/index';
import { validateDate } from 'apps/ppd/utils';

const Carrier = () => {
  const router = useRouter();
  const [loading, setloading] = useState<boolean>(false);
  const [addLogisticOrder] = useMutation(ADD_LOGISTIC);
  const [carrierDataSipDetail, setCarrierDataShipDetail] = useState<any>(null);
  const [labelData, setLabelData] = useState<any>(null);
  const [carrierDataRateDetail, setCarrierDataRateDetail] = useState<any>(null);
  const [shipmentDetails, setShipmentDetails] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedCarrierData = localStorage.getItem('ppdcarriedData');
      const storePaymentId = localStorage.getItem('ppdPaymentId');
      const storedLabelData = localStorage.getItem('ppdLabelData');
      const extractedCarrierData = storedCarrierData
        ? JSON.parse(storedCarrierData)
        : null;
      const extractedLabelData = storedLabelData
        ? JSON.parse(storedLabelData)
        : null;

      setCarrierDataShipDetail(
        extractedCarrierData?.[0].shipment?.shipments?.[0]
      );
      setCarrierDataRateDetail(extractedCarrierData?.[0].rates?.[0]);
      setLabelData(extractedLabelData);

      const storedShipmentDetails = localStorage.getItem('ppdshipmentDetails');
      const extractedShipmentDetails = storedShipmentDetails
        ? JSON.parse(storedShipmentDetails)
        : null;
      setShipmentDetails(extractedShipmentDetails);
      
      handleAddLogistic(
        extractedCarrierData?.[1]?.order_id,
        extractedCarrierData?.[0]?.shipment?.shipments?.[0],
        extractedCarrierData?.[0].rates?.[0],
        extractedLabelData,
        extractedShipmentDetails
      );
    }
  }, []);

  const handleNavigate = () => {
    window.location.href = `/app/order-history`;
  };
  const handleAddLogistic = async (
    order_id: any,
    logisticData: any,
    RateData: any,
    labelDataformat: any,
    shipData:any
  ) => {

    try {
      setloading(true);
      
      const { data } = await addLogisticOrder({
        variables: {
          orderId: order_id,
          shippingDetails: {
            carrierCode: RateData?.carrier_code,
            carrierId: logisticData?.carrier_id,
            deliveryDate: new Date(shipData?.pickupAddress?.ship_date).toISOString(),
            rateId:RateData?.rate_id,
            chargeEvent: labelDataformat?.labels?.charge_event,
            displayScheme: labelDataformat?.labels?.display_scheme,
            insuranceCost: labelDataformat?.labels?.insurance_cost,
            isInternational: labelDataformat?.labels?.is_international,
            isReturnLabel: labelDataformat?.labels?.is_return_label,
            labelDownload: labelDataformat?.labels?.label_download,
            labelFormat: labelDataformat?.labels?.label_format,
            labelId: labelDataformat?.labels?.label_id,
            labelLayout: labelDataformat?.labels?.label_layout,
            packages: [
              {
                packageCode: logisticData?.packages?.[0]?.package_code,
                packageId: Number(
                  labelDataformat?.labels?.packages?.[0]?.package_id
                ),
                sequence: labelDataformat?.labels?.packages?.[0]?.sequence,
                trackingNumber:
                  labelDataformat?.labels?.packages?.[0]?.tracking_number,
                weight: logisticData?.packages?.[0]?.weight,
              },
            ],
            shipmentCost: RateData?.shipping_amount,
            shipmentId: logisticData?.shipment_id,
            trackingLink: labelDataformat?.labels?.tracking_url,
            trackingNumber: labelDataformat?.labels?.tracking_number,
          },
          paymentId:localStorage.getItem('ppdPaymentId')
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
              Congratulations! Your payment has been initiated. Shipment details will be provided in Order History after Label has been created.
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
          <div className='text-center'>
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
