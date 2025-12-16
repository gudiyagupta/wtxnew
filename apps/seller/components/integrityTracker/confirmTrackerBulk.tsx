import React, { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import CloseIcon from '../../assets/Close.png';
import { formattedAddress } from 'apps/seller/utils';
import { ORDER_TRACKER_IN_BULK } from 'apps/seller/graphql/mutation/rfq';
import { GET_PLATFORM_FEE } from 'apps/seller/graphql/queries/payment';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

const ConfirmTrackerBulk = (props: any) => {
  const { onClose, quantity, handleConfirmPay } = props;
  const [orderId, setOrderId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedAddress, setSelectedAddress] = useState<any>(null);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number>(-1);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [feeValue, setFeeValue] = useState<number>(0);

  const sellerId = Cookies.get('userId') || '';

  // Get seller details for addresses
  const { data: sellerData, loading: sellerLoading } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId },
    skip: !sellerId,
    fetchPolicy: 'network-only',
  });

  // Get platform fee
  const { data: feeData, loading: feeLoading } = useQuery(GET_PLATFORM_FEE);

  // Order tracker in bulk mutation
  const [orderTrackerInBulk] = useMutation(ORDER_TRACKER_IN_BULK);

  // Extract addresses from step1Data.addresses array (delivery addresses)
  const step1DataAddresses = sellerData?.getSellerDetailsById?.data?.step1Data?.addresses
    ? Array.isArray(sellerData.getSellerDetailsById.data.step1Data.addresses)
      ? sellerData.getSellerDetailsById.data.step1Data.addresses.map((addr: any) => ({
          addressLine1: addr.addressLine1,
          addressLine2: addr.addressLine2,
          city: addr.city,
          state: addr.provinceState,
          provinceState: addr.provinceState,
          country: addr.country,
          postalCode: addr.zipPostalCode,
          zipPostalCode: addr.zipPostalCode,
        }))
      : []
    : [];

  // Extract addresses from seller data.address (fallback)
  const addresses = sellerData?.getSellerDetailsById?.data?.address
    ? Array.isArray(sellerData.getSellerDetailsById.data.address)
      ? sellerData.getSellerDetailsById.data.address
      : [sellerData.getSellerDetailsById.data.address]
    : [];

  // Use step1Data.addresses as primary, fallback to data.address if step1Data.addresses is empty
  const allAddresses = step1DataAddresses.length > 0 ? step1DataAddresses : addresses;

  // Get platform fee value and calculate total amount
  useEffect(() => {
    if (feeData?.getPlatFormFee?.data && quantity > 0) {
      const feeItems = feeData.getPlatFormFee.data;
      // Look for Tracker Fee first, if not found, use Platform Fee
      const trackerFeeItem = feeItems.find(
        (fee: any) => fee.feeType === 'Tracker Fee'
      );
      
      if (trackerFeeItem) {
        const fee = parseFloat(trackerFeeItem.feeValue);
        setFeeValue(fee);
        const total = fee * quantity;
        setTotalAmount(total);
      } else {
        // Fallback: if no Tracker Fee, use Platform Fee as percentage
        const platformFeeItem = feeItems.find(
          (fee: any) => fee.feeType === 'Platform Fee'
        );
        if (platformFeeItem) {
          const fee = parseFloat(platformFeeItem.feeValue);
          setFeeValue(fee);
          // This would be a percentage, but for now we'll treat it as per tracker
          // You may need to adjust this based on your business logic
          const total = fee * quantity;
          setTotalAmount(total);
        }
      }
    }
  }, [feeData, quantity]);

  // Set default selected address
  useEffect(() => {
    if (allAddresses.length > 0 && selectedAddressIndex === -1) {
      setSelectedAddress(allAddresses[0]);
      setSelectedAddressIndex(0);
    }
  }, [allAddresses, selectedAddressIndex]);

  // Call orderTrackerInBulk API when modal opens
  useEffect(() => {
    const createOrder = async () => {
      if (quantity && quantity > 0) {
        setLoading(true);
        try {
          const { data } = await orderTrackerInBulk({
            variables: {
              quantity: quantity,
            },
          });

          if (data?.orderTrackerInBulk?.success) {
            setOrderId(data.orderTrackerInBulk.orderId || '');
          } else {
            toast.error(data?.orderTrackerInBulk?.message || 'Failed to create order');
            onClose();
          }
        } catch (error: any) {
          console.error('Error creating order:', error);
          toast.error(error.message || 'Failed to create order');
          onClose();
        } finally {
          setLoading(false);
        }
      }
    };

    createOrder();
  }, [quantity]);

  const handleConfirm = () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }
    if (handleConfirmPay) {
      handleConfirmPay({
        orderId,
        quantity,
        totalAmount,
        selectedAddress,
        feeValue,
      });
    }
    onClose();
  };

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{
              height: 'auto',
              width: '480px',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px', zIndex: 10 }}
            >
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>

            <h5 className="text-center tracker-header mt-5">Confirm Order</h5>
            <div
              className="modal-body mb-9 mt-6"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              {loading || sellerLoading || feeLoading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : (
                <>
                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <p className="form-label-custom-1">Order ID</p>
                    <p className="form-label-custom-1">{orderId || 'N/A'}</p>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <p className="form-label-custom-1">Number of Trackers</p>
                    <p className="form-label-custom-1">{quantity || 'N/A'}</p>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <p className="form-label-custom-1">Amount ($)</p>
                    <p className="form-label-custom-1">
                      {totalAmount ? `$ ${totalAmount.toFixed(2)}` : 'N/A'}
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="form-label-custom-1 mb-2">Delivery Address</p>
                    {allAddresses.length > 0 ? (
                      <div className="d-flex flex-column gap-2">
                        {allAddresses.map((address: any, index: number) => (
                          <label
                            key={index}
                            className={`border rounded p-3 cursor-pointer ${
                              selectedAddressIndex === index ? 'border-primary bg-light' : ''
                            }`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => {
                              setSelectedAddress(address);
                              setSelectedAddressIndex(index);
                            }}
                          >
                            <input
                              type="radio"
                              name="address"
                              checked={selectedAddressIndex === index}
                              onChange={() => {
                                setSelectedAddress(address);
                                setSelectedAddressIndex(index);
                              }}
                              className="me-2"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <span className="form-label-custom-1">
                              {formattedAddress(address)}
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="form-label-custom-1 text-muted">No addresses available</p>
                    )}
                  </div>

                  <div
                    className="w-100 d-flex gap-4 mt-6"
                    style={{ justifyContent: 'center' }}
                  >
                    <button
                      className="btn-internal-5 mb-2 w-50"
                      onClick={handleConfirm}
                      disabled={!orderId || !selectedAddress || !totalAmount}
                    >
                      Confirm and Pay
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmTrackerBulk;

