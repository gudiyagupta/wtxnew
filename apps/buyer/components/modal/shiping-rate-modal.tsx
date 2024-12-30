import CloseIcon from '../../assets/Close.png';

interface Props {
  ratesBreakdown: any;
  handleClose: () => void;
}

const ShippingRatesModal = ({ ratesBreakdown, handleClose }: Props) => {
  // console.log('🎈 ratesBreakdown ', ratesBreakdown);
  const ratesBreakdownData = ratesBreakdown?.ratedShipmentDetails[0];
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative p-4">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={handleClose}
              />
            </div>

            <h2 className="text-center mb-4">Shipment Rates</h2>

            {/* surcharges */}
            {ratesBreakdownData?.shipmentRateDetail?.surCharges?.map(
              (charge: any, index: number) => (
                <div
                  key={index}
                  className="d-flex justify-content-between gap-10"
                >
                  <p className="fw-bold mb-1">{charge?.description}</p>
                  <p>
                    {charge?.amount}{' '}
                    {ratesBreakdownData?.shipmentRateDetail?.currency}
                  </p>
                </div>
              )
            )}

            <div className="d-flex justify-content-between gap-10">
              <p className="fw-bold mb-1">Fuel Surcharge</p>
              <p>
                {ratesBreakdownData?.shipmentRateDetail?.fuelSurchargePercent
                  ? `${ratesBreakdownData?.shipmentRateDetail?.fuelSurchargePercent} %`
                  : 'N/A'}
              </p>
            </div>
            <div className="d-flex justify-content-between gap-10">
              <p className="mb-1">
                <span className="fw-bold">Note : </span>
                {ratesBreakdown?.customerMessages?.[0]?.message || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingRatesModal;
