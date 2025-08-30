export const PriceBreakDownCard = ({
  orderType,
  IntegrityTracker,
  trackerCost,
  TrackerFee,
  platformFee,
  total,
  orderAmoount,
}: any) => {
  return (
    <>
      <div className="container mt-4 mb-10">
        <h5 className="fw-bold">Price Breakdown</h5>
        <div className="card p-3 mb-3">
          <div className="d-flex justify-content-between py-1">
            <span>Order Amount</span>
            <span>$ {orderAmoount}</span>
          </div>
          {orderType === 'primary' && IntegrityTracker && (
            <div className="d-flex justify-content-between py-1">
              <span>Tracker Cost</span>
              <span>$ {trackerCost}</span>
            </div>
          )}
          {/* {orderType === 'primary' && IntegrityTracker && (
            <div className="d-flex justify-content-between py-1">
              <span>Tracker Fee</span>
              <span>$ {TrackerFee}</span>
            </div>
          )} */}
          {orderType === 'secondary' && platformFee > 0 ? (
            <div className="d-flex justify-content-between py-1">
              <span>Dsr fee </span>
              <span>$ {platformFee}</span>
            </div>
          ) : (
            <>
              {platformFee > 0 && (
                <div className="d-flex justify-content-between py-1">
                  <span>Platform fee</span>
                  <span>$ {platformFee}</span>
                </div>
              )}
            </>
          )}
          <hr />
          <div className="d-flex justify-content-between fw-bold py-1">
            <span>To Pay</span>
            <span className="text-success">$ {total}</span>
          </div>
        </div>
      </div>
    </>
  );
};
