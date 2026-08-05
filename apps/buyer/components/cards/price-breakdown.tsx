import { formatDecimalPrice } from "apps/buyer/utils/functions";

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
  return (
    <>
      <div className="container mt-4">
        <h5 className="fw-bold">Price Breakdown</h5>
        <div className="card p-3">
          {type !== 'transaction' && (
            <div className="d-flex justify-content-between py-1">
              <span>Order Amount</span>
              {poType === 'Order' ? (
                <span> {formatDecimalPrice(orderAmoount)}</span>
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
              <span>{formatDecimalPrice(trackerCost)}</span>
            </div>
          )}
          {orderType === 'secondary' && platformFee > 0 ? (
            <div className="d-flex justify-content-between py-1">
              <span>Dsr fee </span>
              <span> {formatDecimalPrice(platformFee)}</span>
            </div>
          ) : (
            <>
              {platformFee > 0 && (
                <div className="d-flex justify-content-between py-1">
                  <span>Platform fee</span>
                  <span> {formatDecimalPrice(platformFee)}</span>
                </div>
              )}
            </>
          )}
          <hr />
          <div className="d-flex justify-content-between fw-bold py-1">
            <span>To Pay</span>
            <span className="text-success"> {formatDecimalPrice(total)}</span>
          </div>
        </div>
      </div>
    </>
  );
};
