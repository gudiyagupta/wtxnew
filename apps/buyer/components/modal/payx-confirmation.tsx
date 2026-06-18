// import { useQuery } from '@apollo/client';
import { useQuery } from '@apollo/client';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import toast from 'react-hot-toast';

const PayxConfirmationModal = ({
  OrderDetail,
  prefixType,
  PayxSuccessHandler,
  DirectBankSuccessHandler,
  successHandler, // CRB "Pay with Bank" → opens CrbBankModal on the parent screen
  TrackerNumber,
  onClose,
  TrackerCost,
  orderAmount,
  actualorder,
  ordertype,
  setsendamount,
  setplatformamount,
  integrityTracker,
}: any) => {
  const [selectedMethod, setSelectedMethod] = useState('payx');

  const { loading: dataLoader, data } = useQuery(GET_PLATFORM_FEE);
  const Feedetail = data?.getPlatFormFee?.data;

  const platformFeeItem = Feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  // const trackerformFeeItem = Feedetail?.find(
  //   (fee: any) => fee.feeType === 'Tracker Fee'
  // );
  const dsrFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'dsrFee');

  const baseAmount = parseFloat(orderAmount);
  // const trackerFee = integrityTracker
  //   ? parseFloat(trackerformFeeItem?.feeValue)
  //   : 0;
  const TotalPlatformFee = (
    (baseAmount * platformFeeItem?.feeValue) /
    100
  ).toFixed(2);
  const TotalDsrFee = ((baseAmount * dsrFeeItem?.feeValue) / 100).toFixed(2);

  const TotalDsrOrderAmount = (baseAmount + parseFloat(TotalDsrFee)).toFixed(2);
  const TotalRfqOrderAmount = (
    baseAmount + parseFloat(TotalPlatformFee)
  ).toFixed(2);

  // useEffect(() => {
  //   if (ordertype === 'secondary') {
  //     setamount(TotalDsrOrderAmount);
  //   } else {
  //     setamount(TotalRfqOrderAmount);
  //   }
  // }, [ordertype, TotalDsrOrderAmount, TotalRfqOrderAmount]);

  const totalToPay =
    ordertype === 'secondary' ? TotalDsrOrderAmount : TotalRfqOrderAmount;
useEffect(()=>{
if(totalToPay){
  setsendamount(totalToPay)
  setplatformamount(TotalPlatformFee)
}
},[totalToPay,TotalPlatformFee])
const handlePaymentMethodCheck = (method:string) => {
  // Dynamically access keys like ppdPlaidAccountAdded or tranxBankAccountAdded
  const hasPayx = !!OrderDetail?.[`${prefixType}PlaidAccountAdded`];
  const hasBank = !!OrderDetail?.[`${prefixType}BankAccountAdded`];
  // If selected method not supported → show toast
  if(ordertype==='rfq'){

    if (method === "payx" && !hasPayx) {
      toast.error("This user is currently not accepting payment via PayX.");
      return false;
    }
  
    if (method === "bank" && !hasBank) {
      toast.error(
        "This user is currently not accepting payment via Direct Bank Transfer."
      );
      return false;
    }
  
    // ✅ All good → proceed
    return true;
  }
  else{

    return true
  }
};

  return (
    <div className="modal show d-block" style={{ background: '#00000080' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content position-relative p-4 text-center">
          <div
            className="position-absolute"
            style={{ right: '10px', top: '10px' }}
          >
            <img
              src={CloseIcon.src}
              alt="close"
              className="cursor-pointer"
              onClick={onClose}
            />
          </div>

          <div>
            <h4 className="text-center fw-bold mb-4">Complete Your Payment</h4>

            {dataLoader ? (
              <div
                className="d-flex justify-content-center align-items-center"
                style={{ minHeight: '200px' }}
              >
                <div
                  className="spinner-border text-primary"
                  role="status"
                ></div>
              </div>
            ) : (
              <>
                {/* Payment Method Selection */}
                <div className="d-flex justify-content-center gap-3 mb-4 flex-wrap">
                  <label
                    className={`border rounded-3 px-4 py-2 d-flex align-items-center gap-2 ${
                      selectedMethod === 'crbbank' ? 'border-primary bg-light' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <input
                      type="radio"
                      name="method"
                      checked={selectedMethod === 'crbbank'}
                      onChange={() => setSelectedMethod('crbbank')}
                    />
                    <i className="bi bi-bank fs-5"></i> Pay with Bank
                  </label>
                  <label
                    className={`border rounded-3 px-4 py-2 d-flex align-items-center gap-2 ${
                      selectedMethod === 'payx' ? 'border-primary bg-light' : ''
                    }`}
                    style={{ cursor: 'pointer', width: '44%' }}
                  >
                    <input
                      type="radio"
                      name="method"
                      checked={selectedMethod === 'payx'}
                      onChange={() => setSelectedMethod('payx')}
                    />
                    <i className="bi bi-credit-card fs-5"></i> PayX
                  </label>
                  <label
                    className={`border rounded-3 px-4 py-2 d-flex align-items-center gap-2 ${
                      selectedMethod === 'bank' ? 'border-primary bg-light' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <input
                      type="radio"
                      name="method"
                      checked={selectedMethod === 'bank'}
                      onChange={() => setSelectedMethod('bank')}
                    />
                    <i className="bi bi-bank fs-5"></i> Direct Bank Transfer
                  </label>
                </div>

                {/* Price Breakdown */}
                <div
                  className="card shadow-sm mx-4 mb-4"
                  style={{ maxWidth: '435px' }}
                >
                  <div className="card-body">
                    <h5 className="fw-bold mb-3">Price Breakdown</h5>
                    <ul className="list-unstyled">
                      <li className="d-flex justify-content-between">
                        <span>Order Amount</span>
                        <span>
                          $ {integrityTracker ? actualorder : orderAmount}
                        </span>
                      </li>

                      {integrityTracker && (
                        <li className="d-flex justify-content-between">
                          <span>Tracker Cost ({TrackerNumber})</span>
                          <span>$ {TrackerCost}</span>
                        </li>
                      )}

                      {ordertype !== 'secondary' &&
                        platformFeeItem?.feeValue > 0 && (
                          <li className="d-flex justify-content-between text-muted">
                            <span>
                              Platform Fee ({platformFeeItem?.feeValue}%)
                            </span>
                            <span>$ {TotalPlatformFee}</span>
                          </li>
                        )}

                      {ordertype === 'secondary' &&
                        dsrFeeItem?.feeValue > 0 && (
                          <li className="d-flex justify-content-between text-muted">
                            <span>Dsr Fee ({dsrFeeItem?.feeValue}%)</span>
                            <span>$ {TotalDsrFee}</span>
                          </li>
                        )}

                      <hr />
                      <li className="d-flex justify-content-between fw-bold">
                        <span>To Pay</span>
                        <span>$ {totalToPay}</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="d-flex flex-column gap-3">
                  <button
                    onClick={() => {
    const isAllowed = handlePaymentMethodCheck(selectedMethod); // e.g., 'ppd' or 'tranx'
    if (!isAllowed) return;

    if (selectedMethod === "payx") {
      PayxSuccessHandler();
    } else if (selectedMethod === "crbbank") {
      successHandler?.();
    } else {
      DirectBankSuccessHandler();
    }
  }}
                    
                    
                    className="btn w-100 fw-semibold text-white btn-custom "
                  >
                    Pay $ {totalToPay}
                  </button>
                </div>

                {/* Terms */}
                <p className="text-center fw-semibold mt-3 small">
                  By completing this payment, you agree to our&nbsp;
                  <a href="/terms" target="_blank">
                    Terms & Services
                  </a>{' '}
                  and&nbsp;
                  <a href="/privacy-policy" target="_blank">
                    Privacy Policy
                  </a>
                  .
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayxConfirmationModal;
