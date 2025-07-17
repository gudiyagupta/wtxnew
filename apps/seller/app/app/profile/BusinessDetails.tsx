import { formattedAddress } from 'apps/seller/utils';
import { DetailsProps } from './interface';

const BusinessDetails: React.FC<DetailsProps> = ({
  details,
  handleEditDetails,
}) => {
  return (
    <>
      <div className="mb-4 position-relative">
        <div className="d-flex align-items-baseline justify-content-between">
          <h5 className="fw-bold">Business Information</h5>
          <button className="btn_light_blue" onClick={handleEditDetails}>
            Edit
          </button>
        </div>
        <p className="mb-1">
          Registered Business Name: {details?.registeredBusinessName || 'N/A'}
        </p>
        <p className="mb-1">
          USDA (FSA) Farm Number: {details?.usdaNumber || 'N/A'}
        </p>
        <p className="mb-0">
          Registered Business Address: {formattedAddress(details)}
        </p>
      </div>
    </>
  );
};

export default BusinessDetails;
