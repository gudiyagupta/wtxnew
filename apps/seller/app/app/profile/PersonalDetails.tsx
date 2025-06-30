import { FALLBACK_PROFILE_ICON } from 'apps/seller/assets';

interface PersonalDetailsProps {
  userImage: string;
  fullName: string;
  email: string;
  registeredOn: string;
  kycStatus: string;
  handleEditDetails: () => void;
}

const PersonalDetails: React.FC<PersonalDetailsProps> = ({
  userImage,
  fullName,
  email,
  registeredOn,
  kycStatus,
  handleEditDetails,
}) => {
  return (
    <div className="d-flex justify-content-between">
      <div className="d-flex align-items-start mb-5">
        <div className="me-4">
          <div className="text-white rounded-circle d-flex align-items-center justify-content-center">
            <img
              src={userImage ? userImage : FALLBACK_PROFILE_ICON}
              className="rounded-circle user_profile_img"
              alt="profile"
              data-aos="fade-up"
              data-aos-delay="100"
            />
          </div>
        </div>
        <div>
          <h5 className="fw-bold">Personal Details</h5>
          <p className="mb-1">Full Name: {fullName || 'N/A'}</p>
          <p className="mb-1">Email ID: {email || 'N/A'}</p>
          <p className="mb-1">Registered On: {registeredOn}</p>
          <p className="mb-0">KYB Status: {kycStatus || 'N/A'}</p>
        </div>
      </div>
      {/* <div>
        <button className="btn_light_blue" onClick={handleEditDetails}>
          Edit
        </button>
      </div> */}
    </div>
  );
};

export default PersonalDetails;
