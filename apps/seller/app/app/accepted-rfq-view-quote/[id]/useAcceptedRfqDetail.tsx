import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {  useMutation } from '@apollo/client';

import { Package } from './interface';
// api
import {
  MAKE_PAYMENT,
  STORE_PLAID_CREDS,
} from 'apps/seller/graphql/mutation/plaid';
import { ADD_ORDER_FOR_TRACKER } from 'apps/seller/graphql/mutation/rfq';

const useAcceptedRfqDetail = () => {
  const { id } = useParams();
  const router = useRouter();
  const [showSpinner, setShowSpinner] = useState(false);

  // state to manange form data
  const [formData, setFormData] = useState({
    category: '',
    subCategory: '',
    product: '',
    productQuotePrice: '',
    estimatedPreparationTime: '',
    hsnCode: '',
    estimatedInvoiceAmount: '',
    addressLine1: '',
    addressLine2: '',
    country: '',
    city: '',
    state: '',
    zipCode: '',
    additionalNotes: '',
    furtherNegotiationPossible: '',
    noOfPallets: '',
    BoxesPerPallet: '',
    TrackerPerPallet: '',
    TrackersRequired: '',
    trackerCost: '',
  });

  //   state to manage package data
  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      dimension: { length: '', width: '', height: '', unit: '' },
      weight: { noOfboxes: '', unit: '' },
      numberOfBoxes: '',
    },
  ]);

  // state to manage payment input
  const [paymentInputData, setPaymentInputData] = useState({
    accountId: '',
    amount: '',
    receipientName: 'WTX',
    receipientEmail: 'vani@yopmail.com',
    receipientType: 'ADMIN',
    quoteId: '',
    orderId: '',
    paymentType: 'TRACKER',
  });

  // api - tracker payment
  const [makeTransfer] = useMutation(MAKE_PAYMENT, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // api - add tracker data for tracker
  const [addOrderForTracker] = useMutation(ADD_ORDER_FOR_TRACKER);

  // store plaid creds
  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  // set form dat once we get product info by quote id
  const fetchProductInfo = (productInfo: any) => {
    setShowSpinner(true);
    try {
      const res = productInfo?.getProductByQuoteID?.data;
      if (res) {
        setFormData({
          ...formData,
          productQuotePrice: res?.productQuotePrice,
          estimatedInvoiceAmount: res?.overallPrice,
          addressLine1: res?.pickUpAddress?.addressLine1,
          addressLine2: res?.pickUpAddress?.addressLine2,
          country: res?.pickUpAddress?.country,
          city: res?.pickUpAddress?.city,
          state: res?.pickUpAddress?.state,
          zipCode: res?.pickUpAddress?.zipCode,
          hsnCode: res?.attributes?.hsnCode,
          additionalNotes: res?.additionalNotes,
          estimatedPreparationTime: res?.estimateTime,
          furtherNegotiationPossible:
            res?.furtherNegotiationPossible === true ? 'Yes' : 'No',
          noOfPallets: res?.trackerData?.pallets,
          BoxesPerPallet: res?.trackerData?.boxesPerPallet,
          TrackerPerPallet: res?.trackerData?.trackerPerPallet,
          TrackersRequired: res?.trackerData?.trackerRequired,
          trackerCost: res?.trackerData?.trackerCost,
        });
        const formattedData = res?.packageDimensions?.map(
          (item: any, index: any) => ({
            id: index + 1,
            dimension: {
              length: item.length.toString(),
              width: item.width.toString(),
              height: item.height.toString(),
              unit: item.measurementUnit,
            },
            weight: {
              noOfboxes: item.weight.toString(),
              unit: item.unit,
            },
            numberOfBoxes: item.boxCount.toString(),
          })
        );
        setPackages(formattedData);
      }
      setShowSpinner(false);
    } catch (error) {
      console.log(error);
      setShowSpinner(false);
    } finally {
      setShowSpinner(false);
    }
  };

  return {
    id,
    router,
    formData,
    setFormData,
    packages,
    setPackages,
    showSpinner,
    setShowSpinner,
    fetchProductInfo,
    paymentInputData,
    setPaymentInputData,
    makeTransfer,
    addOrderForTracker,
    storePlaidCreds,
  };
};

export default useAcceptedRfqDetail;
