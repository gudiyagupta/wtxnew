import { formattedAddress } from 'apps/ppd/utils';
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
          Registered Business Address: {formattedAddress(details)}
        </p>
         <p className="mb-1">
          Business Association Number: {details?.businessAssociationNumber || 'N/A'}
        </p>
         <p className="mb-0">
          Service Provide In: {details?.serviceProvidedIn?.length > 0
            ? details?.serviceProvidedIn.join(', ')
            : 'N/A'}
        </p>
      </div>
    </>
  );
};

export default BusinessDetails;
