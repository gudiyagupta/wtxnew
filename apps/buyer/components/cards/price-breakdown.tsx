export const PriceBreakDownCard = ({ orderType }: any) => {
  return (
    <>
      <div className="container mt-4">
        <h5 className="fw-bold">Price Breakdown</h5>
        <div className="card p-3">
          <div className="d-flex justify-content-between py-1">
            <span>Order Amount</span>
            <span>$50.00</span>
          </div>
          {orderType === 'primary' && (
            <div className="d-flex justify-content-between py-1">
              <span>Tracker Fee</span>
              <span>$20.00</span>
            </div>
          )}
          {orderType === 'secondary' ? (
            <div className="d-flex justify-content-between py-1">
              <span>Dsr fee </span>
              <span>$8.00</span>
            </div>
          ) : (
            <div className="d-flex justify-content-between py-1">
              <span>Platform fee</span>
              <span>$8.00</span>
            </div>
          )}
          <hr />
          <div className="d-flex justify-content-between fw-bold py-1">
            <span>To Pay</span>
            <span className="text-success">$78.00</span>
          </div>
        </div>
      </div>
    </>
  );
};
