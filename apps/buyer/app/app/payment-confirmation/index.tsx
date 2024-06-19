'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePDF } from 'react-to-pdf';
import { Spinner } from '@wtx/shared/ui';
import { useMutation } from '@apollo/client';
import { ADD_LOGISTIC } from '../../../graphql/mutation/index';
import toast from 'react-hot-toast';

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
      const storedCarrierData = localStorage.getItem('buyercarriedData');
      const storedLabelData = localStorage.getItem('buyerLabelData');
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
      console.log("extractedLabelData",extractedLabelData)
      // setLabelData(extractedLabelData)

      const storedShipmentDetails = localStorage.getItem(
        'BuyerShipmentDetails'
      );
      const extractedShipmentDetails = storedShipmentDetails
        ? JSON.parse(storedShipmentDetails)
        : null;
      setShipmentDetails(extractedShipmentDetails);
      handleAddLogistic(
        extractedCarrierData?.[1]?.order_id,
        extractedCarrierData?.shipment?.shipments?.[0],
        extractedCarrierData?.rates?.[0]
      );
    }
  }, []);

  const { toPDF, targetRef } = usePDF({
    filename: 'shipment_confirmation.pdf',
  });

  const handleNavigate = () => {
    router.push(`/app/order`);
  };
  console.log('logisticData', carrierDataSipDetail);
  const handleAddLogistic = async (
    order_id: any,
    logisticData: any,
    RateData: any
  ) => {
    try {
      setloading(true);
      const { data } = await addLogisticOrder({
        variables: {
          orderId: order_id,
          shippingDetails: {
            carrierCode: '',
            carrierId: logisticData?.carrier_id,
            chargeEvent: null,
            displayScheme: null,
            insuranceCost: {
              amount: null,
              currency: null,
            },
            isInternational: null,
            isReturnLabel: null,
            labelDownload: {
              href: null,
              pdf: null,
              png: null,
              zpl: null,
            },
            labelFormat: null,
            labelId: null,
            labelLayout: null,
            packages: [
              {
                packageCode: logisticData?.packages?.[0]?.package_code,
                packageId: logisticData?.packages?.[0]?.package_id,
                sequence: null,
                trackingNumber: null,
                weight: logisticData?.packages?.[0]?.weight,
              },
            ],
            paymentId: null,
            shipmentCost: {
              amount: null,
              currency: null,
            },
            shipmentId: logisticData?.shipment_id,
            trackingLink: null,
            trackingNumber: null,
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
          <div ref={targetRef} className="shipment-title">
            <div style={{ height: '30px' }}></div>
            <h5 className="text-center mb-5">Shipment Confirmation</h5>

            <div className="p-10">
              <h5 className="mb-10 fw-medium">
                Congratulations your shipment order has been confirmed!
              </h5>
              <h5 className="fw-medium mb-5">Shipment Details:</h5>

              <div>
                <p>
                  <b>Carrier: </b>
                  {carrierDataRateDetail?.carrier_friendly_name}
                </p>
                <p>
                  <b>Tracking ID: </b>1Z932R800392060079
                </p>
                <p>
                  <b>Tracking URL: </b>
                  <span>
                    <a
                      className="order-history-link"
                      href="https://www.fedex.com/wtrk/track/?action=track&trackingnumber=1234"
                    >
                      https://www.fedex.com/wtrk/track/?action=track&trackingnumber=1234
                    </a>
                  </span>
                </p>
                <p>
                  <b>Scheduled Pickup Date: </b> {shipmentDetails?.pickupDate}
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
          </div>
          <div className="d-flex ps-10">
            <button
              className="btn btn-outline-dark me-4"
              onClick={() => toPDF()}
            >
              Download Shipment Label
            </button>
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
