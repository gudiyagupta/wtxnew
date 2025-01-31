interface Props {
    detail: any
}

const SubPOCard: React.FC<Props> = ({ detail }) => {
    return (<>
        <div key={detail.id} className="shipment-card">
            <div className="header">
                <input type="checkbox" defaultChecked disabled />
                <span>Sub PO: #{detail?.subPO}</span>
            </div>
            <p>
                <strong>Delivery Address:</strong>{' '}
                {detail?.deliveryAddress}
            </p>
            <p>
                <strong>Pickup Address:</strong> {detail?.pickupAddress}
            </p>
            <p>
                <strong>Package Dimensions:</strong> {detail?.dimensions}
            </p>
            <div className="footer-2">
                <span>{detail?.duration}</span>
                <div className="d-flex flex-column text-center">
                    <img
                        src={detail?.logo}
                        alt={`${detail?.provider} logo`}
                        className="shipment-logo"
                    />
                    <p>{detail?.provider}</p>
                </div>
                <span>
                    {detail?.price} {detail?.currency}
                </span>
            </div>
            {/* Additional Package Details */}
            < div className="d-flex justify-content-end py-5" >
              <button
                onClick={() => {
                  // setOpenPayerDetailModal(true);
                }}
                className="btn btn-outline-dark"
              >
                Add Additional Package Details
              </button>
            </div>
        </div>
    </>)
}

export default SubPOCard