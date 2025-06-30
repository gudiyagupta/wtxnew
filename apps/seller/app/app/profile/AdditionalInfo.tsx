import { DetailsProps } from './interface';

const AdditionalInfo: React.FC<DetailsProps> = ({
  details,
  handleEditDetails,
}) => {
  return (
    <div>
      <div className="mb-4 position-relative">
        <div className="d-flex align-items-baseline justify-content-between">
          <h5 className="fw-bold">Business Profile</h5>
          <button className="btn_light_blue" onClick={handleEditDetails}>Edit</button>
        </div>
        <div className="row">
          <div className="col-md-6">
            <p className="mb-1">
              Business Registration Number:{' '}
              {details?.businessRegistrationNumber || 'N/A'}
            </p>
            <p className="mb-1">
              Type of Business: {details?.typeOfBusiness || 'N/A'}
            </p>
            <p className="mb-1">
              Type of Industry: {details?.typeOfIndustry || 'N/A'}
            </p>
            <p className="mb-1">
              Business Email ID: {details?.businessEmailId || 'N/A'}
            </p>
            <p className="mb-0">
              Business Phone Number: {details?.businessPhoneNumber || 'N/A'}
            </p>
          </div>
          <div className="col-md-6">
            <p className="mb-1">
              Company Website:{' '}
              {details?.companyWebsite ? (
                <a href={details?.companyWebsite} target="_blank">
                  {details?.companyWebsite}
                </a>
              ) : (
                'N/A'
              )}
            </p>
            <p className="mb-1">
              About Company: {details?.aboutCompany || 'N/A'}
            </p>
            {/* <textarea className="form-control" rows={4} disabled>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem
              ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum
              dolor sit amet.
            </textarea> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdditionalInfo;
