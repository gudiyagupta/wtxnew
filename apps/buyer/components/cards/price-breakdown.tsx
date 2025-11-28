import { useConvertedPrice } from "apps/buyer/utils/currency";

export const PriceBreakDownCard = ({
  orderType,
  IntegrityTracker,
  trackerCost,
  TrackerFee,
  platformFee,
  poType,
  total,
  orderAmoount,
  type,
}: any) => {
  const { convertPrice } = useConvertedPrice();
  return (
    <>
      <div className="container mt-4">
        <h5 className="fw-bold">Price Breakdown</h5>
        <div className="card p-3">
          {type !== 'transaction' && (
            <div className="d-flex justify-content-between py-1">
              <span>Order Amount</span>
              {poType === 'Order' ? (
                <span> {convertPrice(orderAmoount)}</span>
              ) : (
                <span>
                  ${' '}
                  {IntegrityTracker
                    ? total - platformFee - TrackerFee
                    : total - platformFee}
                </span>
              )}
            </div>
          )}
          {orderType === 'primary' && IntegrityTracker && (
            <div className="d-flex justify-content-between py-1">
              <span>Tracker Cost</span>
              <span>{convertPrice(trackerCost)}</span>
            </div>
          )}
          {orderType === 'secondary' && platformFee > 0 ? (
            <div className="d-flex justify-content-between py-1">
              <span>Dsr fee </span>
              <span> {convertPrice(platformFee)}</span>
            </div>
          ) : (
            <>
              {platformFee > 0 && (
                <div className="d-flex justify-content-between py-1">
                  <span>Platform fee</span>
                  <span> {convertPrice(platformFee)}</span>
                </div>
              )}
            </>
          )}
          <hr />
          <div className="d-flex justify-content-between fw-bold py-1">
            <span>To Pay</span>
            <span className="text-success"> {convertPrice(total)}</span>
          </div>
        </div>
      </div>
    </>
  );
};
